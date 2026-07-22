require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Vehicle = require('./models/Vehicle');

const sampleVehicles = [
  {
    make: 'Porsche',
    model: '911 GT3 RS',
    year: 2024,
    category: 'Sports',
    price: 241300,
    quantity: 3,
    description: 'Track-focused aerodynamic masterpiece powered by a 4.0L naturally aspirated flat-six engine generating 518 hp.',
    imageUrl: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&q=80&w=1000'
  },
  {
    make: 'Tesla',
    model: 'Model S Plaid',
    year: 2024,
    category: 'Electric',
    price: 89990,
    quantity: 5,
    description: 'Tri-motor all-wheel drive with 1,020 hp, capable of 0-60 mph in 1.99 seconds.',
    imageUrl: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80&w=1000'
  },
  {
    make: 'BMW',
    model: 'M5 Competition',
    year: 2023,
    category: 'Sedan',
    price: 110900,
    quantity: 2,
    description: 'Luxury executive performance sedan featuring a 4.4-liter M TwinPower Turbo V8 engine.',
    imageUrl: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&q=80&w=1000'
  },
  {
    make: 'Mercedes-Benz',
    model: 'AMG G 63',
    year: 2024,
    category: 'SUV',
    price: 179000,
    quantity: 4,
    description: 'Iconic luxury off-roader with handcrafted AMG 4.0L V8 biturbo performance.',
    imageUrl: 'https://images.unsplash.com/photo-1520050206274-a1ae44613e6d?auto=format&fit=crop&q=80&w=1000'
  },
  {
    make: 'Audi',
    model: 'RS6 Avant',
    year: 2024,
    category: 'Wagon',
    price: 125800,
    quantity: 0,
    description: 'High-performance luxury station wagon with Quattro all-wheel drive and wide-body styling.',
    imageUrl: 'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&q=80&w=1000'
  },
  {
    make: 'Ferrari',
    model: '296 GTB',
    year: 2024,
    category: 'Sports',
    price: 338000,
    quantity: 1,
    description: 'Mid-rear engine V6 hybrid supercar delivering 819 horsepower of exhilarating motion.',
    imageUrl: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&q=80&w=1000'
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/car-dealership');
    console.log('Connected to MongoDB for seeding...');

    await User.deleteMany({});
    await Vehicle.deleteMany({});

    // Seed Admin and User accounts
    const admin = await User.create({
      name: 'Admin Manager',
      email: 'admin@dealership.com',
      password: 'adminpassword123',
      role: 'admin'
    });

    const user = await User.create({
      name: 'John Customer',
      email: 'user@example.com',
      password: 'password123',
      role: 'user'
    });

    await Vehicle.insertMany(sampleVehicles);

    console.log('Database seeded successfully!');
    console.log(`Admin Account: admin@dealership.com / adminpassword123`);
    console.log(`User Account: user@example.com / password123`);

    process.exit(0);
  } catch (error) {
    console.error(`Seeding error: ${error.message}`);
    process.exit(1);
  }
};

seedDB();
