const express = require('express');
const router = express.Router();
const Review = require('../models/Review');

router.get('/', async (req, res, next) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 }).limit(30);
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !String(name).trim() || !message || !String(message).trim()) {
      return res.status(400).json({ message: 'Name and message are required.' });
    }

    const review = await Review.create({
      name: String(name).trim(),
      email: email ? String(email).toLowerCase().trim() : '',
      message: String(message).trim(),
    });
    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
