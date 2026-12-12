const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/petController');
const { protect, optionalAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/categories', getCategories);
router.get('/nearby', optionalAuth, getNearbyReports);
router.get('/my-reports', protect, getMyReports);
router.get('/closed', protect, getClosedReports);
router.get('/flagged', protect, getFlaggedReports);

router.get('/', optionalAuth, getReports);
router.post('/', protect, upload.array('images', 5), createReport);

router.get('/:id', optionalAuth, getReportById);
router.put('/:id', protect, upload.array('images', 5), updateReport);
router.patch('/:id/reunited', protect, markReunited);
router.patch('/:id/close', protect, closeReport);
router.patch('/:id/reopen', protect, reopenReport);
router.patch('/:id/clear-flags', protect, clearFlags);
router.delete('/:id', protect, deleteReport);
router.post('/:id/flag', flagReport);

module.exports = router;
