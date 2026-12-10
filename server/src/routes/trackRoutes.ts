import { Router, Request, Response } from 'express';
import { Track } from '../models/Track';
import { SEED_TRACKS } from '../data/seedTracks';
import { ShuffleMode } from '../models/SavedQueue';

const router = Router();
const SIX_MONTHS_MS = 180 * 24 * 60 * 60 * 1000;

// GET /api/tracks - Library + computed Stale & Duplicate audit flags
router.get('/', async (_req: Request, res: Response) => {
  try {
    const tracks = await Track.find().sort({ createdAt: -1 }).lean();
    const counts = new Map<string, number>();

    for (const t of tracks) {
      const key = `${t.title.toLowerCase().trim()}|${t.artist.toLowerCase().trim()}`;
      counts.set(key, (counts.get(key) || 0) + 1);
    }

    const now = Date.now();
    const audited = tracks.map((t) => {
      const key = `${t.title.toLowerCase().trim()}|${t.artist.toLowerCase().trim()}`;
      const isDuplicate = (counts.get(key) || 0) > 1;
      const isStale = now - new Date(t.lastPlayedAt).getTime() > SIX_MONTHS_MS;
      return { ...t, isDuplicate, isStale };
    });

    res.json(audited);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load tracks' });
  }
});

// POST /api/tracks/shuffle - Transparent Shuffle Engine
router.post('/shuffle', async (req: Request, res: Response) => {
  try {
    const mode = (req.body.mode as ShuffleMode) || 'TRUE_RANDOM';
    const tracks = await Track.find({ isArchived: false }).lean();

    let ordered = [...tracks];

    if (mode === 'TRUE_RANDOM') {
      // Unbiased Fisher-Yates shuffle
      for (let i = ordered.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
      }
    } else if (mode === 'REDISCOVER') {
      // Lowest playCount first, tie-break by oldest lastPlayedAt
      ordered.sort((a, b) => {
        if (a.playCount !== b.playCount) return a.playCount - b.playCount;
        return new Date(a.lastPlayedAt).getTime() - new Date(b.lastPlayedAt).getTime();
      });
    } else if (mode === 'ENERGY_ARC') {
      // Warm-up -> Peak Energy -> Cooldown bell curve
      const byEnergy = [...tracks].sort((a, b) => a.energy - b.energy);
      const left: typeof tracks = [];
      const right: typeof tracks = [];
      byEnergy.forEach((track, idx) => {
        if (idx % 2 === 0) left.push(track);
        else right.push(track);
      });
      ordered = [...left, ...right.reverse()];
    }

    res.json({ mode, tracks: ordered });
  } catch (err) {
    res.status(500).json({ message: 'Failed to generate shuffle queue' });
  }
});

// PATCH /api/tracks/bulk-archive
router.patch('/bulk-archive', async (req: Request, res: Response) => {
  try {
    const { ids, isArchived = true } = req.body as { ids: string[]; isArchived?: boolean };
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: 'Track IDs array is required' });
    }
    const result = await Track.updateMany({ _id: { $in: ids } }, { $set: { isArchived } });
    res.json({ modifiedCount: result.modifiedCount });
  } catch (err) {
    res.status(500).json({ message: 'Bulk archive failed' });
  }
});

// DELETE /api/tracks/bulk
router.delete('/bulk', async (req: Request, res: Response) => {
  try {
    const { ids } = req.body as { ids: string[] };
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: 'Track IDs array is required' });
    }
    const result = await Track.deleteMany({ _id: { $in: ids } });
    res.json({ deletedCount: result.deletedCount });
  } catch (err) {
    res.status(500).json({ message: 'Bulk delete failed' });
  }
});

// GET /api/tracks/search-external?q=daft+punk (iTunes Search API proxy)
router.get('/search-external', async (req: Request, res: Response) => {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) return res.status(400).json({ message: 'Query is required' });

    const response = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&entity=song&limit=6`
    );
    const data = (await response.json()) as { results?: any[] };

    const formatted = (data.results || []).map((item) => ({
      title: item.trackName,
      artist: item.artistName,
      album: item.collectionName || 'Single',
      durationSec: Math.round((item.trackTimeMillis || 180000) / 1000),
      artworkUrl: item.artworkUrl100 || '',
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ message: 'External track search failed' });
  }
});

// POST /api/tracks - Add a track to MongoDB
router.post('/', async (req: Request, res: Response) => {
  try {
    const { title, artist, album, durationSec, energy, artworkUrl } = req.body;
    const track = await Track.create({
      title,
      artist,
      album: album || 'Single',
      durationSec: durationSec || 200,
      energy: energy ?? Math.floor(Math.random() * 65) + 30,
      playCount: 0,
      lastPlayedAt: new Date(),
      artworkUrl: artworkUrl || '',
    });
    res.status(201).json(track);
  } catch (err) {
    res.status(400).json({ message: 'Invalid track payload' });
  }
});

// POST /api/tracks/reset - Restore demo seed library
router.post('/reset', async (_req: Request, res: Response) => {
  try {
    await Track.deleteMany({});
    const tracks = await Track.insertMany(SEED_TRACKS);
    res.json({ message: 'Demo library restored', count: tracks.length });
  } catch (err) {
    res.status(500).json({ message: 'Failed to reset library' });
  }
});

export default router;
