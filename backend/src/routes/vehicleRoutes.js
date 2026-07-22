const express = require('express');
const router = express.Router();
const { 
  createVehicle, 
  getVehicles, 
  searchVehicles,
  updateVehicle,
  deleteVehicle,
  purchaseVehicle,
  restockVehicle
} = require('../controllers/vehicleController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/search', protect, searchVehicles);

router.route('/')
  .post(protect, adminOnly, createVehicle)
  .get(protect, getVehicles);

router.post('/:id/purchase', protect, purchaseVehicle);
router.post('/:id/restock', protect, adminOnly, restockVehicle);

router.route('/:id')
  .put(protect, adminOnly, updateVehicle)
  .delete(protect, adminOnly, deleteVehicle);

module.exports = router;
