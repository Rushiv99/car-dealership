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
