import React, { useState, useMemo, useCallback } from 'react';
import { useOutletContext, useSearchParams } from 'react-router';
import { Search, Archive, Trash2, CheckSquare, Music, AlertTriangle, Copy } from 'lucide-react';
import { trackApi } from '../services/api';
import { formatDuration, formatRelativeDate } from '../utils/formatters';
import { OutletContextType } from '../components/RootLayout';

type AuditFilter = 'all' | 'stale' | 'duplicate' | 'archived';

export const LibraryAuditorPage: React.FC = () => {
  const { tracks, loading, refreshTracks, notify } = useOutletContext<OutletContextType>();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeFilter = (searchParams.get('filter') as AuditFilter) || 'all';
  const searchQuery = searchParams.get('q') || '';

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [processing, setProcessing] = useState(false);

  const setFilter = (filter: AuditFilter) => {
    const next = new URLSearchParams(searchParams);
    next.set('filter', filter);
    setSearchParams(next);
    setSelectedIds(new Set());
  };

  const setQuery = (q: string) => {
    const next = new URLSearchParams(searchParams);
    if (q) next.set('q', q);
    else next.delete('q');
    setSearchParams(next);
  };

  // KPI Metrics computed via useMemo
  const stats = useMemo(() => {
    const active = tracks.filter((t) => !t.isArchived);
    return {
      totalActive: active.length,
      stale: active.filter((t) => t.isStale).length,
      duplicates: active.filter((t) => t.isDuplicate).length,
      archived: tracks.filter((t) => t.isArchived).length,
    };
  }, [tracks]);

  // Filtered rows via useMemo
  const filteredTracks = useMemo(() => {
    return tracks.filter((t) => {
      if (activeFilter === 'archived' && !t.isArchived) return false;
      if (activeFilter !== 'archived' && t.isArchived) return false;
      if (activeFilter === 'stale' && !t.isStale) return false;
      if (activeFilter === 'duplicate' && !t.isDuplicate) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          t.title.toLowerCase().includes(q) ||
          t.artist.toLowerCase().includes(q) ||
          t.album.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [tracks, activeFilter, searchQuery]);

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const selectAllFlagged = useCallback(() => {
    const flaggedIds = filteredTracks
      .filter((t) => t.isStale || t.isDuplicate)
      .map((t) => t._id);
    setSelectedIds(new Set(flaggedIds));
  }, [filteredTracks]);

  const toggleSelectAllVisible = () => {
    if (selectedIds.size === filteredTracks.length && filteredTracks.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredTracks.map((t) => t._id)));
    }
  };

  const handleBulkArchive = async (archiveState: boolean) => {
    if (selectedIds.size === 0) return;
    setProcessing(true);
    try {
      const ids = Array.from(selectedIds);
      const res = await trackApi.bulkArchive(ids, archiveState);
      setSelectedIds(new Set());
      await refreshTracks();
      notify(`${archiveState ? 'Archived' : 'Restored'} ${res.modifiedCount} tracks`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Bulk archive failed');
    } finally {
      setProcessing(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    setProcessing(true);
    try {
      const ids = Array.from(selectedIds);
      const res = await trackApi.bulkDelete(ids);
      setSelectedIds(new Set());
      await refreshTracks();
      notify(`Permanently deleted ${res.deletedCount} tracks`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Bulk delete failed');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Header */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
          Enhancement 02
        </span>
        <h2 className="text-2xl font-bold text-white mt-0.5">Bulk Library Auditor &amp; Cleanup</h2>
        <p className="text-sm text-zinc-400 mt-1">
          Automatically detects stale tracks (&gt;180 days unplayed) and duplicate entries for one-click bulk cleanup.
        </p>
      </div>

      {/* KPI Filter Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { key: 'all' as AuditFilter, label: 'Active Library', count: stats.totalActive, accent: 'text-white' },
          { key: 'stale' as AuditFilter, label: 'Stale (>180 Days)', count: stats.stale, accent: 'text-amber-400' },
          { key: 'duplicate' as AuditFilter, label: 'Duplicates Found', count: stats.duplicates, accent: 'text-rose-400' },
          { key: 'archived' as AuditFilter, label: 'Archived Tracks', count: stats.archived, accent: 'text-zinc-400' },
        ].map((card) => (
          <button
            key={card.key}
            onClick={() => setFilter(card.key)}
            className={`text-left p-4 rounded-2xl border transition ${
              activeFilter === card.key
                ? 'bg-zinc-900 border-emerald-500'
                : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700'
            }`}
          >
            <p className="text-xs text-zinc-400 font-medium">{card.label}</p>
            <p className={`text-2xl font-bold mt-1 ${card.accent}`}>{card.count}</p>
          </button>
        ))}
      </div>

      {/* Search & Quick Select Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by title, artist, or album..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {activeFilter !== 'archived' && (
          <button
            onClick={selectAllFlagged}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-semibold transition"
          >
            <CheckSquare className="w-4 h-4" />
            <span>Select All Flagged (Stale / Duplicate)</span>
          </button>
        )}
      </div>

      {/* Auditable Track Table */}
      <div className="rounded-2xl bg-zinc-900/50 border border-zinc-800 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-800 text-[11px] uppercase tracking-wider text-zinc-400">
              <th className="py-3.5 px-4 w-10">
                <input
                  type="checkbox"
                  checked={filteredTracks.length > 0 && selectedIds.size === filteredTracks.length}
                  onChange={toggleSelectAllVisible}
                  className="rounded accent-emerald-500 w-4 h-4 cursor-pointer"
                />
              </th>
              <th className="py-3.5 px-3">Track</th>
              <th className="py-3.5 px-3">Audit Status</th>
              <th className="py-3.5 px-3">Plays</th>
              <th className="py-3.5 px-3">Last Played</th>
              <th className="py-3.5 px-4 text-right">Duration</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/70 text-sm">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-zinc-500">
                  Loading library audit...
                </td>
              </tr>
            ) : filteredTracks.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-zinc-500">
                  No tracks match the current filter.
                </td>
              </tr>
            ) : (
              filteredTracks.map((track) => {
                const checked = selectedIds.has(track._id);
                return (
                  <tr
                    key={track._id}
                    onClick={() => toggleSelect(track._id)}
                    className={`cursor-pointer transition ${
                      checked ? 'bg-emerald-500/10' : 'hover:bg-zinc-900/90'
                    }`}
                  >
                    <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSelect(track._id)}
                        className="rounded accent-emerald-500 w-4 h-4 cursor-pointer"
                      />
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-3">
                        {track.artworkUrl ? (
                          <img
                            src={track.artworkUrl}
                            alt={track.title}
                            className="w-9 h-9 rounded-lg object-cover shrink-0"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0">
                            <Music className="w-4 h-4 text-zinc-400" />
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-white">{track.title}</p>
                          <p className="text-xs text-zinc-400">
                            {track.artist} • <span className="text-zinc-500">{track.album}</span>
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex flex-wrap gap-1.5">
                        {track.isStale && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                            <AlertTriangle className="w-3 h-3" /> Stale
                          </span>
                        )}
                        {track.isDuplicate && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                            <Copy className="w-3 h-3" /> Duplicate
                          </span>
                        )}
                        {!track.isStale && !track.isDuplicate && (
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400">
                            Healthy
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-zinc-300">{track.playCount}</td>
                    <td className="py-3 px-3 text-zinc-400">{formatRelativeDate(track.lastPlayedAt)}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-zinc-500">
                      {formatDuration(track.durationSec)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Floating Bulk Action Bar */}
      {selectedIds.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex flex-wrap items-center gap-3 px-5 py-3.5 rounded-2xl bg-zinc-900 border border-zinc-700 shadow-2xl">
          <span className="text-sm font-bold text-white pr-2 border-r border-zinc-700">
            {selectedIds.size} selected
          </span>

          {activeFilter === 'archived' ? (
            <button
              onClick={() => handleBulkArchive(false)}
              disabled={processing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs transition"
            >
              <Archive className="w-3.5 h-3.5" />
              <span>Unarchive Selected</span>
            </button>
          ) : (
            <button
              onClick={() => handleBulkArchive(true)}
              disabled={processing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs transition"
            >
              <Archive className="w-3.5 h-3.5 text-amber-400" />
              <span>Bulk Archive</span>
            </button>
          )}

          <button
            onClick={handleBulkDelete}
            disabled={processing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white border border-rose-500/40 font-semibold text-xs transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Bulk Delete</span>
          </button>

          <button
            onClick={() => setSelectedIds(new Set())}
            className="text-xs text-zinc-400 hover:text-white px-2"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
};
