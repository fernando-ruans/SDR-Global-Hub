import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { fetchAndParseServers } from './scraper.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

let cachedServers = [];
let cacheTimestamp = 0;
const CACHE_TTL = 120_000; // 2 minutes

async function getServers() {
  const now = Date.now();
  if (cachedServers.length > 0 && now - cacheTimestamp < CACHE_TTL) {
    return cachedServers;
  }
  try {
    cachedServers = await fetchAndParseServers();
    cacheTimestamp = now;
  } catch (err) {
    console.error('Fetch error:', err.message);
    if (cachedServers.length === 0) throw err;
  }
  return cachedServers;
}

app.get('/api/servers', async (_req, res) => {
  try {
    const servers = await getServers();
    res.json({
      success: true,
      count: servers.length,
      timestamp: cacheTimestamp,
      data: servers,
    });
  } catch (err) {
    res.status(502).json({
      success: false,
      error: 'Failed to fetch SDR server list',
      message: err.message,
    });
  }
});

app.get('/api/servers/:id', async (req, res) => {
  try {
    const servers = await getServers();
    const server = servers.find(s => s.id === req.params.id);
    if (!server) {
      return res.status(404).json({ success: false, error: 'Server not found' });
    }
    res.json({ success: true, data: server });
  } catch (err) {
    res.status(502).json({ success: false, error: err.message });
  }
});

app.get('/api/refresh', async (_req, res) => {
  try {
    cacheTimestamp = 0;
    const servers = await getServers();
    res.json({ success: true, count: servers.length, data: servers });
  } catch (err) {
    res.status(502).json({ success: false, error: err.message });
  }
});

// In production, serve the built frontend
const distPath = path.join(__dirname, '..', 'dist');
app.use(express.static(distPath));
app.get('*', (_req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`SDR Global Hub API running on http://localhost:${PORT}`);
  console.log(`Fetching data from websdr.ewi.utwente.nl`);
});
