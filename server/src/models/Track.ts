import mongoose, { Schema, Document } from 'mongoose';

export interface ITrack extends Document {
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  energy: number;
  playCount: number;
  lastPlayedAt: Date;
  isArchived: boolean;
  artworkUrl?: string;
}

const TrackSchema = new Schema<ITrack>(
  {
    title: { type: String, required: true, trim: true },
    artist: { type: String, required: true, trim: true },
    album: { type: String, default: 'Single' },
    durationSec: { type: Number, required: true },
    energy: { type: Number, required: true, min: 1, max: 100 },
    playCount: { type: Number, default: 0 },
    lastPlayedAt: { type: Date, default: Date.now },
    isArchived: { type: Boolean, default: false },
    artworkUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Track = mongoose.model<ITrack>('Track', TrackSchema);
