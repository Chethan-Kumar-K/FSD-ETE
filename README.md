# Spotify Queue & Library Studio (MERN + TypeScript + Tailwind CSS)

A targeted full-stack enhancement module for Spotify featuring:
1. **Transparent Shuffle Engine**: Inspectable queue ordering with **True Random (Fisher-Yates)**, **Rediscover Mode** (lowest play count & oldest last-played), and **Energy Arc** (warm-up -> peak -> cooldown curve).
2. **Bulk Library Auditor & Cleanup**: Automatic detection of **Stale Tracks (>180 days unplayed)** and **Duplicate Entries**, paired with multi-select **Bulk Archive** and **Bulk Delete** MongoDB operations.
3. **Live Track Importer & Demo Reset**: Search real songs via the iTunes Search API proxy and add them to MongoDB, or restore the seeded dataset anytime.

---

## 1. Quick Local Run (CachyOS / Linux / macOS / Windows)

### Backend (`server/`)
```bash
cd server
npm install
# Edit .env and paste your MongoDB Atlas connection string into MONGO_URI
npm run dev
```
*(Note: The server automatically seeds 22 realistic tracks on first startup if the database is empty! You can also run `npm run seed` manually.)*

### Frontend (`client/`)
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 2. Deployment Guide (MongoDB Atlas + Render + Vercel)

1. **MongoDB Atlas**:
   - Create an M0 Free Cluster -> Database Access (create user/password) -> Network Access (`0.0.0.0/0`).
   - Copy connection string (`mongodb+srv://user:pass@cluster.mongodb.net/spotify_studio?retryWrites=true&w=majority`).

2. **Deploy Backend on Render**:
   - Push this repo to GitHub.
   - New **Web Service** -> Select repo -> Set **Root Directory** to `server`.
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
   - Environment Variables:
     - `MONGO_URI` = your Atlas connection string
     - `PORT` = `5000`

3. **Deploy Frontend on Vercel**:
   - New Project -> Select repo -> Set **Root Directory** to `client`.
   - Framework Preset: `Vite`
   - Environment Variable:
     - `VITE_API_URL` = `https://<your-render-service>.onrender.com/api`
   - Deploy!
