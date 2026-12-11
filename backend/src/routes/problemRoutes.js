const express = require('express');
const {
  getProblems,
  getProblem,
  createProblem,
  getBookmarks,
  toggleBookmark,
  getCodeDraft,
  saveCodeDraft
} = require('../controllers/problemController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.route('/')
  .get(getProblems)
  .post(protect, createProblem);

router.get('/bookmarks', protect, getBookmarks);

router.post('/:id/bookmark', protect, toggleBookmark);

router.route('/:id/draft')
  .get(protect, getCodeDraft)
  .put(protect, saveCodeDraft);

router.route('/:id')
  .get(getProblem);

module.exports = router;
