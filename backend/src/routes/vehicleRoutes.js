const express = require('express');
const router = express.Router();
const { 
  createVehicle, 
  getVehicles, 
  searchVehicles,
  updateVehicle,
  deleteVehicle 
} = require('../controllers/vehicleController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/search', protect, searchVehicles);

router.route('/')
  .post(protect, adminOnly, createVehicle)
  .get(protect, getVehicles);

router.route('/:id')
  .put(protect, adminOnly, updateVehicle)
  .delete(protect, adminOnly, deleteVehicle);

module.exports = router;
