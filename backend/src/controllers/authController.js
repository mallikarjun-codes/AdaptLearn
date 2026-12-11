const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'secret', {
    expiresIn: '30d',
  });
};

exports.registerUser = async (req, res) => {
  try {
    const { name, email, password, skill_level, role } = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ success: false, error: 'User already exists' });
    }

    const selectedLevel = ['beginner', 'intermediate', 'advanced'].includes(skill_level)
      ? skill_level
      : 'beginner';

    const initialRatings = new Map();
    if (selectedLevel === 'intermediate') {
      initialRatings.set('math', 1250);
      initialRatings.set('bkt_math', 0.45);
      initialRatings.set('arrays', 1250);
      initialRatings.set('bkt_arrays', 0.40);
    } else if (selectedLevel === 'advanced') {
      initialRatings.set('math', 1420);
      initialRatings.set('bkt_math', 0.60);
      initialRatings.set('arrays', 1420);
      initialRatings.set('bkt_arrays', 0.55);
      initialRatings.set('strings', 1400);
      initialRatings.set('bkt_strings', 0.52);
      initialRatings.set('hash map', 1400);
      initialRatings.set('bkt_hash map', 0.52);
    }

    const user = await User.create({
      name,
      email,
      password,
      skill_level: selectedLevel,
      role: role || 'student',
      skill_ratings: initialRatings
    });

    if (user) {
      res.status(201).json({
        success: true,
        _id: user.id,
        name: user.name,
        email: user.email,
        skill_level: user.skill_level,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ success: false, error: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');

    if (user && (await user.matchPassword(password))) {
      res.json({
        success: true,
        _id: user.id,
        name: user.name,
        email: user.email,
        skill_level: user.skill_level,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ success: false, error: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Switch user role (useful for demonstration & testing)
exports.updateRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!['student', 'instructor', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, error: 'Invalid role' });
    }
    const user = await User.findByIdAndUpdate(req.user.id, { role }, { returnDocument: 'after' });
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Switch user skill_level track (beginner | intermediate | advanced)
exports.updateSkillLevel = async (req, res) => {
  try {
    const { skill_level } = req.body;
    if (!['beginner', 'intermediate', 'advanced'].includes(skill_level)) {
      return res.status(400).json({ success: false, error: 'Invalid skill_level' });
    }
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { skill_level },
      { returnDocument: 'after' }
    );
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
