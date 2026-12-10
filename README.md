# Spotify Queue & Library Studio (MERN + TypeScript + Tailwind CSS)

A full-stack enhancement for Spotify's Library and Queue workflows. It is **not** a streaming-player clone: it adds two targeted utilities that Spotify does not offer today, backed by MongoDB.

**Live demo**
- Frontend (Vercel): `https://fsd-ete.vercel.app/shuffle`
- Backend API (Render): `https://spotify-studio-api.onrender.com/api` (health check: `/api/health`)

> The backend runs on Render's free tier and sleeps when idle. The first request after a quiet period can take up to ~50 seconds.

---

## Features

### 1. Transparent Shuffle Engine
Replaces the opaque shuffle toggle with an inspectable queue generator. Every track in the preview shows the metrics that decided its position (energy, play count, last played).

| Mode | How the order is built |
|---|---|
| **True Random** | Unbiased Fisher-Yates shuffle with no algorithmic favouritism |
| **Rediscover Gems** | Lowest `playCount` first, ties broken by oldest `lastPlayedAt` |
| **Energy Arc** | Sorted by energy, then arranged as warm-up -> peak -> cooldown |

Generated queues can be named and **saved to MongoDB**, then viewed or deleted on the Saved Queues page.

### 2. Bulk Library Auditor & Cleanup
Scans the saved library and flags:
- **Stale tracks**: not played for more than 180 days
- **Duplicate entries**: same title + artist (case-insensitive)

A filterable, searchable table with multi-select and a floating action bar enables one-click **Bulk Archive / Unarchive** (`updateMany`) and **Bulk Delete** (`deleteMany`).

### 3. Live Track Importer & Demo Reset
- Search real songs through a **server-side proxy to the iTunes Search API** (no OAuth needed) and import them into the library with an assigned energy value.
- **Reset Demo Library** restores the seeded dataset at any time.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite 6, Tailwind CSS v4, React Router v7, Axios, Lucide React |
| Backend | Node.js, Express 4, TypeScript, Mongoose 8, CORS, Dotenv |
| Database | MongoDB Atlas (`spotify_studio`), auto-seeded with 22 tracks when empty |
| External API | iTunes Search API (via backend proxy) |
| Hosting | Vercel (client), Render (server), MongoDB Atlas (database) |

---

## REST API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/tracks` | Library with computed `isStale` / `isDuplicate` flags |
| POST | `/api/tracks` | Add a track |
| POST | `/api/tracks/shuffle` | Generate a queue (`mode`: `TRUE_RANDOM`, `REDISCOVER`, `ENERGY_ARC`) |
| PATCH | `/api/tracks/bulk-archive` | Bulk archive / unarchive (`ids`, `isArchived`) |
| DELETE | `/api/tracks/bulk` | Bulk delete (`ids`) |
| GET | `/api/tracks/search-external?q=` | iTunes search proxy |
| POST | `/api/tracks/reset` | Restore the demo library |
| GET / POST | `/api/queues` | List / save queues |
| DELETE | `/api/queues/:id` | Delete a saved queue |

---

## Project Structure

```
FSD-ETE/
├── client/            React + Vite frontend
│   └── src/
│       ├── pages/         ShuffleStudio, LibraryAuditor, SavedQueues
│       ├── components/    RootLayout, ImportTrackModal
│       ├── services/      Axios API client
│       └── types/         Shared TypeScript types
└── server/            Express + Mongoose backend
    └── src/
        ├── models/        Track, SavedQueue
        ├── routes/        trackRoutes, queueRoutes
        └── data/          seedTracks (22 demo tracks)
```

---

## Run Locally

### Backend (`server/`)
```bash
cd server
npm install
cp .env.example .env
# Edit .env and set MONGO_URI to your MongoDB Atlas connection string
npm run dev
```
`server/.env`:
```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/spotify_studio?retryWrites=true&w=majority
```
The server auto-seeds 22 tracks on first start if the collection is empty. You can also run `npm run seed` manually.

### Frontend (`client/`)
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173`. By default the client calls `http://localhost:5000/api`. To point it elsewhere, set `VITE_API_URL` in `client/.env`.

---

## Deployment

1. **MongoDB Atlas**: create a free M0 cluster, add a database user, allow network access (`0.0.0.0/0`), and copy the connection string (include `/spotify_studio` before the `?`). URL-encode special characters in the password.
2. **Render (backend)**: New Web Service, Language **Node**, Root Directory `server`, Build `npm install && npm run build`, Start `npm start`, Health Check Path `/api/health`. Add the environment variable `MONGO_URI`. Do not set `PORT`; Render provides it.
3. **Vercel (frontend)**: New Project, Root Directory `client`, Framework Vite. Add `VITE_API_URL=https://<your-render-service>.onrender.com/api` (it must end in `/api`), then deploy. `client/vercel.json` rewrites all routes to `index.html` so deep links work.

Vite reads `VITE_API_URL` at build time, so redeploy the client after changing it.

---

## Demo Data

The seed combines two sources:
- **22 hand-curated tracks** (`seedTracks.ts`) designed to exercise every feature: a spread of energy scores for the Energy Arc, five stale tracks, and two intentional duplicate pairs for the Library Auditor.
- **~40 real tracks with album artwork** (`extraTracks.ts`), generated from the iTunes Search API by `server/scripts/fetchTracks.mjs`. Plays and last-played dates are randomised so roughly 30% of them show up as stale.

To regenerate the extra tracks, run `node scripts/fetchTracks.mjs` from `server/`. The data is committed, so the app never depends on iTunes being available at reset time.