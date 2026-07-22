const express = require('express');
const router = express.Router();
const { createVehicle, getVehicles, searchVehicles } = require('../controllers/vehicleController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/search', protect, searchVehicles);

router.route('/')
  .post(protect, adminOnly, createVehicle)
  .get(protect, getVehicles);

module.exports = router;
