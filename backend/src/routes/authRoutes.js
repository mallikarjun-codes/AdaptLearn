const express = require('express');
const { registerUser, loginUser, getMe, updateRole, updateSkillLevel } = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getMe);
router.put('/role', protect, updateRole);
router.put('/skill-level', protect, updateSkillLevel);

module.exports = router;
