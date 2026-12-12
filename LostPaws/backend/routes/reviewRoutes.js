const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Review = require('../models/Review');
const { protect, optionalAuth } = require('../middleware/auth');

router.get('/', protect, async (req, res, next) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin mode is required to view contact messages.' });
    }
    const reviews = await Review.find().sort({ updatedAt: -1 }).limit(100);
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
});

router.get('/my', protect, async (req, res, next) => {
  try {
    const reviews = await Review.find({
      $or: [{ user: req.user._id }, { email: req.user.email }],
    })
      .sort({ updatedAt: -1 })
      .limit(50);
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
});

router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !String(name).trim() || !email || !String(email).trim() || !message || !String(message).trim()) {
      return res.status(400).json({ message: 'Name, email, and message are required.' });
    }

    const review = await Review.create({
      user: req.user ? req.user._id : null,
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      message: String(message).trim(),
    });
    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/reply', protect, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { text } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid message ID.' });
    }
    if (!text || !String(text).trim()) {
      return res.status(400).json({ message: 'Reply message cannot be empty.' });
    }

    const review = await Review.findById(id);
    if (!review) {
      return res.status(404).json({ message: 'Message thread not found.' });
    }

    const isAdmin = req.user.role === 'admin';
    const isOwner =
      (review.user && review.user.toString() === req.user._id.toString()) ||
      (review.email && review.email === req.user.email);

    if (!isAdmin && !isOwner) {
      return res.status(403).json({ message: 'You are not authorized to reply to this thread.' });
    }

    review.replies.push({
      senderRole: isAdmin ? 'admin' : 'user',
      senderName: isAdmin ? 'Admin' : req.user.name,
      text: String(text).trim(),
    });
    await review.save();
    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', protect, async (req, res, next) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin mode is required to delete messages.' });
    }
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid message ID.' });
    }
    const deleted = await Review.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Message not found.' });
    }
    res.json({ message: 'Message deleted.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
