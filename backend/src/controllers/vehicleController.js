const Vehicle = require('../models/Vehicle');

const DEFAULT_VEHICLE_IMAGE = 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&q=80&w=1000';

// @desc    Create a new vehicle
// @route   POST /api/vehicles
// @access  Private/Admin
const createVehicle = async (req, res) => {
  try {
    const { make, model, year, category, price, quantity, description, imageUrl } = req.body;

    if (!make || !model || !year || !category || price === undefined || quantity === undefined) {
      return res.status(400).json({ 
        message: 'Please provide all required vehicle details: make, model, year, category, price, quantity' 
      });
    }

    const vehicle = await Vehicle.create({
      make: make.trim(),
      model: model.trim(),
      year: Number(year),
      category: category.trim(),
      price: Number(price),
      quantity: Number(quantity),
      description: description ? description.trim() : '',
      imageUrl: imageUrl && imageUrl.trim() ? imageUrl.trim() : DEFAULT_VEHICLE_IMAGE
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
    return res.json({ vehicles, count: vehicles.length });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Server error fetching vehicles' });
  }
};

// @desc    Search and filter vehicles by make, model, category, price range
// @route   GET /api/vehicles/search
// @access  Private
const searchVehicles = async (req, res) => {
  try {
    const { make, model, category, minPrice, maxPrice } = req.query;
    const query = {};

    if (make) {
      query.make = { $regex: make.trim(), $options: 'i' };
    }
    if (model) {
      query.model = { $regex: model.trim(), $options: 'i' };
    }
    if (category) {
      query.category = { $regex: category.trim(), $options: 'i' };
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
      query.price = {};
      if (minPrice !== undefined && minPrice !== '') {
        query.price.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined && maxPrice !== '') {
        query.price.$lte = Number(maxPrice);
      }
    }

    const vehicles = await Vehicle.find(query).sort({ createdAt: -1 });
    return res.json({ vehicles, count: vehicles.length });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Server error searching vehicles' });
  }
};

module.exports = {
  createVehicle,
  getVehicles,
  searchVehicles,
  DEFAULT_VEHICLE_IMAGE
};
