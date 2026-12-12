import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { createApp } from '../src/server.js';
import { seedDatabase } from '../src/seed/seedData.js';

function findLocalMongod() {
  const root = 'C:\\Program Files\\MongoDB\\Server';
  if (!fs.existsSync(root)) return null;
  const versions = fs.readdirSync(root).sort().reverse();
  for (const v of versions) {
    const bin = path.join(root, v, 'bin', 'mongod.exe');
    if (fs.existsSync(bin)) return bin;
  }
  return null;
}

describe('LabPulse End-to-End API & MongoDB Tests', () => {
  let mongod;
  let server;
  let baseUrl;
  let studentToken;
  let instructorToken;

  before(async () => {
    const systemBinary = findLocalMongod();
    mongod = await MongoMemoryServer.create({
      instance: { dbName: 'labpulse_test' },
      ...(systemBinary ? { binary: { systemBinary } } : {}),
    });
    await mongoose.connect(mongod.getUri());
    await seedDatabase();

    const app = createApp();
    app.locals.dbMode = 'test';
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  });

  async function request(endpoint, { method = 'GET', token, body } = {}) {
    const res = await fetch(`${baseUrl}${endpoint}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, data };
  }

  it('health endpoint returns ok', async () => {
    const res = await request('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.data.status, 'ok');
  });

  it('supports Student & Instructor demo login with MongoDB sessions', async () => {
    const sRes = await request('/api/auth/demo', {
      method: 'POST',
      body: { role: 'Student' },
    });
    assert.equal(sRes.status, 200);
    assert.equal(sRes.data.user.role, 'Student');
    studentToken = sRes.data.token;

    const iRes = await request('/api/auth/demo', {
      method: 'POST',
      body: { role: 'Instructor' },
    });
    assert.equal(iRes.status, 200);
    assert.equal(iRes.data.user.role, 'Instructor');
    instructorToken = iRes.data.token;
  });

  it('validates registration input and rejects duplicate email', async () => {
    const shortPw = await request('/api/auth/register', {
      method: 'POST',
      body: {
        fullName: 'Test User',
        usnOrFacultyId: '1AT23CS099',
        role: 'Student',
        email: 'short@labpulse.edu',
        password: '123',
      },
    });
    assert.equal(shortPw.status, 400);

    const dup = await request('/api/auth/register', {
      method: 'POST',
      body: {
        fullName: 'Aarav Copy',
        usnOrFacultyId: '1AT23CS098',
        role: 'Student',
        email: 'student@labpulse.edu',
        password: 'password123',
      },
    });
    assert.equal(dup.status, 409);
  });

  it('seeds all 7 engineering labs, departments, room numbers, and subjects in MongoDB', async () => {
    const deptRes = await request('/api/departments', { token: studentToken });
    assert.equal(deptRes.status, 200);
    assert.equal(deptRes.data.length, 7);

    const res = await request('/api/equipment', { token: studentToken });
    assert.equal(res.status, 200);
    assert.equal(res.data.length, 14);

    const departments = new Set(res.data.map((e) => e.department));
    for (const expected of [
      'Embedded Systems (IoT)',
      'Mechanical Lab',
      'Automobile Lab',
      'Robotics Lab',
      'Computer Science Lab',
      'Electrical Lab',
      'Civil Lab',
    ]) {
      assert.ok(departments.has(expected), `Missing department ${expected}`);
    }

    const rooms = new Set(res.data.map((e) => e.roomNumber));
    for (const r of ['302', '108', '416', 'G12', '310', '204', 'G04']) {
      assert.ok(rooms.has(r), `Missing room ${r}`);
    }
  });

  it('creates priority booking, blocks duplicate slot and damaged equipment', async () => {
    const eqRes = await request('/api/equipment', { token: studentToken });
    const availableEq = eqRes.data.find((e) => e.status === 'Available');
    const damagedEq = eqRes.data.find((e) => e.status === 'Damaged');

    const created = await request('/api/bookings', {
      method: 'POST',
      token: studentToken,
      body: {
        equipmentId: availableEq._id,
        studentName: 'Aarav Sharma',
        usn: '1AT23CS014',
        subjectName: availableEq.relatedSubject,
        priority: 'Urgent',
        date: '2026-12-22',
        timeSlot: '09:00 AM - 11:00 AM',
        purpose: 'Urgent capstone verification run',
      },
    });
    assert.equal(created.status, 201);
    assert.equal(created.data.priority, 'Urgent');

    const conflict = await request('/api/bookings', {
      method: 'POST',
      token: studentToken,
      body: {
        equipmentId: availableEq._id,
        studentName: 'Aarav Sharma',
        usn: '1AT23CS014',
        subjectName: availableEq.relatedSubject,
        priority: 'High',
        date: '2026-12-22',
        timeSlot: '09:00 AM - 11:00 AM',
        purpose: 'Conflict test',
      },
    });
    assert.equal(conflict.status, 409);

    const blockedDamaged = await request('/api/bookings', {
      method: 'POST',
      token: studentToken,
      body: {
        equipmentId: damagedEq._id,
        studentName: 'Aarav Sharma',
        usn: '1AT23CS014',
        subjectName: damagedEq.relatedSubject,
        priority: 'Normal',
        date: '2026-12-22',
        timeSlot: '11:00 AM - 01:00 PM',
        purpose: 'Should fail on damaged equipment',
      },
    });
    assert.equal(blockedDamaged.status, 400);
  });

  it('allows Instructor to log hardware damage and resolve it back to Available', async () => {
    const eqRes = await request('/api/equipment', { token: instructorToken });
    const target = eqRes.data.find((e) => e.status === 'Available');

    const dmg = await request(`/api/equipment/${target._id}/status`, {
      method: 'PATCH',
      token: instructorToken,
      body: {
        status: 'Damaged',
        damagedComponent: 'Power Supply Rail',
        severity: 'Critical',
        notes: 'Fuse blown during overload test',
      },
    });
    assert.equal(dmg.status, 200);
    assert.equal(dmg.data.status, 'Damaged');
    assert.equal(dmg.data.damageReport.damagedComponent, 'Power Supply Rail');

    const logs = await request('/api/damage-logs', { token: instructorToken });
    assert.equal(logs.status, 200);
    const createdLog = logs.data.find(
      (l) => l.damagedComponent === 'Power Supply Rail'
    );
    assert.ok(createdLog);

    const resolved = await request(`/api/damage-logs/${createdLog._id}`, {
      method: 'PATCH',
      token: instructorToken,
      body: { actionStatus: 'Resolved' },
    });
    assert.equal(resolved.status, 200);
    assert.equal(resolved.data.log.actionStatus, 'Resolved');
    assert.equal(resolved.data.equipment.status, 'Available');
  });

  it('enforces role authorization and revokes MongoDB session on logout', async () => {
    const forbidden = await request('/api/users', { token: studentToken });
    assert.equal(forbidden.status, 403);

    const logout = await request('/api/auth/logout', {
      method: 'POST',
      token: studentToken,
    });
    assert.equal(logout.status, 200);

    const afterLogout = await request('/api/auth/me', { token: studentToken });
    assert.equal(afterLogout.status, 401);
  });
});
