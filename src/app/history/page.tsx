'use client';

import React from 'react';
import { usePlayerStore } from '@/store/usePlayerStore';
import ChannelCard from '@/components/channels/ChannelCard';
import { History, Trash2, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function HistoryPage() {
  const { channels, recentlyWatched, searchQuery, updateSettings } = usePlayerStore();

  const recentChannels = recentlyWatched
    .map(id => channels.find(ch => ch.id === id))
    .filter((ch): ch is typeof channels[0] => !!ch);

  const filteredHistory = recentChannels.filter(ch => {
    return searchQuery
      ? ch.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        (ch.category && ch.category.toLowerCase().includes(searchQuery.toLowerCase()))
      : true;
  });

  const clearHistory = () => {
    if (confirm('Are you sure you want to clear your recently watched streams list?')) {
      localStorage.setItem('sh_recently_watched', '[]');
      // Simply trigger update to reload store values or re-hydrate
      window.location.reload();
    }
  };

  return (
    <div className="px-4 md:px-8 py-6 space-y-6 pb-24 md:pb-12">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-950/20 border border-brand-accent/20 flex items-center justify-center text-brand-accent">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Recently Watched</h2>
            <p className="text-xs text-gray-400">Review your recently played channel streams</p>
          </div>
        </div>

        {recentChannels.length > 0 && (
          <button
            onClick={clearHistory}
            className="flex items-center gap-2 h-10 px-4 rounded-xl text-xs font-bold bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 hover:text-white transition cursor-pointer"
          >
            <Trash2 className="w-4 h-4" /> Clear History
          </button>
        )}
      </div>

      {recentChannels.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 text-center max-w-md mx-auto border border-white/5 space-y-4 mt-12">
          <div className="w-16 h-16 rounded-full bg-violet-950/20 border border-brand-accent/15 flex items-center justify-center text-brand-accent mx-auto">
            <History className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h4 className="text-white font-bold text-base">History is Empty</h4>
            <p className="text-gray-400 text-xs leading-relaxed">
              Channels you stream will be cataloged here automatically.
            </p>
          </div>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <HelpCircle className="w-12 h-12 opacity-30 mx-auto mb-2" />
          <p className="text-sm font-semibold">No history items match your search terms.</p>
        </div>
      ) : (
        <motion.div 
          layout
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
        >
          <AnimatePresence>
            {filteredHistory.map(channel => (
              <ChannelCard key={channel.id} channel={channel} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
