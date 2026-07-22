const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');

let mongoServer;
let adminToken;
let userToken;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany();
  }

  // Register user and admin
  const userRes = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Regular Customer',
      email: 'customer@example.com',
      password: 'password123',
      role: 'user'
    });
  userToken = userRes.body.token;

  const adminRes = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Dealership Manager',
      email: 'manager@dealership.com',
      password: 'adminpassword123',
      role: 'admin'
    });
  adminToken = adminRes.body.token;
});

describe('Vehicle Creation & Listing Endpoints (POST & GET /api/vehicles)', () => {
  const sampleVehicle = {
    make: 'Porsche',
    model: '911 GT3 RS',
    year: 2024,
    category: 'Sports',
    price: 241300,
    quantity: 3,
    description: 'Track-focused aerodynamic performance car.',
    imageUrl: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e'
  };

  it('should allow admin user to add a new vehicle', async () => {
    const res = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(sampleVehicle);

    expect(res.statusCode).toEqual(201);
    expect(res.body.vehicle).toHaveProperty('_id');
    expect(res.body.vehicle.make).toBe('Porsche');
    expect(res.body.vehicle.model).toBe('911 GT3 RS');
    expect(res.body.vehicle.quantity).toBe(3);
  });

  it('should reject non-admin user from creating a vehicle (403 Forbidden)', async () => {
    const res = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${userToken}`)
      .send(sampleVehicle);

    expect(res.statusCode).toEqual(403);
    expect(res.body.message).toMatch(/admin/i);
  });

  it('should return 400 bad request if required vehicle fields are missing', async () => {
    const res = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        make: 'Porsche'
      });

    expect(res.statusCode).toEqual(400);
  });

  it('should fetch list of all available vehicles', async () => {
    // Seed vehicle
    await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(sampleVehicle);

    const res = await request(app)
      .get('/api/vehicles')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toEqual(200);
    expect(Array.isArray(res.body.vehicles)).toBe(true);
    expect(res.body.vehicles.length).toBe(1);
    expect(res.body.vehicles[0].model).toBe('911 GT3 RS');
  });
});

describe('Vehicle Search & Filtering Endpoint (GET /api/vehicles/search)', () => {
  beforeEach(async () => {
    // Seed test vehicles
    await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        make: 'Tesla',
        model: 'Model S Plaid',
        year: 2024,
        category: 'Electric',
        price: 89990,
        quantity: 5
      });

    await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        make: 'BMW',
        model: 'M5 Competition',
        year: 2023,
        category: 'Sedan',
        price: 110900,
        quantity: 2
      });

    await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        make: 'Porsche',
        model: 'Cayenne Turbo',
        year: 2024,
        category: 'SUV',
        price: 147000,
        quantity: 1
      });
  });

  it('should search vehicles by make case-insensitively', async () => {
    const res = await request(app)
      .get('/api/vehicles/search?make=tesla')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.vehicles.length).toBe(1);
    expect(res.body.vehicles[0].model).toBe('Model S Plaid');
  });

  it('should filter vehicles by category', async () => {
    const res = await request(app)
      .get('/api/vehicles/search?category=SUV')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.vehicles.length).toBe(1);
    expect(res.body.vehicles[0].make).toBe('Porsche');
  });

  it('should filter vehicles by price range (minPrice and maxPrice)', async () => {
    const res = await request(app)
      .get('/api/vehicles/search?minPrice=90000&maxPrice=120000')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.vehicles.length).toBe(1);
    expect(res.body.vehicles[0].model).toBe('M5 Competition');
  });
});

describe('Vehicle Update & Delete Endpoints (PUT & DELETE /api/vehicles/:id)', () => {
  let createdVehicleId;

  beforeEach(async () => {
    const res = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        make: 'Audi',
        model: 'RS6 Avant',
        year: 2024,
        category: 'Wagon',
        price: 125000,
        quantity: 4
      });
    createdVehicleId = res.body.vehicle._id;
  });

  it('should allow admin user to update vehicle details', async () => {
    const res = await request(app)
      .put(`/api/vehicles/${createdVehicleId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        price: 130000,
        quantity: 6
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body.vehicle.price).toBe(130000);
    expect(res.body.vehicle.quantity).toBe(6);
  });

  it('should reject non-admin from updating vehicle (403 Forbidden)', async () => {
    const res = await request(app)
      .put(`/api/vehicles/${createdVehicleId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        price: 100000
      });

    expect(res.statusCode).toEqual(403);
  });

  it('should allow admin user to delete a vehicle', async () => {
    const res = await request(app)
      .delete(`/api/vehicles/${createdVehicleId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.message).toMatch(/deleted/i);

    // Verify deleted
    const fetchRes = await request(app)
      .get('/api/vehicles')
      .set('Authorization', `Bearer ${userToken}`);
    expect(fetchRes.body.vehicles.length).toBe(0);
  });

  it('should reject non-admin from deleting vehicle (403 Forbidden)', async () => {
    const res = await request(app)
      .delete(`/api/vehicles/${createdVehicleId}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toEqual(403);
  });
});


