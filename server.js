import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createReport, createSubscription, getStation, listReports, listStations, ownerUpdate } from './src/lib/store.js';
import { getQuery, json, parseBody, sendFile } from './src/lib/utils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, 'public');
const port = Number(process.env.PORT || 3000);

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml'
};

function serveStatic(req, res, pathname) {
  const filePath = path.join(publicDir, pathname === '/' ? 'index.html' : pathname.replace(/^\//, ''));
  if (!filePath.startsWith(publicDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    return false;
  }
  const ext = path.extname(filePath);
  sendFile(res, 200, mimeTypes[ext] || 'text/plain; charset=utf-8', fs.readFileSync(filePath));
  return true;
}

function validateReport(body) {
  const required = ['userId', 'stationId', 'fuelType', 'status', 'gps'];
  if (required.some((key) => body[key] == null)) return 'Missing required report fields.';
  if (!['Diesel', 'Gasohol 91', 'Gasohol 95', 'E20', 'E85'].includes(body.fuelType)) return 'Unsupported fuel type.';
  if (!['available', 'low', 'out'].includes(body.status)) return 'Unsupported status.';
  return null;
}

function validateOwnerUpdate(body) {
  if (!body.stationId || !Array.isArray(body.updates) || body.updates.length === 0) {
    return 'stationId and updates are required.';
  }
  return null;
}

const server = http.createServer(async (req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);
  const { pathname } = requestUrl;

  if (req.method === 'GET' && pathname === '/api/stations') {
    const query = getQuery(req.url);
    return json(res, 200, {
      stations: listStations({
        fuelType: query.fuelType,
        sort: query.sort,
        lat: query.lat ? Number(query.lat) : undefined,
        lng: query.lng ? Number(query.lng) : undefined,
        q: query.q
      }),
      meta: {
        province: 'Phrae',
        lowBandwidthMode: true,
        realtimeTransport: 'polling-ready',
        nextScaleStep: 'swap in PostgreSQL + SSE/WebSocket'
      }
    });
  }

  if (req.method === 'GET' && pathname.startsWith('/api/stations/')) {
    const id = pathname.split('/').pop();
    const station = getStation(id);
    if (!station) return json(res, 404, { error: 'Station not found.' });
    return json(res, 200, { station, reports: listReports(id).slice(0, 12) });
  }

  if (req.method === 'POST' && pathname === '/api/reports') {
    try {
      const body = await parseBody(req);
      const error = validateReport(body);
      if (error) return json(res, 400, { error });
      return json(res, 201, {
        message: 'Report accepted. Strong confidence requires >= 3 matching signals.',
        ...createReport(body)
      });
    } catch (error) {
      return json(res, 400, { error: `Invalid report payload: ${error.message}` });
    }
  }

  if (req.method === 'POST' && pathname === '/api/owner/update') {
    try {
      const body = await parseBody(req);
      const error = validateOwnerUpdate(body);
      if (error) return json(res, 400, { error });
      const station = ownerUpdate(body);
      if (!station) return json(res, 404, { error: 'Station not found.' });
      return json(res, 200, {
        message: 'Owner update applied with priority weighting.',
        priorityWeight: 4,
        station
      });
    } catch (error) {
      return json(res, 400, { error: `Invalid owner payload: ${error.message}` });
    }
  }

  if (req.method === 'POST' && pathname === '/api/notifications/subscribe') {
    try {
      const body = await parseBody(req);
      if (!body.userId || !body.stationId || !body.fuelType) {
        return json(res, 400, { error: 'userId, stationId, and fuelType are required.' });
      }
      return json(res, 201, {
        message: 'Subscription saved. In production this would trigger push / LINE notifications.',
        subscription: createSubscription(body)
      });
    } catch (error) {
      return json(res, 400, { error: `Invalid subscription payload: ${error.message}` });
    }
  }

  if (req.method === 'GET' && pathname === '/stations') {
    return serveStatic(req, res, '/station.html') || json(res, 404, { error: 'Not found' });
  }

  if (req.method === 'GET' && pathname === '/dashboard') {
    return serveStatic(req, res, '/dashboard.html') || json(res, 404, { error: 'Not found' });
  }

  if (serveStatic(req, res, pathname)) return;
  json(res, 404, { error: 'Not found.' });
});

server.listen(port, () => {
  console.log(`Phrae Fuel Finder running at http://localhost:${port}`);
});
