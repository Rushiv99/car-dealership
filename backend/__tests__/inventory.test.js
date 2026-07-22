const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');

let mongoServer;
let adminToken;
let userToken;
let testVehicleId;
let outOfStockVehicleId;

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

  // Register users
  const userRes = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Buyer',
      email: 'buyer@example.com',
      password: 'password123',
      role: 'user'
    });
  userToken = userRes.body.token;

  const adminRes = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Inventory Manager',
      email: 'inventory@dealership.com',
      password: 'adminpassword123',
      role: 'admin'
    });
  adminToken = adminRes.body.token;

  // Create vehicle with stock = 2
  const vehicleRes = await request(app)
    .post('/api/vehicles')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      make: 'Mercedes-Benz',
      model: 'AMG GT Black Series',
      year: 2023,
      category: 'Sports',
      price: 325000,
      quantity: 2
    });
  testVehicleId = vehicleRes.body.vehicle._id;

  // Create vehicle with stock = 0
  const outRes = await request(app)
    .post('/api/vehicles')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      make: 'Ferrari',
      model: 'SF90 Stradale',
      year: 2024,
      category: 'Hypercar',
      price: 524000,
      quantity: 0
    });
  outOfStockVehicleId = outRes.body.vehicle._id;
});

describe('Inventory Management Endpoints (Purchase & Restock)', () => {
  describe('POST /api/vehicles/:id/purchase', () => {
    it('should allow an authenticated user to purchase a vehicle and decrement quantity by 1', async () => {
      const res = await request(app)
        .post(`/api/vehicles/${testVehicleId}/purchase`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.statusCode).toEqual(200);
      expect(res.body.vehicle.quantity).toBe(1);
      expect(res.body.message).toMatch(/purchased/i);
    });

    it('should reject purchase when vehicle quantity is 0 (400 Bad Request)', async () => {
      const res = await request(app)
        .post(`/api/vehicles/${outOfStockVehicleId}/purchase`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.statusCode).toEqual(400);
      expect(res.body.message).toMatch(/out of stock/i);
    });
  });

  describe('POST /api/vehicles/:id/restock', () => {
    it('should allow admin user to restock vehicle quantity', async () => {
      const res = await request(app)
        .post(`/api/vehicles/${outOfStockVehicleId}/restock`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ amount: 5 });

      expect(res.statusCode).toEqual(200);
      expect(res.body.vehicle.quantity).toBe(5);
      expect(res.body.message).toMatch(/restocked/i);
    });

    it('should reject non-admin from restocking vehicle (403 Forbidden)', async () => {
      const res = await request(app)
        .post(`/api/vehicles/${outOfStockVehicleId}/restock`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ amount: 5 });

      expect(res.statusCode).toEqual(403);
    });

    it('should reject restock with non-positive amount (400 Bad Request)', async () => {
      const res = await request(app)
        .post(`/api/vehicles/${testVehicleId}/restock`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ amount: 0 });

      expect(res.statusCode).toEqual(400);
    });
  });
});
