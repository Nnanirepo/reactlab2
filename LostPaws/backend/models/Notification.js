const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['REPORT_CREATED', 'REPORT_REUNITED', 'SYSTEM'],
      default: 'SYSTEM',
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    relatedReport: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PetReport',
    },
    read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Notification', notificationSchema);
