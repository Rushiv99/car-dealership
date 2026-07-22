const jwt = require('jsonwebtoken');
const User = require('../models/User');

const extractTokenFromHeader = (req) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    return req.headers.authorization.split(' ')[1];
  }
  return null;
};

const protect = async (req, res, next) => {
  const token = extractTokenFromHeader(req);

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_car_dealership_jwt_key_2026');
    req.user = await User.findById(decoded.id).select('-password');
    
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized, user account not found' });
    }

    return next();
  } catch (error) {
    const message = error.name === 'TokenExpiredError' 
      ? 'Token expired, please log in again' 
      : 'Not authorized, token failed';
    return res.status(401).json({ message });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ message: 'Access forbidden: Admin privilege required' });
};

module.exports = {
  protect,
  adminOnly,
  extractTokenFromHeader
};
