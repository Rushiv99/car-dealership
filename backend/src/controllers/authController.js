const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'super_secret_car_dealership_jwt_key_2026', {
    expiresIn: '30d'
  });
};

// Format user payload helper (omitting sensitive fields)
const sanitizeUserResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt
});

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide all required fields: name, email, password' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const userExists = await User.findOne({ email: normalizedEmail });
    
    if (userExists) {
      return res.status(400).json({ message: 'User email is already registered' });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: role === 'admin' ? 'admin' : 'user'
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      token,
      user: sanitizeUserResponse(user)
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Server error during registration' });
  }
};

module.exports = {
  registerUser,
  generateToken,
  sanitizeUserResponse
};
