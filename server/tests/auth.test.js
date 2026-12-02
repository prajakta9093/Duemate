/**
 * auth.test.js – Integration tests for Phase 2 authentication & account endpoints.
 */
import crypto from 'crypto';
import request from 'supertest';
import mongoose from 'mongoose';
import { jest } from '@jest/globals';

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://localhost:27017/duemate_test';
process.env.JWT_SECRET = 'test_jwt_secret_for_duemate_integration_suite_12345';

const { default: app } = await import('../src/server.js');
const { connectDB, disconnectDB } = await import('../src/config/db.js');
const { default: User } = await import('../src/models/User.js');
const { emailService } = await import('../src/services/emailService.js');

describe('Auth & Account API (/api/auth)', () => {
  beforeAll(async () => {
    await connectDB();
  });

  beforeEach(async () => {
    await User.deleteMany({});
  });

  afterAll(async () => {
    await User.deleteMany({});
    if (mongoose.connection.db) {
      await mongoose.connection.dropDatabase();
    }
    await disconnectDB();
  });

  test('registers user, sets httpOnly cookie, and prevents duplicate email', async () => {
    const agent = request.agent(app);

    const res = await agent.post('/api/auth/register').send({
      name: 'Alice Tester',
      email: 'alice@example.com',
      password: 'Password123!',
      timezone: 'America/New_York',
      theme: 'light',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.user.email).toBe('alice@example.com');
    expect(res.body.user.theme).toBe('light');
    expect(res.body.user.preferences.defaultReminderOffsetDays).toBe(4);
    expect(res.body.user.passwordHash).toBeUndefined();

    const setCookie = res.headers['set-cookie']?.[0] || '';
    expect(setCookie).toContain('token=');
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('SameSite=Lax');

    const meRes = await agent.get('/api/auth/me');
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.email).toBe('alice@example.com');

    const dupRes = await request(app).post('/api/auth/register').send({
      name: 'Alice Clone',
      email: 'alice@example.com',
      password: 'Password123!',
    });
    expect(dupRes.status).toBe(409);
  });

  test('rejects unauthenticated /me and invalid credentials, then logs in and logs out', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Bob User',
      email: 'bob@example.com',
      password: 'Password123!',
    });

    const unauth = await request(app).get('/api/auth/me');
    expect(unauth.status).toBe(401);

    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'bob@example.com',
      password: 'WrongPassword!',
    });
    expect(badLogin.status).toBe(401);

    const agent = request.agent(app);
    const loginRes = await agent.post('/api/auth/login').send({
      email: 'bob@example.com',
      password: 'Password123!',
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.user.email).toBe('bob@example.com');

    const logoutRes = await agent.post('/api/auth/logout');
    expect(logoutRes.status).toBe(200);

    const afterLogout = await agent.get('/api/auth/me');
    expect(afterLogout.status).toBe(401);
  });

  test('updates profile, preferences, theme, and validates inputs', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({
      name: 'Cara Dev',
      email: 'cara@example.com',
      password: 'Password123!',
    });

    const badUpdate = await agent.patch('/api/auth/profile').send({
      theme: 'neon',
    });
    expect(badUpdate.status).toBe(422);

    const updateRes = await agent.patch('/api/auth/profile').send({
      name: 'Cara Updated',
      theme: 'light',
      preferences: {
        emailNotifications: false,
        browserNotifications: true,
        timezone: 'Asia/Kolkata',
        defaultReminderOffsetDays: 7,
      },
    });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.user.name).toBe('Cara Updated');
    expect(updateRes.body.user.theme).toBe('light');
    expect(updateRes.body.user.preferences).toEqual({
      emailNotifications: false,
      browserNotifications: true,
      timezone: 'Asia/Kolkata',
      defaultReminderOffsetDays: 7,
    });
  });

  test('uploads valid PNG avatar, deletes avatar, and rejects invalid file types', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({
      name: 'Dan Avatar',
      email: 'dan@example.com',
      password: 'Password123!',
    });

    const badFileRes = await agent
      .post('/api/auth/avatar')
      .attach('avatar', Buffer.from('not-an-image'), {
        filename: 'test.txt',
        contentType: 'text/plain',
      });
    expect(badFileRes.status).toBe(400);

    const pngHeader = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');
    const uploadRes = await agent
      .post('/api/auth/avatar')
      .attach('avatar', pngHeader, {
        filename: 'avatar.png',
        contentType: 'image/png',
      });
    expect(uploadRes.status).toBe(200);
    expect(uploadRes.body.user.avatar).toMatch(/^\/uploads\/avatars\/.+\.png$/);

    const delRes = await agent.delete('/api/auth/avatar');
    expect(delRes.status).toBe(200);
    expect(delRes.body.user.avatar).toBe('');
  });

  test('changes password and completes hashed forgot/reset password flow', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({
      name: 'Eve Security',
      email: 'eve@example.com',
      password: 'Password123!',
    });

    const badChange = await agent.patch('/api/auth/password').send({
      currentPassword: 'WrongPassword!',
      newPassword: 'NewPassword123!',
    });
    expect(badChange.status).toBe(400);

    const goodChange = await agent.patch('/api/auth/password').send({
      currentPassword: 'Password123!',
      newPassword: 'NewPassword123!',
    });
    expect(goodChange.status).toBe(200);

    let capturedResetUrl = '';
    const emailSpy = jest
      .spyOn(emailService, 'sendPasswordResetEmail')
      .mockImplementation(async ({ resetUrl }) => {
        capturedResetUrl = resetUrl;
        return { messageId: 'mock-id' };
      });

    const forgotRes = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'eve@example.com' });
    expect(forgotRes.status).toBe(200);
    expect(emailSpy).toHaveBeenCalledTimes(1);

    const rawToken = capturedResetUrl.split('/reset-password/')[1];
    expect(rawToken).toBeTruthy();

    // Ensure DB stores hashed token, not plaintext token
    const storedUser = await User.findOne({ email: 'eve@example.com' }).select('+resetToken +resetExpires');
    const expectedHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    expect(storedUser.resetToken).toBe(expectedHash);
    expect(storedUser.resetToken).not.toBe(rawToken);
    expect(storedUser.resetExpires.getTime()).toBeGreaterThan(Date.now());

    const resetRes = await request(app).post('/api/auth/reset-password').send({
      token: rawToken,
      password: 'ResetPassword999!',
    });
    expect(resetRes.status).toBe(200);

    // Token cannot be reused
    const reuseRes = await request(app).post('/api/auth/reset-password').send({
      token: rawToken,
      password: 'AnotherPassword999!',
    });
    expect(reuseRes.status).toBe(400);

    // Login works with new password
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'eve@example.com',
      password: 'ResetPassword999!',
    });
    expect(loginRes.status).toBe(200);

    emailSpy.mockRestore();
  });
});
