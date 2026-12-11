const Problem = require('../models/Problem');
const User = require('../models/User');
const CodeDraft = require('../models/CodeDraft');

// @desc    Get all problems
// @route   GET /api/problems
// @access  Public
exports.getProblems = async (req, res) => {
  try {
    const problems = await Problem.find().select('-test_cases -hidden_test_cases');
    res.status(200).json({ success: true, count: problems.length, data: problems });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get single problem
// @route   GET /api/problems/:id
// @access  Public
exports.getProblem = async (req, res) => {
  try {
    // Hide hidden_test_cases from client payload so students cannot inspect hidden answers
    const problem = await Problem.findById(req.params.id).select('-hidden_test_cases');
    if (!problem) {
      return res.status(404).json({ success: false, error: 'Problem not found' });
    }
    res.status(200).json({ success: true, data: problem });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Create new problem
// @route   POST /api/problems
// @access  Private (should be admin, but omitting role check for simplicity)
exports.createProblem = async (req, res) => {
  try {
    const problem = await Problem.create(req.body);
    res.status(201).json({ success: true, data: problem });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get user's bookmarked problems
// @route   GET /api/problems/bookmarks
// @access  Private
exports.getBookmarks = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate({
      path: 'bookmarks',
      select: '_id title difficulty concept_tags'
    });
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    const bookmarks = (user.bookmarks || []).filter(Boolean);
    res.status(200).json({ success: true, data: bookmarks });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Toggle bookmark on a problem for current user
// @route   POST /api/problems/:id/bookmark
// @access  Private
exports.toggleBookmark = async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id).select('_id');
    if (!problem) {
      return res.status(404).json({ success: false, error: 'Problem not found' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const exists = (user.bookmarks || []).some(
      (bId) => bId.toString() === problem._id.toString()
    );

    if (exists) {
      user.bookmarks = user.bookmarks.filter(
        (bId) => bId.toString() !== problem._id.toString()
      );
    } else {
      user.bookmarks = [...(user.bookmarks || []), problem._id];
    }

    await user.save();

    res.status(200).json({
      success: true,
      bookmarked: !exists,
      bookmarks: user.bookmarks
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get saved code drafts for a problem for current user
// @route   GET /api/problems/:id/draft
// @access  Private
exports.getCodeDraft = async (req, res) => {
  try {
    const drafts = await CodeDraft.find({
      user_id: req.user.id,
      problem_id: req.params.id
    }).sort({ updatedAt: -1 });

    const draftsByLang = {};
    for (const d of drafts) {
      draftsByLang[d.language] = d.code;
    }

    res.status(200).json({
      success: true,
      data: {
        latest: drafts[0] || null,
        draftsByLang
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Save or update code draft for a problem for current user
// @route   PUT /api/problems/:id/draft
// @access  Private
exports.saveCodeDraft = async (req, res) => {
  try {
    const { code, language = 'python' } = req.body;
    if (typeof code !== 'string') {
      return res.status(400).json({ success: false, error: 'Code must be a string' });
    }

    const problem = await Problem.findById(req.params.id).select('_id');
    if (!problem) {
      return res.status(404).json({ success: false, error: 'Problem not found' });
    }

    const allowedLangs = ['python', 'javascript', 'cpp', 'java'];
    const safeLang = allowedLangs.includes(language) ? language : 'python';

    const draft = await CodeDraft.findOneAndUpdate(
      { user_id: req.user.id, problem_id: req.params.id, language: safeLang },
      { code, updatedAt: new Date() },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );

    res.status(200).json({ success: true, data: draft });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
