import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data', 'visitors.json');

// Helper to safely read visitor database
function readVisitorsData(): { totalVisitors: number; visitors: string[]; lastUpdated: string } {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Error reading visitors.json:', err);
  }
  return {
    totalVisitors: 1428,
    visitors: [],
    lastUpdated: new Date().toISOString(),
  };
}

// Helper to safely write visitor database
function writeVisitorsData(data: { totalVisitors: number; visitors: string[]; lastUpdated: string }) {
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing visitors.json:', err);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // --- API Endpoints ---
  // GET /api/visitors - Retrieve current total visitors
  app.get('/api/visitors', (_req, res) => {
    const data = readVisitorsData();
    res.json({
      success: true,
      totalVisitors: data.totalVisitors,
      lastUpdated: data.lastUpdated,
    });
  });

  // Cached GitHub contributions storage (per lowercase username)
  const contributionsCache = new Map<string, { data: any; timestamp: number }>();
  const contributionsCooldown = new Map<string, number>();
  const CONTRIBUTIONS_CACHE_DURATION = 30 * 60 * 1000; // 30 minutes
  const GITHUB_USERNAME_REGEX = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;

  // GET /api/github-contributions - Retrieve GitHub contribution calendar for user
  app.get('/api/github-contributions', async (req, res) => {
    const rawUsername = typeof req.query.username === 'string' ? req.query.username.trim() : 'YogananthJ';
    if (!GITHUB_USERNAME_REGEX.test(rawUsername)) {
      return res.status(400).json({ success: false, message: 'Invalid GitHub username' });
    }
    const cacheKey = rawUsername.toLowerCase();
    const force = req.query.force === 'true';
    const now = Date.now();
    const cachedEntry = contributionsCache.get(cacheKey) || null;

    if (!force && cachedEntry && now - cachedEntry.timestamp < CONTRIBUTIONS_CACHE_DURATION) {
      return res.json(cachedEntry.data);
    }

    const cooldownUntil = contributionsCooldown.get(cacheKey) || 0;
    if (cooldownUntil > now) {
      const retryAfterSec = Math.max(1, Math.ceil((cooldownUntil - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      if (cachedEntry) {
        return res.json({ ...cachedEntry.data, stale: true, retryAfterSec });
      }
      return res.status(429).json({ success: false, message: 'Upstream contribution provider cooldown active', retryAfterSec });
    }

    try {
      const upstreamRes = await fetch(
        `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(rawUsername)}?y=last`,
        {
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(10000),
        }
      );

      if (upstreamRes.status === 429 || upstreamRes.status === 403) {
        const retryAfterHeader = upstreamRes.headers.get('retry-after');
        let waitMs = 60_000;
        if (retryAfterHeader && /^\d+$/.test(retryAfterHeader.trim())) {
          waitMs = Math.max(1000, Number(retryAfterHeader.trim()) * 1000);
        }
        contributionsCooldown.set(cacheKey, Date.now() + waitMs);
        res.setHeader('Retry-After', String(Math.ceil(waitMs / 1000)));
        if (cachedEntry) {
          return res.json({ ...cachedEntry.data, stale: true, upstreamStatus: upstreamRes.status });
        }
        return res.status(upstreamRes.status).json({
          success: false,
          message: 'Upstream contribution provider limited requests',
        });
      }

      const contentType = upstreamRes.headers.get('content-type') || '';
      if (upstreamRes.ok && contentType.includes('application/json')) {
        const upstreamData = await upstreamRes.json();
        if (Array.isArray(upstreamData?.contributions) && upstreamData.contributions.length > 0) {
          const payload = {
            success: true,
            totalContributions: typeof upstreamData.total?.lastYear === 'number' ? upstreamData.total.lastYear : null,
            contributions: upstreamData.contributions,
            source: 'github-contributions-api',
            fetchedAt: new Date().toISOString(),
          };
          contributionsCache.set(cacheKey, { data: payload, timestamp: Date.now() });
          contributionsCooldown.delete(cacheKey);
          return res.json(payload);
        }
      }
    } catch (err) {
      console.error('Upstream contributions API fetch failed:', err);
    }

    if (cachedEntry) {
      return res.json({ ...cachedEntry.data, stale: true });
    }

    return res.status(502).json({ success: false, message: 'Unable to fetch GitHub contribution history' });
  });

  // POST /api/visitors - Record visit if unique visitor
  app.post('/api/visitors', (req, res) => {
    const { visitorId } = req.body;
    const data = readVisitorsData();

    if (!visitorId || typeof visitorId !== 'string') {
      return res.json({
        success: true,
        totalVisitors: data.totalVisitors,
        isNewVisitor: false,
      });
    }

    const isAlreadyRecorded = data.visitors.includes(visitorId);

    if (!isAlreadyRecorded) {
      data.visitors.push(visitorId);
      // Keep only last 10,000 unique IDs to prevent unbounded file growth
      if (data.visitors.length > 10000) {
        data.visitors = data.visitors.slice(-10000);
      }
      data.totalVisitors += 1;
      data.lastUpdated = new Date().toISOString();
      writeVisitorsData(data);

      return res.json({
        success: true,
        totalVisitors: data.totalVisitors,
        isNewVisitor: true,
      });
    }

    return res.json({
      success: true,
      totalVisitors: data.totalVisitors,
      isNewVisitor: false,
    });
  });

  // --- Vite / Frontend Serving ---
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    // Mount Vite Dev Server Middlewares
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // In production, serve dist folder
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
