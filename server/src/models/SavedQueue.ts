import mongoose, { Schema, Document, Types } from 'mongoose';

export type ShuffleMode = 'TRUE_RANDOM' | 'REDISCOVER' | 'ENERGY_ARC';

export interface ISavedQueue extends Document {
  name: string;
  mode: ShuffleMode;
  trackIds: Types.ObjectId[];
  createdAt: Date;
}

const SavedQueueSchema = new Schema<ISavedQueue>(
  {
    name: { type: String, required: true, trim: true },
    mode: {
      type: String,
      enum: ['TRUE_RANDOM', 'REDISCOVER', 'ENERGY_ARC'],
      required: true,
    },
    trackIds: [{ type: Schema.Types.ObjectId, ref: 'Track' }],
  },
  { timestamps: true }
);

export const SavedQueue = mongoose.model<ISavedQueue>('SavedQueue', SavedQueueSchema);
