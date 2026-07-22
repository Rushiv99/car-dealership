const Vehicle = require('../models/Vehicle');

// @desc    Create a new vehicle
// @route   POST /api/vehicles
// @access  Private/Admin
const createVehicle = async (req, res) => {
  try {
    const { make, model, year, category, price, quantity, description, imageUrl } = req.body;

    if (!make || !model || !year || !category || price === undefined || quantity === undefined) {
      return res.status(400).json({ message: 'Please provide all required vehicle details: make, model, year, category, price, quantity' });
    }

    const vehicle = await Vehicle.create({
      make,
      model,
      year,
      category,
      price,
      quantity,
      description: description || '',
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d'
    });

    return res.status(201).json({ vehicle });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Server error creating vehicle' });
  }
};

// @desc    Get all vehicles
// @route   GET /api/vehicles
// @access  Private
const getVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find({}).sort({ createdAt: -1 });
    return res.json({ vehicles });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Server error fetching vehicles' });
  }
};

module.exports = {
  createVehicle,
  getVehicles
};
