import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { Track } from './models/Track';
import { SEED_TRACKS } from './data/seedTracks';

dotenv.config();

async function seed() {
  await mongoose.connect(process.env.MONGO_URI!);
  await Track.deleteMany({});
  const inserted = await Track.insertMany(SEED_TRACKS);
  console.log(`Seeded ${inserted.length} tracks.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
