/**
 * tasks.test.js – Integration tests for Phase 3 Task CRUD, filtering,
 * user scoping, attachments, and domain event bus -> ActivityLog logging & cascade.
 */
import request from 'supertest';
import mongoose from 'mongoose';

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://localhost:27017/duemate_test';
process.env.JWT_SECRET = 'test_jwt_secret_for_duemate_integration_suite_12345';

const { default: app } = await import('../src/server.js');
const { connectDB, disconnectDB } = await import('../src/config/db.js');
const { default: User } = await import('../src/models/User.js');
const { default: Task } = await import('../src/models/Task.js');
const { default: ActivityLog } = await import('../src/models/ActivityLog.js');

const waitForAsyncListeners = () => new Promise((r) => setTimeout(r, 120));

describe('Tasks API (/api/tasks)', () => {
  let agentA;
  let agentB;

  beforeAll(async () => {
    await connectDB();
  });

  beforeEach(async () => {
    await Promise.all([
      User.deleteMany({}),
      Task.deleteMany({}),
      ActivityLog.deleteMany({}),
    ]);

    agentA = request.agent(app);
    await agentA.post('/api/auth/register').send({
      name: 'Task Owner A',
      email: 'owner.a@example.com',
      password: 'Password123!',
    });

    agentB = request.agent(app);
    await agentB.post('/api/auth/register').send({
      name: 'Task Owner B',
      email: 'owner.b@example.com',
      password: 'Password123!',
    });
  });

  afterAll(async () => {
    await Promise.all([
      User.deleteMany({}),
      Task.deleteMany({}),
      ActivityLog.deleteMany({}),
    ]);
    if (mongoose.connection.db) {
      await mongoose.connection.dropDatabase();
    }
    await disconnectDB();
  });

  test('creates, lists, filters, sorts, searches, and enforces date order', async () => {
    const future = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
    const past = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();

    // Invalid date order: startDate after deadline
    const badDates = await agentA.post('/api/tasks').send({
      title: 'Bad Dates Task',
      startDate: future,
      deadline: past,
    });
    expect(badDates.status).toBe(422);

    const t1 = await agentA.post('/api/tasks').send({
      title: 'Submit tax documents',
      description: 'Upload W2 and receipts',
      deadline: past,
      priority: 'urgent',
      status: 'in-progress',
      category: 'Finance',
      tags: ['Tax', '2026'],
    });
    expect(t1.status).toBe(201);
    expect(t1.body.task.tags).toEqual(['tax', '2026']);

    const t2 = await agentA.post('/api/tasks').send({
      title: 'Read engineering RFC',
      deadline: future,
      priority: 'low',
      status: 'todo',
      category: 'Work',
      tags: ['architecture'],
    });
    expect(t2.status).toBe(201);

    // User B cannot see User A's tasks
    const bList = await agentB.get('/api/tasks');
    expect(bList.status).toBe(200);
    expect(bList.body.tasks).toHaveLength(0);

    // Filter overdue
    const overdueRes = await agentA.get('/api/tasks?status=overdue');
    expect(overdueRes.status).toBe(200);
    expect(overdueRes.body.tasks).toHaveLength(1);
    expect(overdueRes.body.tasks[0].title).toBe('Submit tax documents');

    // Search + priority sort
    const searchRes = await agentA.get('/api/tasks?search=RFC');
    expect(searchRes.body.tasks).toHaveLength(1);
    expect(searchRes.body.tasks[0].title).toBe('Read engineering RFC');

    const prioRes = await agentA.get('/api/tasks?sortBy=priority&sortOrder=desc');
    expect(prioRes.body.tasks.map((t) => t.priority)).toEqual(['urgent', 'low']);
  });

  test('enforces cross-user isolation and records activity logs via event bus', async () => {
    const createRes = await agentA.post('/api/tasks').send({
      title: 'Prepare sprint demo',
      priority: 'high',
      deadline: new Date(Date.now() + 86400000).toISOString(),
    });
    const taskId = createRes.body.task._id;

    // Cross-user read/update/delete denied
    const bGet = await agentB.get(`/api/tasks/${taskId}`);
    expect(bGet.status).toBe(404);
    const bPatch = await agentB.patch(`/api/tasks/${taskId}`).send({ title: 'Hijacked' });
    expect(bPatch.status).toBe(404);
    const bDel = await agentB.delete(`/api/tasks/${taskId}`);
    expect(bDel.status).toBe(404);

    // Complete task -> sets completedAt & logs statusChanged + completed
    const completeRes = await agentA.patch(`/api/tasks/${taskId}`).send({
      status: 'completed',
      priority: 'urgent',
    });
    expect(completeRes.status).toBe(200);
    expect(completeRes.body.task.completedAt).toBeTruthy();

    await waitForAsyncListeners();

    const logs = await ActivityLog.find({ taskId }).sort({ createdAt: 1 });
    const actions = logs.map((l) => l.action);
    expect(actions).toContain('task.created');
    expect(actions).toContain('task.updated');
    expect(actions).toContain('task.statusChanged');
    expect(actions).toContain('task.completed');

    // Reopen clears completedAt
    const reopenRes = await agentA.patch(`/api/tasks/${taskId}`).send({ status: 'todo' });
    expect(reopenRes.body.task.completedAt).toBeNull();

    // Delete cascades ActivityLogs
    const delRes = await agentA.delete(`/api/tasks/${taskId}`);
    expect(delRes.status).toBe(200);

    await waitForAsyncListeners();
    const remainingLogs = await ActivityLog.find({ taskId });
    expect(remainingLogs).toHaveLength(0);
  });

  test('attaches valid files, rejects invalid types, and deletes attachments', async () => {
    const createRes = await agentA.post('/api/tasks').send({
      title: 'Task with attachments',
    });
    const taskId = createRes.body.task._id;

    const badUpload = await agentA
      .post(`/api/tasks/${taskId}/attachments`)
      .attach('file', Buffer.from('#!/bin/sh'), {
        filename: 'script.sh',
        contentType: 'application/x-sh',
      });
    expect(badUpload.status).toBe(400);

    const goodUpload = await agentA
      .post(`/api/tasks/${taskId}/attachments`)
      .attach('file', Buffer.from('Hello DueMate attachment'), {
        filename: 'notes.txt',
        contentType: 'text/plain',
      });
    expect(goodUpload.status).toBe(201);
    expect(goodUpload.body.task.attachments).toHaveLength(1);
    const attachmentId = goodUpload.body.task.attachments[0]._id;
    expect(goodUpload.body.task.attachments[0].url).toMatch(/^\/uploads\/attachments\/.+\.txt$/);

    const delAtt = await agentA.delete(`/api/tasks/${taskId}/attachments/${attachmentId}`);
    expect(delAtt.status).toBe(200);
    expect(delAtt.body.task.attachments).toHaveLength(0);

    // Clean up task
    await agentA.delete(`/api/tasks/${taskId}`);
  });
});
