export type ShuffleMode = 'TRUE_RANDOM' | 'REDISCOVER' | 'ENERGY_ARC';

export interface ITrack {
  _id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  energy: number;
  playCount: number;
  lastPlayedAt: string;
  isArchived: boolean;
  artworkUrl?: string;
}

export interface IAuditedTrack extends ITrack {
  isStale: boolean;
  isDuplicate: boolean;
}

export interface ISavedQueue {
  _id: string;
  name: string;
  mode: ShuffleMode;
  trackIds: ITrack[];
  createdAt: string;
}

export interface IExternalTrack {
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  artworkUrl: string;
}
