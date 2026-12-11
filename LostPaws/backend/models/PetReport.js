const mongoose = require('mongoose');
const { ANIMAL_CATEGORIES } = require('../config/petCategories');

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
  },
  { _id: false }
);

const petReportSchema = new mongoose.Schema(
  {
    petName: {
      type: String,
      required: [true, 'Pet name is required'],
      trim: true,
      maxlength: [100, 'Pet name cannot exceed 100 characters'],
    },
    animalCategory: {
      type: String,
      required: [true, 'Animal category is required'],
      enum: {
        values: ANIMAL_CATEGORIES,
        message: 'Invalid animal category',
      },
      index: true,
    },
    customAnimalName: {
      type: String,
      trim: true,
      maxlength: [60, 'Custom animal name cannot exceed 60 characters'],
      default: '',
    },
    breed: {
      type: String,
      trim: true,
      maxlength: [80, 'Breed cannot exceed 80 characters'],
      default: 'Other / Unknown',
      index: true,
    },
    colour: {
      type: String,
      required: [true, 'Colour is required'],
      trim: true,
      maxlength: [60, 'Colour cannot exceed 60 characters'],
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Unknown', ''],
      default: 'Unknown',
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    images: {
      type: [imageSchema],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 5,
        message: 'A maximum of 5 images is allowed per report',
      },
    },
    reportType: {
      type: String,
      required: [true, 'Report type is required'],
      enum: {
        values: ['LOST', 'FOUND'],
        message: 'Report type must be LOST or FOUND',
      },
      index: true,
    },
    latitude: {
      type: Number,
      required: [true, 'Latitude is required'],
      min: [-90, 'Latitude must be between -90 and 90'],
      max: [90, 'Latitude must be between -90 and 90'],
    },
    longitude: {
      type: Number,
      required: [true, 'Longitude is required'],
      min: [-180, 'Longitude must be between -180 and 180'],
      max: [180, 'Longitude must be between -180 and 180'],
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: (coords) =>
            Array.isArray(coords) &&
            coords.length === 2 &&
            coords[0] >= -180 &&
            coords[0] <= 180 &&
            coords[1] >= -90 &&
            coords[1] <= 90,
          message: 'Coordinates must be [longitude, latitude]',
        },
      },
    },
    address: {
      type: String,
      required: [true, 'Location/address is required'],
      trim: true,
      maxlength: [250, 'Address cannot exceed 250 characters'],
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      maxlength: [80, 'City cannot exceed 80 characters'],
      index: true,
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true,
      maxlength: [80, 'State cannot exceed 80 characters'],
      index: true,
    },
    reportedDate: {
      type: Date,
      default: Date.now,
    },
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    contactNumber: {
      type: String,
      required: [true, 'Contact number is required'],
      trim: true,
      minlength: [7, 'Please enter a valid contact number'],
      maxlength: [20, 'Contact number cannot exceed 20 characters'],
    },
    contactVisibility: {
      type: String,
      enum: ['PUBLIC', 'PRIVATE'],
      default: 'PUBLIC',
    },
    reward: {
      type: String,
      trim: true,
      maxlength: [80, 'Reward cannot exceed 80 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'REUNITED', 'CLOSED'],
      default: 'ACTIVE',
      index: true,
    },
    flagCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

petReportSchema.index({ location: '2dsphere' });
petReportSchema.index({ createdAt: -1 });
petReportSchema.index({ status: 1, reportType: 1, animalCategory: 1, city: 1, state: 1 });

module.exports = mongoose.model('PetReport', petReportSchema);
