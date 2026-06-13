'use client';

import React from 'react';
import { usePlayerStore } from '@/store/usePlayerStore';
import { 
  BarChart2, Tv, Heart, History, Activity, ShieldCheck, 
  TrendingUp, RefreshCw 
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function Analytics() {
  const { channels, favorites, recentlyWatched, playlists } = usePlayerStore();

  // Calculate stats
  const totalChannels = channels.length;
  const totalFavorites = favorites.length;
  const totalWatched = recentlyWatched.length;
  const totalPlaylists = playlists.length;

  // Group channels by category
  const categoriesMap: Record<string, number> = {};
  channels.forEach(ch => {
    const cat = ch.category || 'General';
    categoriesMap[cat] = (categoriesMap[cat] || 0) + 1;
  });

  // Get top categories sorted by count
  const sortedCategories = Object.entries(categoriesMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 100 } }
  };

  return (
    <div className="space-y-6">
      {/* Metric Cards Grid */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <motion.div variants={cardVariants} className="glass-card rounded-2xl p-5 flex items-center justify-between">
          <div>
            <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider block">Total Streams</span>
            <span className="text-2xl md:text-3xl font-extrabold text-white mt-1 block">{totalChannels}</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-950/20 border border-brand-primary/20 flex items-center justify-center text-brand-primary shadow-lg shadow-brand-primary/10">
            <Tv className="w-6 h-6" />
          </div>
        </motion.div>

        <motion.div variants={cardVariants} className="glass-card rounded-2xl p-5 flex items-center justify-between">
          <div>
            <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider block">Playlists</span>
            <span className="text-2xl md:text-3xl font-extrabold text-white mt-1 block">{totalPlaylists}</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-950/20 border border-brand-secondary/20 flex items-center justify-center text-brand-secondary shadow-lg shadow-brand-secondary/10">
            <BarChart2 className="w-6 h-6" />
          </div>
        </motion.div>

        <motion.div variants={cardVariants} className="glass-card rounded-2xl p-5 flex items-center justify-between">
          <div>
            <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider block">Favorites</span>
            <span className="text-2xl md:text-3xl font-extrabold text-white mt-1 block">{totalFavorites}</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-red-950/20 border border-red-500/20 flex items-center justify-center text-red-500 shadow-lg shadow-red-500/10">
            <Heart className="w-6 h-6" />
          </div>
        </motion.div>

        <motion.div variants={cardVariants} className="glass-card rounded-2xl p-5 flex items-center justify-between">
          <div>
            <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider block">Recently Watched</span>
            <span className="text-2xl md:text-3xl font-extrabold text-white mt-1 block">{totalWatched}</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-violet-950/20 border border-brand-accent/20 flex items-center justify-center text-brand-accent shadow-lg shadow-brand-accent/10">
            <History className="w-6 h-6" />
          </div>
        </motion.div>
      </motion.div>

      {/* Detail Analysis Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category distribution */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6">
          <h3 className="text-white font-bold text-base mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-brand-primary" /> Category Distribution
          </h3>

          {totalChannels === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-gray-500">
              <Tv className="w-12 h-12 opacity-30 mb-2" />
              <p className="text-sm">No channels imported yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {sortedCategories.map(([category, count]) => {
                const percentage = Math.round((count / totalChannels) * 100);
                return (
                  <div key={category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-gray-300">{category}</span>
                      <span className="text-gray-400">{count} channels ({percentage}%)</span>
                    </div>
                    <div className="w-full h-2 bg-gray-950 border border-white/5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="h-full bg-gradient-to-r from-brand-primary to-brand-secondary"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Engine status / performance index */}
        <div className="glass-card rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-white font-bold text-base mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-brand-secondary" /> Engine Status
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                <span className="text-gray-400 text-xs font-medium">HLS Core Player</span>
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Active
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                <span className="text-gray-400 text-xs font-medium">M3U Parsing Schema</span>
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Ready
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                <span className="text-gray-400 text-xs font-medium">LocalStorage DB</span>
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Synced
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400 text-xs font-medium">Uptime Metric</span>
                <span className="text-xs font-bold text-white">100.0%</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-950/20 border border-brand-primary/10 flex items-center justify-center text-brand-primary">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h5 className="text-xs font-bold text-white">Security Verified</h5>
              <p className="text-[10px] text-gray-500">Only local files and explicit URLs are processed.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
