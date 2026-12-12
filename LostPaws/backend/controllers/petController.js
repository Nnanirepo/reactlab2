const mongoose = require('mongoose');
const PetReport = require('../models/PetReport');
const { ANIMAL_CATEGORIES, BREEDS_BY_CATEGORY } = require('../config/petCategories');
const { uploadBufferToCloudinary, deleteFromCloudinary } = require('../config/cloudinary');

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const sanitizeReport = (reportDoc, requesterId = null) => {
  const obj = typeof reportDoc.toObject === 'function' ? reportDoc.toObject() : { ...reportDoc };
  const reporterId = obj.reporter && obj.reporter._id ? obj.reporter._id.toString() : String(obj.reporter || '');
  const isOwner = Boolean(requesterId && reporterId === requesterId.toString());

  if (obj.contactVisibility !== 'PUBLIC' && !isOwner) {
    obj.contactNumber = '';
  }

  return obj;
};

const getCategories = (req, res) => {
  res.json({
    categories: ANIMAL_CATEGORIES,
    breedsByCategory: BREEDS_BY_CATEGORY,
  });
};

const createReport = async (req, res, next) => {
  try {
    const {
      petName,
      animalCategory,
      customAnimalName,
      breed,
      colour,
      gender,
      description,
      reportType,
      latitude,
      longitude,
      address,
      city,
      state,
      reportedDate,
      contactNumber,
      contactVisibility,
      reward,
    } = req.body;

    const lat = Number(latitude);
    const lng = Number(longitude);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      return res.status(400).json({ message: 'Valid latitude (-90 to 90) is required.' });
    }
    if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
      return res.status(400).json({ message: 'Valid longitude (-180 to 180) is required.' });
    }

    if (animalCategory === 'Other Animal' && (!customAnimalName || !String(customAnimalName).trim())) {
      return res.status(400).json({ message: 'Please specify the animal name for Other Animal.' });
    }
    if (!contactNumber || !String(contactNumber).trim()) {
      return res.status(400).json({ message: 'Contact number is required.' });
    }

    let uploadedImages = [];
    if (req.files && req.files.length > 0) {
      uploadedImages = await Promise.all(
        req.files.map((file) => uploadBufferToCloudinary(file.buffer, 'lostpaws/pets'))
      );
    }

    const report = await PetReport.create({
      petName: String(petName || '').trim(),
      animalCategory,
      customAnimalName: animalCategory === 'Other Animal' ? String(customAnimalName || '').trim() : '',
      breed: breed && String(breed).trim() ? String(breed).trim() : 'Other / Unknown',
      colour: String(colour || '').trim(),
      gender: gender || 'Unknown',
      description: String(description || '').trim(),
      images: uploadedImages,
      reportType,
      latitude: lat,
      longitude: lng,
      location: {
        type: 'Point',
        coordinates: [lng, lat],
      },
      address: String(address || '').trim(),
      city: String(city || '').trim(),
      state: String(state || '').trim(),
      reportedDate: reportedDate ? new Date(reportedDate) : new Date(),
      reporter: req.user._id,
      contactNumber: contactNumber ? String(contactNumber).trim() : '',
      contactVisibility: contactVisibility === 'PRIVATE' ? 'PRIVATE' : 'PUBLIC',
      reward: reportType === 'LOST' && reward ? String(reward).trim() : '',
      status: 'ACTIVE',
    });

    const populated = await PetReport.findById(report._id).populate('reporter', 'name');
    res.status(201).json({ report: sanitizeReport(populated, req.user._id) });
  } catch (err) {
    next(err);
  }
};

const getReports = async (req, res, next) => {
  try {
    const {
      search,
      animalCategory,
      breed,
      reportType,
      city,
      state,
      status = 'ACTIVE',
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const query = {};

    if (status && status !== 'ALL') {
      query.status = status;
    }
    if (reportType && ['LOST', 'FOUND'].includes(reportType)) {
      query.reportType = reportType;
    }
    if (animalCategory) {
      query.animalCategory = animalCategory;
    }
    if (breed) {
      query.breed = { $regex: new RegExp(`^${escapeRegex(breed)}$`, 'i') };
    }
    if (city) {
      query.city = { $regex: new RegExp(escapeRegex(city.trim()), 'i') };
    }
    if (state) {
      query.state = { $regex: new RegExp(escapeRegex(state.trim()), 'i') };
    }
    if (search && search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [
        { petName: rx },
        { breed: rx },
        { colour: rx },
        { description: rx },
        { address: rx },
        { city: rx },
        { state: rx },
        { customAnimalName: rx },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;
    const sortOption = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };

    const [reports, total] = await Promise.all([
      PetReport.find(query)
        .populate('reporter', 'name')
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
      PetReport.countDocuments(query),
    ]);

    const requesterId = req.user ? req.user._id : null;
    res.json({
      reports: reports.map((r) => sanitizeReport(r, requesterId)),
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (err) {
    next(err);
  }
};

const getNearbyReports = async (req, res, next) => {
  try {
    const { lat, lng, radius = 5, sort = 'nearest', reportType, animalCategory } = req.query;

    const parsedLat = Number(lat);
    const parsedLng = Number(lng);
    if (!Number.isFinite(parsedLat) || parsedLat < -90 || parsedLat > 90) {
      return res.status(400).json({ message: 'Valid latitude (lat) query parameter is required.' });
    }
    if (!Number.isFinite(parsedLng) || parsedLng < -180 || parsedLng > 180) {
      return res.status(400).json({ message: 'Valid longitude (lng) query parameter is required.' });
    }

    const radiusKm = Math.min(50, Math.max(0.5, Number(radius) || 5));
    const matchQuery = { status: 'ACTIVE' };
    if (reportType && ['LOST', 'FOUND'].includes(reportType)) {
      matchQuery.reportType = reportType;
    }
    if (animalCategory) {
      matchQuery.animalCategory = animalCategory;
    }

    const pipeline = [
      {
        $geoNear: {
          near: { type: 'Point', coordinates: [parsedLng, parsedLat] },
          distanceField: 'distanceMeters',
          maxDistance: radiusKm * 1000,
          spherical: true,
          query: matchQuery,
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: 'reporter',
          foreignField: '_id',
          as: 'reporterDoc',
        },
      },
      {
        $unwind: {
          path: '$reporterDoc',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $addFields: {
          reporter: {
            _id: '$reporterDoc._id',
            name: '$reporterDoc.name',
          },
          distanceKm: { $round: [{ $divide: ['$distanceMeters', 1000] }, 2] },
        },
      },
      { $project: { reporterDoc: 0 } },
    ];

    if (sort === 'newest') {
      pipeline.push({ $sort: { createdAt: -1 } });
    } else {
      pipeline.push({ $sort: { distanceMeters: 1, createdAt: -1 } });
    }

    pipeline.push({ $limit: 50 });

    const results = await PetReport.aggregate(pipeline);
    const requesterId = req.user ? req.user._id : null;

    res.json({
      reports: results.map((r) => sanitizeReport(r, requesterId)),
      radiusKm,
    });
  } catch (err) {
    next(err);
  }
};

const getMyReports = async (req, res, next) => {
  try {
    const reports = await PetReport.find({ reporter: req.user._id })
      .populate('reporter', 'name')
      .sort({ createdAt: -1 });

    res.json({ reports: reports.map((r) => sanitizeReport(r, req.user._id)) });
  } catch (err) {
    next(err);
  }
};

const getReportById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid report ID.' });
    }

    const report = await PetReport.findById(id).populate('reporter', 'name createdAt');
    if (!report) {
      return res.status(404).json({ message: 'Pet report not found.' });
    }

    const requesterId = req.user ? req.user._id : null;
    res.json({ report: sanitizeReport(report, requesterId) });
  } catch (err) {
    next(err);
  }
};

const updateReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid report ID.' });
    }

    const report = await PetReport.findById(id);
    if (!report) {
      return res.status(404).json({ message: 'Pet report not found.' });
    }

    const isOwner = report.reporter.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You are not authorized to edit this report.' });
    }

    const updatableFields = [
      'petName',
      'animalCategory',
      'customAnimalName',
      'breed',
      'colour',
      'gender',
      'description',
      'reportType',
      'address',
      'city',
      'state',
      'contactNumber',
      'contactVisibility',
      'reward',
      'status',
    ];

    for (const field of updatableFields) {
      if (field === 'reward' && !isOwner) {
        continue;
      }
      if (req.body[field] !== undefined) {
        report[field] = typeof req.body[field] === 'string' ? req.body[field].trim() : req.body[field];
      }
    }

    if (report.reportType !== 'LOST') {
      report.reward = '';
    }

    if (req.body.latitude !== undefined || req.body.longitude !== undefined) {
      const lat = req.body.latitude !== undefined ? Number(req.body.latitude) : report.latitude;
      const lng = req.body.longitude !== undefined ? Number(req.body.longitude) : report.longitude;
      if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
        return res.status(400).json({ message: 'Invalid latitude or longitude.' });
      }
      report.latitude = lat;
      report.longitude = lng;
      report.location = { type: 'Point', coordinates: [lng, lat] };
    }

    if (req.body.removeImagePublicIds) {
      let toRemove = req.body.removeImagePublicIds;
      if (typeof toRemove === 'string') {
        try {
          toRemove = JSON.parse(toRemove);
        } catch {
          toRemove = [toRemove];
        }
      }
      if (Array.isArray(toRemove) && toRemove.length > 0) {
        const removeSet = new Set(toRemove);
        await Promise.all(toRemove.map((pid) => deleteFromCloudinary(pid)));
        report.images = report.images.filter((img) => !removeSet.has(img.publicId));
      }
    }

    if (req.files && req.files.length > 0) {
      if (report.images.length + req.files.length > 5) {
        return res.status(400).json({ message: 'A maximum of 5 images is allowed per report.' });
      }
      const newImages = await Promise.all(
        req.files.map((file) => uploadBufferToCloudinary(file.buffer, 'lostpaws/pets'))
      );
      report.images.push(...newImages);
    }

    await report.save();
    const populated = await PetReport.findById(report._id).populate('reporter', 'name');
    res.json({ report: sanitizeReport(populated, req.user._id) });
  } catch (err) {
    next(err);
  }
};

const markReunited = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid report ID.' });
    }

    const report = await PetReport.findById(id);
    if (!report) {
      return res.status(404).json({ message: 'Pet report not found.' });
    }

    if (report.reporter.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You are not authorized to update this report.' });
    }

    report.status = 'REUNITED';
    await report.save();
    const populated = await PetReport.findById(report._id).populate('reporter', 'name');
    res.json({ report: sanitizeReport(populated, req.user._id) });
  } catch (err) {
    next(err);
  }
};

const closeReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid report ID.' });
    }

    const report = await PetReport.findById(id);
    if (!report) {
      return res.status(404).json({ message: 'Pet report not found.' });
    }

    if (report.reporter.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You are not authorized to close this report.' });
    }

    report.status = 'CLOSED';
    await report.save();
    const populated = await PetReport.findById(report._id).populate('reporter', 'name');
    res.json({ report: sanitizeReport(populated, req.user._id) });
  } catch (err) {
    next(err);
  }
};

const getClosedReports = async (req, res, next) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin mode is required to view closed cases.' });
    }

    const reports = await PetReport.find({ status: { $in: ['CLOSED', 'REUNITED'] } })
      .populate('reporter', 'name email')
      .sort({ updatedAt: -1 });

    res.json({ reports: reports.map((r) => sanitizeReport(r, req.user._id)) });
  } catch (err) {
    next(err);
  }
};

const reopenReport = async (req, res, next) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin mode is required to reopen a case.' });
    }

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid report ID.' });
    }

    const report = await PetReport.findById(id);
    if (!report) {
      return res.status(404).json({ message: 'Pet report not found.' });
    }

    report.status = 'ACTIVE';
    await report.save();
    const populated = await PetReport.findById(report._id).populate('reporter', 'name');
    res.json({ report: sanitizeReport(populated, req.user._id) });
  } catch (err) {
    next(err);
  }
};

const deleteReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid report ID.' });
    }

    const report = await PetReport.findById(id);
    if (!report) {
      return res.status(404).json({ message: 'Pet report not found.' });
    }

    if (report.reporter.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You are not authorized to delete this report.' });
    }

    if (report.images && report.images.length > 0) {
      await Promise.all(report.images.map((img) => deleteFromCloudinary(img.publicId)));
    }

    await report.deleteOne();
    res.json({ message: 'Pet report deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

const flagReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid report ID.' });
    }

    const report = await PetReport.findByIdAndUpdate(
      id,
      { $inc: { flagCount: 1 } },
      { new: true }
    );
    if (!report) {
      return res.status(404).json({ message: 'Pet report not found.' });
    }

    res.json({ message: 'Report flagged for review.' });
  } catch (err) {
    next(err);
  }
};

const getFlaggedReports = async (req, res, next) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin mode is required to view flagged reports.' });
    }

    const reports = await PetReport.find({ flagCount: { $gt: 0 } })
      .populate('reporter', 'name email')
      .sort({ flagCount: -1, updatedAt: -1 });

    res.json({ reports: reports.map((r) => sanitizeReport(r, req.user._id)) });
  } catch (err) {
    next(err);
  }
};

const clearFlags = async (req, res, next) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin mode is required to clear flags.' });
    }

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid report ID.' });
    }

    const report = await PetReport.findByIdAndUpdate(
      id,
      { flagCount: 0 },
      { new: true }
    ).populate('reporter', 'name');
    if (!report) {
      return res.status(404).json({ message: 'Pet report not found.' });
    }

    res.json({ report: sanitizeReport(report, req.user._id) });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getCategories,
  createReport,
  getReports,
  getNearbyReports,
  getMyReports,
  getReportById,
  updateReport,
  markReunited,
  closeReport,
  getClosedReports,
  reopenReport,
  deleteReport,
  flagReport,
  getFlaggedReports,
  clearFlags,
};
