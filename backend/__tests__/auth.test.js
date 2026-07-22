const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany();
  }
});

describe('User Registration Endpoint (POST /api/auth/register)', () => {
  it('should register a new user successfully and return token with user details', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        role: 'user'
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).toHaveProperty('_id');
    expect(res.body.user.name).toBe('John Doe');
    expect(res.body.user.email).toBe('john@example.com');
    expect(res.body.user.role).toBe('user');
    expect(res.body.user).not.toHaveProperty('password');
  });

  it('should return 400 bad request when required fields are missing', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'john@example.com'
      });

    expect(res.statusCode).toEqual(400);
    expect(res.body).toHaveProperty('message');
  });

  it('should return 400 bad request if user email is already registered', async () => {
    // First registration
    await request(app)
      .post('/api/auth/register')
      .send({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123'
      });

    // Duplicate registration
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'John Doe Duplicate',
        email: 'john@example.com',
        password: 'password456'
      });

    expect(res.statusCode).toEqual(400);
    expect(res.body.message).toMatch(/already registered|already exists/i);
  });

  it('should return 400 bad request for case-insensitive duplicate email registration', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123'
      });

    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'John Upper',
        email: 'JOHN@EXAMPLE.COM',
        password: 'password456'
      });

    expect(res.statusCode).toEqual(400);
    expect(res.body.message).toMatch(/already registered|already exists/i);
  });
});


describe('User Login Endpoint (POST /api/auth/login)', () => {
  beforeEach(async () => {
    // Seed user for login tests
    await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: 'securepassword123',
        role: 'user'
      });
  });

  it('should authenticate user with valid credentials and return JWT token', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'jane@example.com',
        password: 'securepassword123'
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe('jane@example.com');
  });

  it('should reject login with wrong password (401 Unauthorized)', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'jane@example.com',
        password: 'wrongpassword'
      });

    expect(res.statusCode).toEqual(401);
    expect(res.body.message).toMatch(/invalid credentials|invalid email or password/i);
  });

  it('should reject login with unregistered email (401 Unauthorized)', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'nobody@example.com',
        password: 'securepassword123'
      });

    expect(res.statusCode).toEqual(401);
    expect(res.body.message).toMatch(/invalid credentials|invalid email or password/i);
  });
});

describe('Protected Route Access & Admin Authorization Middleware', () => {
  let userToken;
  let adminToken;

  beforeEach(async () => {
    const userRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Normal User',
        email: 'user@example.com',
        password: 'password123',
        role: 'user'
      });
    userToken = userRes.body.token;

    const adminRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'adminpassword123',
        role: 'admin'
      });
    adminToken = adminRes.body.token;
  });

  it('should allow access to protected route with valid Bearer token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.user.email).toBe('user@example.com');
  });

  it('should reject access without token (401 Unauthorized)', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.statusCode).toEqual(401);
  });

  it('should allow admin user on admin route and reject standard user (403 Forbidden)', async () => {
    // Admin access
    const adminRes = await request(app)
      .get('/api/auth/admin-test')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminRes.statusCode).toEqual(200);

    // Standard user access to admin route
    const userRes = await request(app)
      .get('/api/auth/admin-test')
      .set('Authorization', `Bearer ${userToken}`);
    expect(userRes.statusCode).toEqual(403);
  });
});

