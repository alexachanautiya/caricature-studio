import React, { useEffect, useState } from 'react';
import { Clock, Download, X, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getUserHistory, GenerationRecord } from '../firebase/history';
import { useAuth } from '../hooks/useAuth';

interface HistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (imageUrl: string) => void;
}

export function HistoryPanel({ isOpen, onClose, onSelect }: HistoryPanelProps) {
  const { user } = useAuth();
  const [history, setHistory] = useState<GenerationRecord[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && user) {
      setLoading(true);
      getUserHistory(user.uid)
        .then(setHistory)
        .finally(() => setLoading(false));
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 w-full max-w-2xl shadow-2xl max-h-[85vh] flex flex-col"
      >
        <div className="flex justify-between items-center mb-6 flex-shrink-0">
          <h2 className="text-xl font-semibold text-white flex items-center">
            <Clock className="w-5 h-5 mr-2 text-indigo-400" />
            My Generations
          </h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {!user && (
          <p className="text-zinc-400 text-center py-12">Sign in to see your generation history.</p>
        )}

        {user && loading && (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
          </div>
        )}

        {user && !loading && history.length === 0 && (
          <p className="text-zinc-500 text-center py-12">No generations yet. Create your first one!</p>
        )}

        {user && !loading && history.length > 0 && (
          <div className="overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-4">
            {history.map((item) => (
              <div
                key={item.id}
                className="group relative rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950 cursor-pointer hover:border-indigo-500/50 transition-all"
                onClick={() => { onSelect(item.imageUrl); onClose(); }}
              >
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-full aspect-square object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-end">
                  <p className="text-white text-xs font-semibold truncate">{item.name}</p>
                  <p className="text-zinc-300 text-[10px] truncate">{item.style} · {item.eventType}</p>
                  <a
                    href={item.imageUrl}
                    download
                    onClick={e => e.stopPropagation()}
                    className="mt-2 flex items-center gap-1 text-[10px] text-indigo-300 hover:text-indigo-100"
                  >
                    <Download className="w-3 h-3" /> Download
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
