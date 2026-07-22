const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    make: {
      type: String,
      required: [true, 'Please provide a vehicle make'],
      trim: true
    },
    model: {
      type: String,
      required: [true, 'Please provide a vehicle model'],
      trim: true
    },
    year: {
      type: Number,
      required: [true, 'Please provide a manufacturing year'],
      min: [1900, 'Year must be after 1900']
    },
    category: {
      type: String,
      required: [true, 'Please provide a category (e.g. Sedan, SUV, Sports, Electric)'],
      trim: true
    },
    price: {
      type: Number,
      required: [true, 'Please provide a price'],
      min: [0, 'Price cannot be negative']
    },
    quantity: {
      type: Number,
      required: [true, 'Please provide quantity in stock'],
      min: [0, 'Quantity cannot be negative'],
      default: 1
    },
    description: {
      type: String,
      trim: true,
      default: ''
    },
    imageUrl: {
      type: String,
      trim: true,
      default: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Vehicle', vehicleSchema);
