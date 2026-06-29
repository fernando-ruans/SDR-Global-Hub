# SDR Global Hub

🌐 **Aggregator and modern dashboard for WebSDR stations worldwide.**

SDR Global Hub transforms the classic [websdr.org](http://www.websdr.org/) directory into a modern, dark-themed interactive dashboard with real-time filtering, global map visualization, and embedded SDR players.

![screenshot](https://img.shields.io/badge/status-active-success)
![built-with](https://img.shields.io/badge/built%20with-React%20%2B%20TypeScript%20%2B%20Node-blue)

---

## Features

### 🗺️ Interactive Global Map
- Leaflet map with dark CartoDB tiles
- Pins for every active WebSDR station
- Click to preview server details and tune in

### 🎛️ Advanced Filter System
- **Band filters**: HF, 80m, 40m, 20m, 11m, VHF, 2m, 6m, UHF, 70cm
- **Location**: Continent selection + country search
- **Status**: Sort by users online, filter by minimum users
- Real-time filtering with server count feedback

### 📻 Embedded SDR Player
- Split-screen layout: sidebar + SDR iframe
- Tune directly inside the app — no new tabs
- Fallback URL for HTTP/HTTPS mixed-content handling

### ⭐ Favorites & History
- Save stations to favorites (persisted in LocalStorage)
- Automatic history of last 20 tuned stations

---

## Tech Stack

| Frontend | Backend |
|----------|---------|
| React 19 + TypeScript | Node.js + Express |
| Vite 8 | Native `fetch` (no Cheerio needed) |
| Tailwind CSS 3 | Auto-scrapes websdr.org JSON API |
| Leaflet + React-Leaflet | |
| Lucide React icons | |

### Why no Cheerio?

The websdr.org homepage is a frameset that loads its data from `websdr.ewi.utwente.nl`, which exposes a **real JSON API** (`/~~websdrlistk`). The backend scrapes this structured data directly — no fragile HTML parsing.

---

## Getting Started

### Prerequisites
- Node.js 18+

### Development

```bash
# Clone and install
cd sdr-global-hub
npm install
cd server && npm install && cd ..

# Run both frontend + backend
npm run dev
```

This starts:
- **Backend API** on `http://localhost:3001` (Express, fetches websdr.org data)
- **Frontend** on `http://localhost:5173` (Vite, proxies `/api` to backend)

### Production

```bash
npm run build
npm start
```

The Express server on port **3001** serves both the API and the built frontend assets.

---

## API Endpoints

| Route | Description |
|-------|-------------|
| `GET /api/servers` | List all active WebSDR stations (cached for 2 min) |
| `GET /api/servers/:id` | Get a single station by ID |
| `GET /api/refresh` | Force-refresh the cache |

### Response format

```json
{
  "success": true,
  "count": 130,
  "timestamp": 1719676115000,
  "data": [
    {
      "id": "sdr-websdr-at-the-university...",
      "name": "WebSDR at the University of Twente, Enschede, NL",
      "url": "http://websdr.ewi.utwente.nl:8901/",
      "lat": 52.2292,
      "lng": 6.875,
      "country": "NL",
      "continent": "EU",
      "users": 454,
      "frequencies": [
        { "start": 0, "end": 29.1596, "unit": "MHz", "band": "HF", "bandName": "10m" }
      ],
      "antenna": "Mini-Whip",
      "status": "online"
    }
  ]
}
```

---

## Project Structure

```
sdr-global-hub/
├── server/              # Backend (Express API)
│   ├── index.js         # Express server, caching, static serving
│   ├── scraper.js       # Fetches and parses websdr.org JSON
│   └── package.json
├── src/                 # Frontend (React + TypeScript)
│   ├── components/
│   │   ├── FilterPanel.tsx    # Band, continent, country filters
│   │   ├── WorldMap.tsx       # Leaflet dark map with markers
│   │   ├── SDRViewer.tsx      # Embedded SDR iframe player
│   │   ├── ServerList.tsx     # Server card list
│   │   └── Sidebar.tsx        # Tabbed sidebar layout
│   ├── hooks/
│   │   ├── useSDRServers.ts   # API fetching + filter logic
│   │   └── useFavorites.ts    # LocalStorage favorites/history
│   ├── lib/
│   │   ├── scraper.ts         # API client
│   │   ├── frequency.ts       # Band categorization
│   │   └── continents.ts      # Continent definitions
│   └── types/index.ts         # TypeScript interfaces
├── vite.config.ts       # Vite + proxy config
└── tailwind.config.js   # Dark theme, neon colors
```

---

## Deployment

### Deploy to Railway / Render / Fly.io

1. Set `PORT` environment variable (defaults to `3001`)
2. Build command: `npm run build`
3. Start command: `npm start`

The integrated Express server handles both API and static files — no extra web server needed.

### Important notes for HTTPS deployments

WebSDR stations use **HTTP** URLs. When embedding them via iframe on an HTTPS site, some browsers block mixed content. The app handles this gracefully:

- Tries direct HTTP iframe embed
- Shows an info banner explaining the limitation
- Provides an "Open in new tab" fallback button

---

## License

MIT
