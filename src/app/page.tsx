'use client';

import React, { useState } from 'react';
import { usePlayerStore } from '@/store/usePlayerStore';
import { SAMPLE_CHANNELS } from '@/lib/m3uParser';
import ChannelCard from '@/components/channels/ChannelCard';
import Analytics from '@/components/dashboard/Analytics';
import { 
  Tv, Heart, History, Sparkles, FolderClosed, PlusCircle, ArrowRight, 
  HelpCircle, Compass, Grid, ListFilter 
} from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  const { 
    channels, favorites, recentlyWatched, addPlaylist, setActiveChannel,
    searchQuery, selectedCategory, setSelectedCategory 
  } = usePlayerStore();

  const [activeTab, setActiveTab] = useState<'all' | 'analytics'>('all');

  // Load sample streams into local store
  const handleLoadSamples = () => {
    addPlaylist({
      id: 'sample',
      name: 'Legal Sample Feeds',
      channelsCount: SAMPLE_CHANNELS.length,
      importedAt: Date.now()
    }, SAMPLE_CHANNELS);
  };

  // Get active lists
  const favoriteChannels = channels.filter(ch => favorites.includes(ch.id));
  const recentChannels = recentlyWatched
    .map(id => channels.find(ch => ch.id === id))
    .filter((ch): ch is typeof channels[0] => !!ch);

  // Get categories list
  const categories = ['All', ...Array.from(new Set(channels.map(c => c.category || 'General')))];

  // Filter channels based on search and category
  const filteredChannels = channels.filter(ch => {
    const matchesSearch = searchQuery
      ? ch.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        (ch.category && ch.category.toLowerCase().includes(searchQuery.toLowerCase()))
      : true;

    const matchesCategory = selectedCategory === 'All'
      ? true
      : (ch.category || 'General') === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Pick a featured channel for the hero banner (prefer first favorite or first sample)
  const featuredChannel = favoriteChannels[0] || channels[0] || SAMPLE_CHANNELS[0];

  const playFeatured = () => {
    if (featuredChannel) {
      // If it doesn't exist in our active store, load it in sample playlist first
      if (!channels.find(c => c.id === featuredChannel.id)) {
        handleLoadSamples();
      }
      setActiveChannel(featuredChannel);
      router.push('/live');
    }
  };

  return (
    <div className="px-4 md:px-8 py-6 space-y-8 pb-24 md:pb-12">
      {/* Welcome Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-emerald-950/40 via-gray-950 to-gray-950 border border-white/5 p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.12),transparent_45%)] pointer-events-none" />
        
        <div className="space-y-3 z-10 text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-primary/10 border border-brand-primary/20 text-brand-primary text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> Welcome to StreamHub Live
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight leading-none">
            Stream Your Favorite HLS & IPTV Channels
          </h2>
          <p className="text-gray-400 text-sm max-w-xl">
            A premium, privacy-respecting client video player. Add M3U playlist URLs or local files to customize your dashboard. We support high-speed quality adaptation and standard keyboard shortcut overlays.
          </p>
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
            {channels.length === 0 ? (
              <>
                <button
                  onClick={handleLoadSamples}
                  className="px-5 py-2.5 bg-brand-primary hover:bg-brand-primary/90 text-black font-bold text-xs rounded-xl shadow-lg shadow-brand-primary/15 transition flex items-center gap-2 cursor-pointer"
                >
                  <Tv className="w-4 h-4 fill-current" /> Load Free Sample Streams
                </button>
                <Link href="/playlists">
                  <button className="px-5 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold text-xs rounded-xl transition flex items-center gap-2 cursor-pointer">
                    <PlusCircle className="w-4 h-4" /> Import M3U Playlist
                  </button>
                </Link>
              </>
            ) : (
              <button
                onClick={playFeatured}
                className="px-5 py-2.5 bg-brand-primary hover:bg-brand-primary/90 text-black font-bold text-xs rounded-xl shadow-lg shadow-brand-primary/15 transition flex items-center gap-2 cursor-pointer"
              >
                <Tv className="w-4 h-4 fill-current" /> Play Featured Live Stream
              </button>
            )}
          </div>
        </div>

        {/* Featured Card preview on the right */}
        {featuredChannel && (
          <div className="w-full md:w-80 flex-shrink-0 z-10 glass-card rounded-2xl p-4 border border-white/10 relative overflow-hidden group">
            <span className="absolute top-3 left-3 bg-red-600/90 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
              Live
            </span>
            <div className="h-32 rounded-xl bg-gray-950/80 flex items-center justify-center border border-white/5 p-4 mb-3">
              {featuredChannel.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img 
                  src={featuredChannel.logo} 
                  alt={featuredChannel.name} 
                  className="max-h-20 max-w-full object-contain filter drop-shadow-md"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '';
                    (e.target as HTMLImageElement).className = 'hidden';
                  }}
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-emerald-950/20 border border-brand-primary/15 flex items-center justify-center text-brand-primary font-bold text-xl">
                  {featuredChannel.name[0]}
                </div>
              )}
            </div>
            <div className="space-y-1">
              <h4 className="text-white text-xs font-bold text-nowrap-ellipsis">{featuredChannel.name}</h4>
              <p className="text-[10px] text-gray-400">{featuredChannel.category || 'General'}</p>
            </div>
            <button 
              onClick={playFeatured}
              className="w-full mt-3 h-8 bg-white/5 border border-white/10 hover:bg-white/10 text-white hover:text-brand-primary hover:border-brand-primary/30 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer"
            >
              Watch now <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Tabs Menu */}
      <div className="flex items-center justify-between border-b border-white/5 pb-2">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setActiveTab('all')}
            className={`pb-2 text-sm font-bold border-b-2 transition duration-200 cursor-pointer ${
              activeTab === 'all' 
                ? 'border-brand-primary text-brand-primary' 
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            All Channels
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`pb-2 text-sm font-bold border-b-2 transition duration-200 cursor-pointer ${
              activeTab === 'analytics' 
                ? 'border-brand-primary text-brand-primary' 
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            Dashboard Analytics
          </button>
        </div>
      </div>

      {/* Active Tab View Rendering */}
      <AnimatePresence mode="wait">
        {activeTab === 'analytics' ? (
          <motion.div
            key="analytics"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
          >
            <Analytics />
          </motion.div>
        ) : (
          <motion.div
            key="all"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="space-y-8"
          >
            {/* Recently Watched Grid Section */}
            {recentChannels.length > 0 && !searchQuery && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-white font-bold text-base flex items-center gap-2">
                    <History className="w-5 h-5 text-brand-accent" /> Recently Watched
                  </h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {recentChannels.slice(0, 5).map(channel => (
                    <ChannelCard key={channel.id} channel={channel} />
                  ))}
                </div>
              </div>
            )}

            {/* Favorite Channels Section */}
            {favoriteChannels.length > 0 && !searchQuery && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-white font-bold text-base flex items-center gap-2">
                    <Heart className="w-5 h-5 text-red-500 fill-red-500" /> My Favorites
                  </h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {favoriteChannels.slice(0, 5).map(channel => (
                    <ChannelCard key={channel.id} channel={channel} />
                  ))}
                </div>
              </div>
            )}

            {/* Main Channels Library & Filter */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h3 className="text-white font-bold text-base flex items-center gap-2">
                  <Compass className="w-5 h-5 text-brand-primary" /> Channel Streams Library
                </h3>

                {/* Horizontal Categories Scroll */}
                {channels.length > 0 && (
                  <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar max-w-full pb-1">
                    {categories.slice(0, 8).map(cat => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold transition flex-shrink-0 cursor-pointer ${
                          selectedCategory === cat
                            ? 'bg-brand-primary text-black font-bold'
                            : 'bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Grid content list */}
              {channels.length === 0 ? (
                <div className="glass-panel rounded-3xl p-10 text-center max-w-xl mx-auto border border-white/5 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-950/20 border border-brand-primary/15 flex items-center justify-center text-brand-primary mx-auto">
                    <Tv className="w-8 h-8" />
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-white font-bold text-base">Your Library is Empty</h4>
                    <p className="text-gray-400 text-xs max-w-sm mx-auto leading-relaxed">
                      Before watching, you must import your M3U playlist file or supply a stream. Alternatively, load our list of legal sample feeds to get started.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
                    <button
                      onClick={handleLoadSamples}
                      className="w-full sm:w-auto px-5 py-2.5 bg-brand-primary hover:bg-brand-primary/90 text-black font-bold text-xs rounded-xl shadow-lg transition cursor-pointer"
                    >
                      Use Sample Feeds
                    </button>
                    <Link href="/playlists" className="w-full sm:w-auto">
                      <button className="w-full px-5 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold text-xs rounded-xl transition cursor-pointer">
                        Import Playlist
                      </button>
                    </Link>
                  </div>
                </div>
              ) : filteredChannels.length === 0 ? (
                <div className="text-center py-16 text-gray-500">
                  <HelpCircle className="w-12 h-12 opacity-30 mx-auto mb-2" />
                  <p className="text-sm font-semibold">No channels match your selection.</p>
                  <p className="text-xs text-gray-400 mt-1">Try tweaking your search terms or filter tags.</p>
                </div>
              ) : (
                <motion.div 
                  layout
                  className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
                >
                  <AnimatePresence>
                    {filteredChannels.map(channel => (
                      <ChannelCard key={channel.id} channel={channel} />
                    ))}
                  </AnimatePresence>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
