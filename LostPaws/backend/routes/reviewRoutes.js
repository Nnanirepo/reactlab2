const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Review = require('../models/Review');
const { protect } = require('../middleware/auth');

router.get('/', protect, async (req, res, next) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin mode is required to view contact messages.' });
    }
    const reviews = await Review.find().sort({ createdAt: -1 }).limit(100);
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !String(name).trim() || !email || !String(email).trim() || !message || !String(message).trim()) {
      return res.status(400).json({ message: 'Name, email, and message are required.' });
    }

    const review = await Review.create({
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      message: String(message).trim(),
    });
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
