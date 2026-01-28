const User = require('../models/userModel');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/auth');
const { ERROR_MESSAGES, SUCCESS_MESSAGES } = require('../config/constants');

// Register a new user
exports.registerUser = async (req, res) => {
  const { username, email, password } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: ERROR_MESSAGES.USER_ALREADY_EXISTS });
    }

    const user = new User({ username, email, password });
    await user.save();
    res.status(201).json({ message: SUCCESS_MESSAGES.USER_REGISTERED });
  } catch (error) {
    res.status(500).json({ message: ERROR_MESSAGES.SERVER_ERROR });
  }
};

// Login user
exports.loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: ERROR_MESSAGES.INVALID_CREDENTIALS });
    }

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '1h' });
    res.status(200).json({ token });
  } catch (error) {
    res.status(500).json({ message: ERROR_MESSAGES.SERVER_ERROR });
  }
};

// Get user profile
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: ERROR_MESSAGES.USER_NOT_FOUND });
    }
    res.status(200).json({ username: user.username, email: user.email });
  } catch (error) {
    res.status(500).json({ message: ERROR_MESSAGES.SERVER_ERROR });
  }
};