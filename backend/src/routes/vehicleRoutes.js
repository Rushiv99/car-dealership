const express = require('express');
const router = express.Router();
const { createVehicle, getVehicles } = require('../controllers/vehicleController');
const { protect, adminOnly } = require('../middleware/auth');

router.route('/')
  .post(protect, adminOnly, createVehicle)
  .get(protect, getVehicles);

module.exports = router;
