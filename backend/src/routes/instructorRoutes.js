const express = require('express');
const {
  getCohortAnalytics,
  createAssignment,
  getAssignments,
  deleteAssignment
} = require('../controllers/instructorController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

// All instructor routes require authentication and instructor/admin authorization
router.use(protect);
router.use(authorize('instructor', 'admin'));

router.get('/cohort-analytics', getCohortAnalytics);
router.post('/assignments', createAssignment);
router.get('/assignments', getAssignments);
router.delete('/assignments/:id', deleteAssignment);

module.exports = router;
