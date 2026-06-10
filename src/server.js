'use strict';

const http = require('node:http');
const { URL } = require('node:url');

const startedAt = Date.now();
const tasks = [
  { id: 1, title: 'Create Git repository', done: true },
  { id: 2, title: 'Dockerize REST API', done: true },
  { id: 3, title: 'Configure CI/CD pipeline', done: false }
];

const metrics = {
  requests: new Map()
};

function createServer() {
  return http.createServer(async (req, res) => {
    const route = normalizeRoute(req.url);

    try {
      if (req.method === 'GET' && route === '/') {
        return sendJson(req, res, 200, {
          service: 'Intro DevOps API',
          version: '1.0.0',
          endpoints: ['GET /health', 'GET /api/tasks', 'POST /api/tasks', 'GET /metrics']
        });
      }

      if (req.method === 'GET' && route === '/health') {
        return sendJson(req, res, 200, {
          status: 'ok',
          uptimeSeconds: Math.round((Date.now() - startedAt) / 1000)
        });
      }

      if (req.method === 'GET' && route === '/api/tasks') {
        return sendJson(req, res, 200, { data: tasks });
      }

      if (req.method === 'POST' && route === '/api/tasks') {
        const body = await readJson(req);

        if (!body.title || typeof body.title !== 'string') {
          return sendJson(req, res, 400, { error: 'title is required' });
        }

        const task = {
          id: nextTaskId(),
          title: body.title.trim(),
          done: Boolean(body.done)
        };

        tasks.push(task);
        return sendJson(req, res, 201, { data: task });
      }

      if (req.method === 'GET' && route === '/metrics') {
        return sendText(req, res, 200, renderMetrics());
      }

      return sendJson(req, res, 404, { error: 'not found' });
    } catch (error) {
      return sendJson(req, res, 500, { error: error.message });
    }
  });
}

function normalizeRoute(rawUrl = '/') {
  const url = new URL(rawUrl, 'http://localhost');
  return url.pathname;
}

function sendJson(req, res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body)
  });
  res.end(body);
  recordRequest(req, statusCode);
}

function sendText(req, res, statusCode, body) {
  res.writeHead(statusCode, {
    'content-type': 'text/plain; version=0.0.4; charset=utf-8',
    'content-length': Buffer.byteLength(body)
  });
  res.end(body);
  recordRequest(req, statusCode);
}

function recordRequest(req, statusCode) {
  const route = normalizeRoute(req.url);
  const key = `${req.method}|${route}|${statusCode}`;
  metrics.requests.set(key, (metrics.requests.get(key) || 0) + 1);
}

async function readJson(req) {
  const chunks = [];

  for await (const chunk of req) {
    chunks.push(chunk);
  }

  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

function nextTaskId() {
  return tasks.reduce((maxId, task) => Math.max(maxId, task.id), 0) + 1;
}

function renderMetrics() {
  const lines = [
    '# HELP app_http_requests_total Total HTTP requests handled by route and status.',
    '# TYPE app_http_requests_total counter'
  ];

  for (const [key, value] of metrics.requests.entries()) {
    const [method, route, status] = key.split('|');
    lines.push(`app_http_requests_total{method="${method}",route="${route}",status="${status}"} ${value}`);
  }

  lines.push('# HELP app_tasks_total Number of tasks stored in memory.');
  lines.push('# TYPE app_tasks_total gauge');
  lines.push(`app_tasks_total ${tasks.length}`);
  lines.push('# HELP process_uptime_seconds Process uptime in seconds.');
  lines.push('# TYPE process_uptime_seconds gauge');
  lines.push(`process_uptime_seconds ${Math.round(process.uptime())}`);

  return `${lines.join('\n')}\n`;
}

module.exports = {
  createServer,
  renderMetrics
};
