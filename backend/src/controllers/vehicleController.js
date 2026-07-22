const mongoose = require('mongoose');
const Vehicle = require('../models/Vehicle');

const DEFAULT_VEHICLE_IMAGE = 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&q=80&w=1000';

const escapeRegex = (text) => {
  return text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
};

const buildVehicleQuery = (queryParams) => {
  const { make, model, category, minPrice, maxPrice } = queryParams;
  const query = {};

  if (make && make.trim()) {
    query.make = { $regex: escapeRegex(make.trim()), $options: 'i' };
  }
  if (model && model.trim()) {
    query.model = { $regex: escapeRegex(model.trim()), $options: 'i' };
  }
  if (category && category.trim()) {
    query.category = { $regex: escapeRegex(category.trim()), $options: 'i' };
  }
  if ((minPrice !== undefined && minPrice !== '') || (maxPrice !== undefined && maxPrice !== '')) {
    query.price = {};
    if (minPrice !== undefined && minPrice !== '') {
      query.price.$gte = Number(minPrice);
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      query.price.$lte = Number(maxPrice);
    }
  }

  return query;
};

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

// @desc    Search and filter vehicles
// @route   GET /api/vehicles/search
// @access  Private
const searchVehicles = async (req, res) => {
  try {
    const query = buildVehicleQuery(req.query);
    const vehicles = await Vehicle.find(query).sort({ createdAt: -1 });
    return res.json({ vehicles, count: vehicles.length });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Server error searching vehicles' });
  }
};

// @desc    Update vehicle details
// @route   PUT /api/vehicles/:id
// @access  Private/Admin
const updateVehicle = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Invalid vehicle ID format' });
    }

    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    const fieldsToUpdate = ['make', 'model', 'year', 'category', 'price', 'quantity', 'description', 'imageUrl'];
    fieldsToUpdate.forEach((field) => {
      if (req.body[field] !== undefined) {
        vehicle[field] = req.body[field];
      }
    });

    const updatedVehicle = await vehicle.save();
    return res.json({ vehicle: updatedVehicle });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Server error updating vehicle' });
  }
};

// @desc    Delete vehicle
// @route   DELETE /api/vehicles/:id
// @access  Private/Admin
const deleteVehicle = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Invalid vehicle ID format' });
    }

    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    await vehicle.deleteOne();
    return res.json({ message: 'Vehicle deleted successfully', id: req.params.id });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Server error deleting vehicle' });
  }
};

// @desc    Purchase a vehicle (atomic decrement quantity by 1)
// @route   POST /api/vehicles/:id/purchase
// @access  Private
const purchaseVehicle = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Invalid vehicle ID format' });
    }

    // Atomic update condition ensuring quantity > 0
    const vehicle = await Vehicle.findOneAndUpdate(
      { _id: req.params.id, quantity: { $gt: 0 } },
      { $inc: { quantity: -1 } },
      { new: true }
    );

    if (!vehicle) {
      const exists = await Vehicle.findById(req.params.id);
      if (!exists) {
        return res.status(404).json({ message: 'Vehicle not found' });
      }
      return res.status(400).json({ message: 'Vehicle is out of stock' });
    }

    return res.json({
      message: 'Vehicle purchased successfully',
      vehicle
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Server error during vehicle purchase' });
  }
};

// @desc    Restock a vehicle (atomic increment quantity)
// @route   POST /api/vehicles/:id/restock
// @access  Private/Admin
const restockVehicle = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Invalid vehicle ID format' });
    }

    const { amount } = req.body;
    const increment = Number(amount);

    if (isNaN(increment) || increment <= 0) {
      return res.status(400).json({ message: 'Please provide a valid restock amount greater than 0' });
    }

    const vehicle = await Vehicle.findByIdAndUpdate(
      req.params.id,
      { $inc: { quantity: increment } },
      { new: true }
    );

    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    return res.json({
      message: 'Vehicle restocked successfully',
      vehicle
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Server error during vehicle restocking' });
  }
};

module.exports = {
  createVehicle,
  getVehicles,
  searchVehicles,
  updateVehicle,
  deleteVehicle,
  purchaseVehicle,
  restockVehicle,
  buildVehicleQuery,
  DEFAULT_VEHICLE_IMAGE
};
