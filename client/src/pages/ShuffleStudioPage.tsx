import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useOutletContext } from 'react-router';
import { Shuffle, Compass, Activity, RefreshCw, BookmarkPlus, Music } from 'lucide-react';
import { queueApi, trackApi } from '../services/api';
import { ITrack, ShuffleMode } from '../types/music';
import { formatDuration, formatRelativeDate } from '../utils/formatters';
import { OutletContextType } from '../components/RootLayout';

const MODES: { id: ShuffleMode; title: string; subtitle: string; icon: React.ReactNode }[] = [
  {
    id: 'TRUE_RANDOM',
    title: 'True Random',
    subtitle: 'Unbiased Fisher-Yates permutation with zero algorithmic favoritism.',
    icon: <Shuffle className="w-5 h-5 text-emerald-400" />,
  },
  {
    id: 'REDISCOVER',
    title: 'Rediscover Gems',
    subtitle: 'Prioritizes lowest play counts and tracks untouched for months.',
    icon: <Compass className="w-5 h-5 text-amber-400" />,
  },
  {
    id: 'ENERGY_ARC',
    title: 'Energy Arc',
    subtitle: 'Builds a smooth warm-up -> peak intensity -> cooldown session.',
    icon: <Activity className="w-5 h-5 text-sky-400" />,
  },
];

export const ShuffleStudioPage: React.FC = () => {
  const { tracks: libraryTracks, notify } = useOutletContext<OutletContextType>();
  const navigate = useNavigate();

  const [mode, setMode] = useState<ShuffleMode>('REDISCOVER');
  const [queue, setQueue] = useState<ITrack[]>([]);
  const [shuffling, setShuffling] = useState(false);
  const [queueName, setQueueName] = useState('');
  const [saving, setSaving] = useState(false);

  const runShuffle = useCallback(
    async (selectedMode: ShuffleMode) => {
      setShuffling(true);
      try {
        const res = await trackApi.generateShuffle(selectedMode);
        setQueue(res.tracks);
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Shuffle failed');
      } finally {
        setShuffling(false);
      }
    },
    [notify]
  );

  useEffect(() => {
    runShuffle(mode);
  }, [mode, libraryTracks.length, runShuffle]);

  const handleSaveQueue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!queueName.trim() || queue.length === 0) return;
    setSaving(true);
    try {
      await queueApi.save({
        name: queueName.trim(),
        mode,
        trackIds: queue.map((t) => t._id),
      });
      notify(`Saved queue "${queueName.trim()}"`);
      setQueueName('');
      navigate('/queues');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save queue');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            Enhancement 01
          </span>
          <h2 className="text-2xl font-bold text-white mt-0.5">Transparent Shuffle Engine</h2>
          <p className="text-sm text-zinc-400 mt-1">
            Inspect and control how your playback queue is ordered instead of relying on a black-box toggle.
          </p>
        </div>

        <button
          onClick={() => runShuffle(mode)}
          disabled={shuffling}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-sm font-semibold text-white transition self-start"
        >
          <RefreshCw className={`w-4 h-4 text-emerald-400 ${shuffling ? 'animate-spin' : ''}`} />
          <span>Re-Generate Order</span>
        </button>
      </div>

      {/* Mode Selection Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {MODES.map((m) => {
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={`text-left p-5 rounded-2xl border transition ${
                active
                  ? 'bg-zinc-900 border-emerald-500 shadow-lg shadow-emerald-500/10'
                  : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800">{m.icon}</div>
                {active && (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-400">
                    Active
                  </span>
                )}
              </div>
              <h3 className="font-bold text-white text-base">{m.title}</h3>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{m.subtitle}</p>
            </button>
          );
        })}
      </div>

      {/* Save Queue Bar */}
      <form
        onSubmit={handleSaveQueue}
        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800"
      >
        <input
          type="text"
          value={queueName}
          onChange={(e) => setQueueName(e.target.value)}
          placeholder="Name this session (e.g., Late Night Rediscover Mix)..."
          className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
        />
        <button
          type="submit"
          disabled={saving || !queueName.trim()}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm transition disabled:opacity-40"
        >
          <BookmarkPlus className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Queue to MongoDB'}</span>
        </button>
      </form>

      {/* Transparent Queue Preview */}
      <div className="rounded-2xl bg-zinc-900/50 border border-zinc-800 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zinc-800 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
            Generated Queue Preview ({queue.length} active tracks)
          </span>
          <span className="text-xs text-zinc-500">Showing ranking metrics for transparency</span>
        </div>

        <div className="divide-y divide-zinc-800/70">
          {queue.map((track, idx) => (
            <div
              key={`${track._id}-${idx}`}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 hover:bg-zinc-900/90 transition"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-6 text-xs font-mono text-zinc-500 text-right">{idx + 1}</span>
                {track.artworkUrl ? (
                  <img
                    src={track.artworkUrl}
                    alt={track.title}
                    className="w-10 h-10 rounded-lg object-cover shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0">
                    <Music className="w-4 h-4 text-zinc-400" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{track.title}</p>
                  <p className="text-xs text-zinc-400 truncate">
                    {track.artist} • <span className="text-zinc-500">{track.album}</span>
                  </p>
                </div>
              </div>

              {/* Transparency Badges */}
              <div className="flex items-center gap-4 pl-9 sm:pl-0 shrink-0">
                <div className="w-28">
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-zinc-400">Energy</span>
                    <span className="font-semibold text-sky-400">{track.energy}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full bg-sky-400 rounded-full"
                      style={{ width: `${track.energy}%` }}
                    />
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 font-medium">
                  {track.playCount} plays
                </span>

                <span className="text-xs text-zinc-400 w-16 text-right">
                  {formatRelativeDate(track.lastPlayedAt)}
                </span>

                <span className="text-xs font-mono text-zinc-500 w-10 text-right">
                  {formatDuration(track.durationSec)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
