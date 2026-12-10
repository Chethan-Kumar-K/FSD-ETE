import { EXTRA_TRACKS } from './extraTracks';

export const SEED_TRACKS = [
  // High Energy (80 - 96)
  { title: 'Blinding Lights', artist: 'The Weeknd', album: 'After Hours', durationSec: 200, energy: 92, playCount: 48, lastPlayedAt: new Date('2026-12-08') },
  { title: 'One More Time', artist: 'Daft Punk', album: 'Discovery', durationSec: 320, energy: 95, playCount: 34, lastPlayedAt: new Date('2026-11-30') },
  { title: 'HUMBLE.', artist: 'Kendrick Lamar', album: 'DAMN.', durationSec: 177, energy: 89, playCount: 27, lastPlayedAt: new Date('2026-12-02') },
  { title: 'Genesis', artist: 'Justice', album: 'Cross', durationSec: 234, energy: 96, playCount: 14, lastPlayedAt: new Date('2026-10-19') },
  { title: 'Levitating', artist: 'Dua Lipa', album: 'Future Nostalgia', durationSec: 203, energy: 84, playCount: 41, lastPlayedAt: new Date('2026-12-05') },

  // Mid Energy (48 - 78)
  { title: 'The Less I Know The Better', artist: 'Tame Impala', album: 'Currents', durationSec: 216, energy: 72, playCount: 52, lastPlayedAt: new Date('2026-12-09') },
  { title: 'Do I Wanna Know?', artist: 'Arctic Monkeys', album: 'AM', durationSec: 272, energy: 64, playCount: 31, lastPlayedAt: new Date('2026-11-15') },
  { title: 'Heat Waves', artist: 'Glass Animals', album: 'Dreamland', durationSec: 238, energy: 58, playCount: 19, lastPlayedAt: new Date('2026-09-22') },
  { title: 'Pink + White', artist: 'Frank Ocean', album: 'Blonde', durationSec: 184, energy: 48, playCount: 23, lastPlayedAt: new Date('2026-11-04') },
  { title: 'Midnight City', artist: 'M83', album: 'Hurry Up, We’re Dreaming', durationSec: 243, energy: 78, playCount: 11, lastPlayedAt: new Date('2026-08-14') },

  // Low Energy (18 - 36)
  { title: 'Holocene', artist: 'Bon Iver', album: 'Bon Iver', durationSec: 336, energy: 22, playCount: 9, lastPlayedAt: new Date('2026-10-01') },
  { title: "when the party's over", artist: 'Billie Eilish', album: 'WHEN WE ALL FALL ASLEEP', durationSec: 196, energy: 18, playCount: 16, lastPlayedAt: new Date('2026-11-20') },
  { title: 'Motion Sickness', artist: 'Phoebe Bridgers', album: 'Stranger in the Alps', durationSec: 229, energy: 36, playCount: 7, lastPlayedAt: new Date('2026-09-10') },
  { title: 'SLOW DANCING IN THE DARK', artist: 'Joji', album: 'BALLADS 1', durationSec: 209, energy: 31, playCount: 28, lastPlayedAt: new Date('2026-12-01') },
  { title: 'Apocalypse', artist: 'Cigarettes After Sex', album: 'Cigarettes After Sex', durationSec: 290, energy: 20, playCount: 12, lastPlayedAt: new Date('2026-10-27') },

  // Stale Tracks (>180 days unplayed & low playCount)
  { title: 'Veridis Quo', artist: 'Daft Punk', album: 'Discovery', durationSec: 345, energy: 54, playCount: 1, lastPlayedAt: new Date('2026-02-14') },
  { title: 'Nights', artist: 'Frank Ocean', album: 'Blonde', durationSec: 307, energy: 61, playCount: 2, lastPlayedAt: new Date('2026-01-19') },
  { title: 'Let It Happen', artist: 'Tame Impala', album: 'Currents', durationSec: 466, energy: 76, playCount: 0, lastPlayedAt: new Date('2025-11-28') },
  { title: 'Everything In Its Right Place', artist: 'Radiohead', album: 'Kid A', durationSec: 251, energy: 34, playCount: 1, lastPlayedAt: new Date('2026-03-08') },
  { title: 'Redbone', artist: 'Childish Gambino', album: 'Awaken, My Love!', durationSec: 326, energy: 45, playCount: 2, lastPlayedAt: new Date('2026-04-02') },

  // Intentional Duplicates (for Library Auditor)
  { title: 'Blinding Lights', artist: 'The Weeknd', album: 'After Hours (Deluxe)', durationSec: 200, energy: 92, playCount: 3, lastPlayedAt: new Date('2026-05-12') },
  { title: 'The Less I Know The Better', artist: 'Tame Impala', album: 'Currents', durationSec: 216, energy: 72, playCount: 1, lastPlayedAt: new Date('2026-03-21') },
  ...EXTRA_TRACKS
];
