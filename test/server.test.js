'use strict';

const assert = require('node:assert/strict');
const { before, after, test } = require('node:test');
const { createServer } = require('../src/server');

let server;
let baseUrl;

before(async () => {
  server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  baseUrl = `http://${address.address}:${address.port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test('health endpoint returns ok status', async () => {
  const response = await fetch(`${baseUrl}/health`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.status, 'ok');
  assert.equal(typeof body.uptimeSeconds, 'number');
});

test('tasks endpoint returns default tasks', async () => {
  const response = await fetch(`${baseUrl}/api/tasks`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.ok(Array.isArray(body.data));
  assert.ok(body.data.length >= 3);
});

test('tasks endpoint creates a task', async () => {
  const response = await fetch(`${baseUrl}/api/tasks`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ title: 'Record demo video', done: false })
  });
  const body = await response.json();

  assert.equal(response.status, 201);
  assert.equal(body.data.title, 'Record demo video');
  assert.equal(body.data.done, false);
});

test('metrics endpoint exposes Prometheus text format', async () => {
  const response = await fetch(`${baseUrl}/metrics`);
  const body = await response.text();

  assert.equal(response.status, 200);
  assert.match(body, /app_http_requests_total/);
  assert.match(body, /app_tasks_total/);
});
