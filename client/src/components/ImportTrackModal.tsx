import React, { useState } from 'react';
import { Search, Plus, X, Loader2, Music } from 'lucide-react';
import { trackApi } from '../services/api';
import { IExternalTrack } from '../types/music';
import { formatDuration } from '../utils/formatters';

interface ImportTrackModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImported: (title: string) => void;
}

export const ImportTrackModal: React.FC<ImportTrackModalProps> = ({
  isOpen,
  onClose,
  onImported,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<IExternalTrack[]>([]);
  const [energy, setEnergy] = useState(75);
  const [searching, setSearching] = useState(false);
  const [addingIdx, setAddingIdx] = useState<number | null>(null);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setError('');
    try {
      const tracks = await trackApi.searchExternal(query);
      setResults(tracks);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setSearching(false);
    }
  };

  const handleAdd = async (track: IExternalTrack, idx: number) => {
    setAddingIdx(idx);
    try {
      await trackApi.create({ ...track, energy });
      onImported(track.title);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import track');
    } finally {
      setAddingIdx(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
          <div>
            <h2 className="text-lg font-bold text-white">Import Track to Library</h2>
            <p className="text-xs text-zinc-400">Live metadata powered by iTunes Search API</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search artist or track (e.g., Daft Punk, Coldplay)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition disabled:opacity-50"
            >
              {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
            </button>
          </form>

          <div className="flex items-center justify-between bg-zinc-950/70 px-4 py-2.5 rounded-xl border border-zinc-800/80">
            <label className="text-xs font-medium text-zinc-300">
              Assigned Track Energy (for Energy Arc): <span className="text-emerald-400 font-bold">{energy}%</span>
            </label>
            <input
              type="range"
              min={10}
              max={100}
              value={energy}
              onChange={(e) => setEnergy(Number(e.target.value))}
              className="w-40 accent-emerald-500"
            />
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
            {results.length === 0 && !searching && (
              <p className="text-center text-sm text-zinc-500 py-8">
                Search above to fetch real tracks and add them straight to MongoDB.
              </p>
            )}
            {results.map((item, idx) => (
              <div
                key={`${item.title}-${idx}`}
                className="flex items-center justify-between p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/80 hover:border-zinc-700"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {item.artworkUrl ? (
                    <img src={item.artworkUrl} alt={item.title} className="w-10 h-10 rounded-lg object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center">
                      <Music className="w-4 h-4 text-zinc-400" />
                    </div>
                  )}
                  <div className="truncate">
                    <p className="text-sm font-medium text-white truncate">{item.title}</p>
                    <p className="text-xs text-zinc-400 truncate">
                      {item.artist} • {formatDuration(item.durationSec)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleAdd(item, idx)}
                  disabled={addingIdx === idx}
                  className="ml-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500 hover:text-zinc-950 text-xs font-semibold transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {addingIdx === idx ? 'Adding...' : 'Add'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
