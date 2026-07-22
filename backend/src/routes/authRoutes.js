const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getMe } = require('../controllers/authController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/register', registerUser);
router.post('/login', loginUser);

router.get('/me', protect, getMe);
router.get('/admin-test', protect, adminOnly, (req, res) => {
  res.json({ message: 'Admin access granted', user: req.user });
});

module.exports = router;
