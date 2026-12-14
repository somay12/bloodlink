import { afterAll, afterEach, beforeAll, describe, expect, it, jest } from '@jest/globals';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import User from '../src/models/User.js';
import BloodRequest from '../src/models/BloodRequest.js';
import Camp from '../src/models/Camp.js';
import Donation from '../src/models/Donation.js';
import generateToken from '../src/utils/generateToken.js';

jest.setTimeout(120000);

let app;
let mongoServer;

const makeUser = async (overrides = {}) =>
  User.create({
    name: 'Test User',
    email: `test-${new mongoose.Types.ObjectId()}@example.com`,
    passwordHash: 'StrongPass9',
    role: 'donor',
    phone: '+911234567890',
    ...overrides,
  });

const authorization = (user) => `Bearer ${generateToken(user)}`;

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret-for-bloodlink-with-more-than-32-characters';
  process.env.CLIENT_URL = 'http://localhost:5173';
  process.env.CONSENT_VERSION = '1';
  const uri = process.env.MONGO_TEST_URI;
  if (!uri) {
    const binary = process.env.MONGOMS_SYSTEM_BINARY
      ? { binary: { systemBinary: process.env.MONGOMS_SYSTEM_BINARY } }
      : {};
    mongoServer = await MongoMemoryServer.create(binary);
  }
  await mongoose.connect(uri || mongoServer.getUri(), { dbName: 'bloodlink_test' });
  const { default: createApp } = await import('../src/app.js');
  app = createApp();
});

afterEach(async () => {
  if (mongoose.connection.readyState !== 1) return;
  await Promise.all(
    Object.values(mongoose.connection.collections).map((collection) => collection.deleteMany({}))
  );
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});

describe('API security and account controls', () => {
  it('validates registration password and requires explicit consent', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'New Donor',
      email: 'new@example.com',
      password: 'password',
      consent: false,
    });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errors.map((error) => error.path)).toEqual(
      expect.arrayContaining(['password', 'consent'])
    );
  });

  it('registers with valid consent and records the consent version', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'New Donor',
      email: 'new@example.com',
      password: 'StrongPass9',
      consent: true,
    });

    expect(response.status).toBe(201);
    expect(response.body.data.user.email).toBe('new@example.com');
    expect(response.body.data.user.consentAcceptedAt).toBeTruthy();
    expect(response.body.data.user.consentVersion).toBe('1');
    expect(response.body.data.user.passwordHash).toBeUndefined();
  });

  it('logs in with a valid password without returning the password hash', async () => {
    const user = await makeUser();
    const response = await request(app).post('/api/auth/login').send({
      email: user.email,
      password: 'StrongPass9',
    });

    expect(response.status).toBe(200);
    expect(response.body.data.token).toBeTruthy();
    expect(response.body.data.user.passwordHash).toBeUndefined();
  });

  it('blocks non-admin users from admin routes', async () => {
    const donor = await makeUser();
    const response = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', authorization(donor));

    expect(response.status).toBe(403);
    expect(response.body).toMatchObject({ success: false, data: null });
  });

  it('never exposes donor email, phone, or password hash in the donor list', async () => {
    const donor = await makeUser();
    const response = await request(app).get('/api/donors');
    const serialized = JSON.stringify(response.body);

    expect(response.status).toBe(200);
    expect(serialized).not.toContain(donor.email);
    expect(serialized).not.toContain(donor.phone);
    expect(serialized).not.toContain('passwordHash');
  });

  it('does not return a donor phone number from the contact endpoint', async () => {
    const donor = await makeUser();
    const requester = await makeUser({ role: 'requester' });
    const response = await request(app)
      .post(`/api/donors/${donor._id}/contact`)
      .set('Authorization', authorization(requester));

    expect(response.status).toBe(200);
    expect(response.body.data.contactAvailable).toBe(true);
    expect(response.body.data.phone).toBeUndefined();
    expect(JSON.stringify(response.body)).not.toContain(donor.phone);
  });

  it('does not expose donor contact details in accepted request responses', async () => {
    const requester = await makeUser({ role: 'requester' });
    const donor = await makeUser();
    const requestRecord = await BloodRequest.create({
      requester: requester._id,
      bloodGroup: 'O+',
      units: 1,
      responses: [{ donor: donor._id, status: 'accepted' }],
    });

    const response = await request(app)
      .get(`/api/requests/${requestRecord._id}/responses`)
      .set('Authorization', authorization(requester));

    expect(response.status).toBe(200);
    expect(JSON.stringify(response.body)).not.toContain(donor.email);
    expect(JSON.stringify(response.body)).not.toContain(donor.phone);
  });

  it('redacts contact details from admin user responses', async () => {
    const admin = await makeUser({ role: 'admin' });
    const target = await makeUser();
    const response = await request(app)
      .get('/api/admin/users')
      .set('Authorization', authorization(admin));
    const serialized = JSON.stringify(response.body);

    expect(response.status).toBe(200);
    expect(serialized).not.toContain(target.email);
    expect(serialized).not.toContain(target.phone);
    expect(serialized).not.toContain('passwordHash');
  });

  it('rejects NoSQL operator injection during login', async () => {
    const response = await request(app).post('/api/auth/login').send({
      email: { $gt: '' },
      password: { $ne: '' },
    });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ success: false, data: null });
  });

  it('rejects malformed Mongo ids with a validation response', async () => {
    const response = await request(app).get('/api/requests/not-a-mongo-id');

    expect(response.status).toBe(400);
    expect(response.body.errors[0].path).toBe('id');
  });

  it('exports only the authenticated user profile and related records', async () => {
    const user = await makeUser();
    const requestRecord = await BloodRequest.create({
      requester: user._id,
      patientName: 'Patient',
      bloodGroup: 'O+',
      units: 1,
      city: 'Jaipur',
    });
    await Donation.create({ donor: user._id, request: requestRecord._id });
    await Camp.create({
      title: 'Blood Drive',
      registeredDonors: [user._id],
    });

    const response = await request(app)
      .get('/api/auth/me/export')
      .set('Authorization', authorization(user));

    expect(response.status).toBe(200);
    expect(response.body.data.user.email).toBe(user.email);
    expect(response.body.data.user.phone).toBe(user.phone);
    expect(response.body.data.user.passwordHash).toBeUndefined();
    expect(response.body.data.requests).toHaveLength(1);
    expect(response.body.data.donations).toHaveLength(1);
    expect(response.body.data.registeredCamps).toHaveLength(1);
  });

  it('deletes an account and anonymizes its related records', async () => {
    const user = await makeUser();
    const requestRecord = await BloodRequest.create({
      requester: user._id,
      patientName: 'Patient',
      bloodGroup: 'O+',
      units: 1,
      city: 'Jaipur',
      status: 'open',
    });
    await Donation.create({ donor: user._id, request: requestRecord._id });
    const camp = await Camp.create({ title: 'Blood Drive', registeredDonors: [user._id] });
    const otherRequester = await makeUser({ role: 'requester' });
    const respondedRequest = await BloodRequest.create({
      requester: otherRequester._id,
      bloodGroup: 'A+',
      units: 1,
      responses: [{ donor: user._id, message: 'Available to donate' }],
    });

    const response = await request(app)
      .delete('/api/auth/me')
      .set('Authorization', authorization(user))
      .send({ currentPassword: 'StrongPass9' });

    expect(response.status).toBe(200);
    expect(await User.exists({ _id: user._id })).toBeNull();
    const anonymizedRequest = await BloodRequest.findById(requestRecord._id);
    expect(anonymizedRequest.requester).toBeNull();
    expect(anonymizedRequest.patientName).toBeNull();
    expect(anonymizedRequest.status).toBe('closed');
    expect((await BloodRequest.findById(respondedRequest._id)).responses).toHaveLength(0);
    expect((await Donation.findOne({ request: requestRecord._id })).donor).toBeNull();
    expect((await Camp.findById(camp._id)).registeredDonors).toHaveLength(0);
  });
});
