import React, { useEffect, useState } from 'react';
import { useOutletContext, Link } from 'react-router';
import { Trash2, ListMusic, ArrowRight } from 'lucide-react';
import { queueApi } from '../services/api';
import { ISavedQueue } from '../types/music';
import { formatDuration, formatRelativeDate } from '../utils/formatters';
import { OutletContextType } from '../components/RootLayout';

export const SavedQueuesPage: React.FC = () => {
  const { notify } = useOutletContext<OutletContextType>();
  const [queues, setQueues] = useState<ISavedQueue[]>([]);
  const [loading, setLoading] = useState(true);

  const loadQueues = async () => {
    try {
      setLoading(true);
      const data = await queueApi.getAll();
      setQueues(data);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to load queues');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueues();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      await queueApi.remove(id);
      setQueues((prev) => prev.filter((q) => q._id !== id));
      notify('Deleted saved queue');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
          Persisted Sessions
        </span>
        <h2 className="text-2xl font-bold text-white mt-0.5">Saved Smart Queues</h2>
        <p className="text-sm text-zinc-400 mt-1">
          Custom-ordered playback queues persisted in MongoDB Atlas.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-zinc-500">Loading saved queues...</p>
      ) : queues.length === 0 ? (
        <div className="p-10 rounded-2xl bg-zinc-900/50 border border-zinc-800 text-center space-y-3">
          <ListMusic className="w-10 h-10 text-zinc-600 mx-auto" />
          <p className="text-sm text-zinc-300 font-medium">No saved queues yet.</p>
          <p className="text-xs text-zinc-500">
            Generate a queue in Shuffle Studio and save it to inspect it here.
          </p>
          <Link
            to="/shuffle"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 text-zinc-950 font-semibold text-xs mt-2"
          >
            <span>Go to Shuffle Studio</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {queues.map((q) => (
            <div
              key={q._id}
              className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-400">
                      {q.mode.replace('_', ' ')}
                    </span>
                    <h3 className="text-lg font-bold text-white mt-2">{q.name}</h3>
                    <p className="text-xs text-zinc-400">
                      {q.trackIds.length} tracks • Created {formatRelativeDate(q.createdAt)}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(q._id)}
                    className="p-2 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-zinc-800 transition"
                    title="Delete Queue"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-4 max-h-48 overflow-y-auto divide-y divide-zinc-800/60 border-t border-zinc-800/80 pt-2">
                  {q.trackIds.map((t, idx) => (
                    <div key={`${t._id}-${idx}`} className="py-2 flex items-center justify-between text-xs">
                      <span className="text-zinc-200 truncate pr-3">
                        <span className="text-zinc-500 font-mono mr-2">{idx + 1}.</span>
                        {t.title} <span className="text-zinc-500">— {t.artist}</span>
                      </span>
                      <span className="text-zinc-500 font-mono shrink-0">
                        {formatDuration(t.durationSec)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
