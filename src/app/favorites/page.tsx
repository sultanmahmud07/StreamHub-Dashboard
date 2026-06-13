'use client';

import React from 'react';
import { usePlayerStore } from '@/store/usePlayerStore';
import ChannelCard from '@/components/channels/ChannelCard';
import { Heart, Tv, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function FavoritesPage() {
  const { channels, favorites, searchQuery } = usePlayerStore();

  const favoriteChannels = channels.filter(ch => favorites.includes(ch.id));

  const filteredFavorites = favoriteChannels.filter(ch => {
    return searchQuery
      ? ch.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        (ch.category && ch.category.toLowerCase().includes(searchQuery.toLowerCase()))
      : true;
  });

  return (
    <div className="px-4 md:px-8 py-6 space-y-6 pb-24 md:pb-12">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-red-950/20 border border-red-500/20 flex items-center justify-center text-red-500">
          <Heart className="w-5 h-5 fill-red-500" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Favorite Channels</h2>
          <p className="text-xs text-gray-400">Manage your saved channel streams for quick access</p>
        </div>
      </div>

      {favoriteChannels.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 text-center max-w-md mx-auto border border-white/5 space-y-4 mt-12">
          <div className="w-16 h-16 rounded-full bg-red-950/20 border border-red-500/15 flex items-center justify-center text-red-500 mx-auto">
            <Heart className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h4 className="text-white font-bold text-base">No Favorites Yet</h4>
            <p className="text-gray-400 text-xs leading-relaxed">
              Hover over any channel card in the dashboard or live tv sidebar and click the Heart icon to add it here.
            </p>
          </div>
        </div>
      ) : filteredFavorites.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <HelpCircle className="w-12 h-12 opacity-30 mx-auto mb-2" />
          <p className="text-sm font-semibold">No favorited channels match your search.</p>
        </div>
      ) : (
        <motion.div 
          layout
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
        >
          <AnimatePresence>
            {filteredFavorites.map(channel => (
              <ChannelCard key={channel.id} channel={channel} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
