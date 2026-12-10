import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import trackRoutes from './routes/trackRoutes';
import queueRoutes from './routes/queueRoutes';
import { Track } from './models/Track';
import { SEED_TRACKS } from './data/seedTracks';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/tracks', trackRoutes);
app.use('/api/queues', queueRoutes);

mongoose
  .connect(process.env.MONGO_URI!)
  .then(async () => {
    console.log('Connected to MongoDB Atlas');
    const existingCount = await Track.countDocuments();
    if (existingCount === 0) {
      await Track.insertMany(SEED_TRACKS);
      console.log('Auto-seeded initial 22 demo tracks into MongoDB.');
    }
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
