const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'super_secret_car_dealership_jwt_key_2026', {
    expiresIn: '30d'
  });
};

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
    
    // Case-insensitive duplicate check
    const userExists = await User.findOne({ 
      email: { $regex: `^${normalizedEmail.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')}$`, $options: 'i' } 
    });
    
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
    if (error.code === 11000 || (error.message && error.message.includes('E11000'))) {
      return res.status(400).json({ message: 'User email is already registered' });
    }
    return res.status(500).json({ message: error.message || 'Server error during registration' });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (user && (await user.matchPassword(password))) {
      return res.json({
        token: generateToken(user._id),
        user: sanitizeUserResponse(user)
      });
    } else {
      return res.status(401).json({ message: 'Invalid credentials: Invalid email or password' });
    }
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Server error during login' });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    return res.json({ user: req.user });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  generateToken,
  sanitizeUserResponse
};
