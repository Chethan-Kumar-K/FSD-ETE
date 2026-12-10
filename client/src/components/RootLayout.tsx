import React, { useState, useEffect, useCallback } from 'react';
import { NavLink, Outlet } from 'react-router';
import { Shuffle, ShieldCheck, ListMusic, PlusCircle, RotateCcw, Disc3 } from 'lucide-react';
import { trackApi } from '../services/api';
import { IAuditedTrack } from '../types/music';
import { ImportTrackModal } from './ImportTrackModal';

export interface OutletContextType {
  tracks: IAuditedTrack[];
  loading: boolean;
  refreshTracks: () => Promise<void>;
  notify: (msg: string) => void;
}

export const RootLayout: React.FC = () => {
  const [tracks, setTracks] = useState<IAuditedTrack[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }, []);

  const refreshTracks = useCallback(async () => {
    try {
      setLoading(true);
      const data = await trackApi.getAll();
      setTracks(data);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to load library');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    refreshTracks();
  }, [refreshTracks]);

  const handleResetDemo = async () => {
    setResetting(true);
    try {
      const res = await trackApi.resetDemo();
      await refreshTracks();
      notify(`Restored ${res.count} demo tracks`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Reset failed');
    } finally {
      setResetting(false);
    }
  };

  const flaggedCount = tracks.filter((t) => !t.isArchived && (t.isStale || t.isDuplicate)).length;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col md:flex-row">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 px-4 py-3 rounded-xl bg-emerald-500 text-zinc-950 font-semibold text-sm shadow-xl">
          {toast}
        </div>
      )}

      {/* Persistent Spotify-style Left Sidebar */}
      <aside className="w-full md:w-64 bg-black border-b md:border-b-0 md:border-r border-zinc-800/80 p-5 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-zinc-950 shadow-lg shadow-emerald-500/20">
              <Disc3 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-base tracking-tight text-white">Spotify Studio</h1>
              <p className="text-[11px] text-zinc-400">Queue &amp; Library Optimizer</p>
            </div>
          </div>

          <nav className="space-y-1.5">
            <NavLink
              to="/shuffle"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-zinc-900 text-emerald-400 border border-zinc-800'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900/50'
                }`
              }
            >
              <Shuffle className="w-4 h-4" />
              <span>Shuffle Studio</span>
            </NavLink>

            <NavLink
              to="/auditor"
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-zinc-900 text-emerald-400 border border-zinc-800'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900/50'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <ShieldCheck className="w-4 h-4" />
                <span>Library Auditor</span>
              </span>
              {flaggedCount > 0 && (
                <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-amber-500/20 text-amber-400">
                  {flaggedCount}
                </span>
              )}
            </NavLink>

            <NavLink
              to="/queues"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-zinc-900 text-emerald-400 border border-zinc-800'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900/50'
                }`
              }
            >
              <ListMusic className="w-4 h-4" />
              <span>Saved Queues</span>
            </NavLink>
          </nav>
        </div>

        <div className="mt-6 pt-5 border-t border-zinc-800/80 space-y-2">
          <button
            onClick={() => setIsImportOpen(true)}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Import Real Song</span>
          </button>

          <button
            onClick={handleResetDemo}
            disabled={resetting}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-medium border border-zinc-800 transition disabled:opacity-50"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${resetting ? 'animate-spin' : ''}`} />
            <span>{resetting ? 'Restoring...' : 'Reset Demo Library'}</span>
          </button>
        </div>
      </aside>

      {/* Main Dynamic Viewport */}
      <main className="flex-1 overflow-y-auto bg-gradient-to-b from-zinc-900/70 via-zinc-950 to-zinc-950 p-6 md:p-8">
        <div className="max-w-6xl mx-auto">
          <Outlet context={{ tracks, loading, refreshTracks, notify }} />
        </div>
      </main>

      <ImportTrackModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImported={async (title) => {
          setIsImportOpen(false);
          await refreshTracks();
          notify(`Imported "${title}" to MongoDB`);
        }}
      />
    </div>
  );
};
