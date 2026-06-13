'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { usePlayerStore, Channel } from '@/store/usePlayerStore';
import VideoPlayer from '@/components/player/VideoPlayer';
import { 
  Search, Heart, Tv, ArrowLeftRight, ChevronRight, ChevronLeft, 
  Menu, Info, Eye, ExternalLink, HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { SAMPLE_CHANNELS, parseM3UPlaylist } from '@/lib/m3uParser';

function LiveTVContent() {
  const searchParams = useSearchParams();
  const { 
    channels, activeChannel, setActiveChannel, favorites, toggleFavorite, addPlaylist
  } = usePlayerStore();

  const handleLoadSamples = () => {
    addPlaylist({
      id: 'sample',
      name: 'Legal Sample Feeds',
      channelsCount: SAMPLE_CHANNELS.length,
      importedAt: Date.now()
    }, SAMPLE_CHANNELS);
  };

  const handleLoadSports = async () => {
    try {
      const response = await fetch('/sports.m3u');
      if (!response.ok) throw new Error('Failed to load sports playlist');
      const text = await response.text();
      const parsed = parseM3UPlaylist(text, 'sports-m3u');
      addPlaylist({
        id: 'sports-m3u',
        name: 'Sports Playlist Feeds',
        channelsCount: parsed.length,
        importedAt: Date.now()
      }, parsed);
    } catch (e) {
      console.error(e);
    }
  };

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [localSearch, setLocalSearch] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('All');

  // Parse query parameter to auto-load shared channel
  useEffect(() => {
    const channelId = searchParams.get('channel');
    if (channelId) {
      const match = channels.find(c => c.id === channelId);
      if (match) {
        setActiveChannel(match);
      }
    } else if (!activeChannel && channels.length > 0) {
      // Auto-load first channel if nothing is active
      setActiveChannel(channels[0]);
    }
  }, [searchParams, channels, activeChannel, setActiveChannel]);

  // Extract unique categories
  const categories = ['All', ...Array.from(new Set(channels.map(c => c.category || 'General')))];

  // Filter sidebar channels
  const filteredSidebarChannels = channels.filter(ch => {
    const matchesSearch = localSearch
      ? ch.name.toLowerCase().includes(localSearch.toLowerCase()) || 
        (ch.category && ch.category.toLowerCase().includes(localSearch.toLowerCase()))
      : true;

    const matchesCategory = selectedGroup === 'All'
      ? true
      : (ch.category || 'General') === selectedGroup;

    return matchesSearch && matchesCategory;
  });

  const isFavorite = activeChannel ? favorites.includes(activeChannel.id) : false;

  return (
    <div className="flex h-[calc(100vh-73px)] w-full overflow-hidden bg-dark-base relative">
      {/* Left Player Area */}
      <div className="flex-1 flex flex-col p-4 md:p-6 overflow-y-auto custom-scrollbar space-y-4">
        <div className="w-full max-w-5xl mx-auto space-y-4">
          {/* Main Video Player */}
          <VideoPlayer channel={activeChannel} />

          {/* Active Channel Details Metadata */}
          {activeChannel ? (
            <div className="glass-panel rounded-2xl p-5 border border-white/5 space-y-4 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  {activeChannel.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img 
                      src={activeChannel.logo} 
                      alt={activeChannel.name} 
                      className="w-12 h-12 object-contain bg-gray-950 border border-white/10 p-1 rounded-xl"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=128&h=128&fit=crop';
                      }}
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-emerald-950/20 border border-brand-primary/20 flex items-center justify-center text-brand-primary font-bold text-lg flex-shrink-0">
                      {activeChannel.name[0]}
                    </div>
                  )}
                  <div>
                    <h1 className="text-lg md:text-xl font-bold text-white leading-tight">
                      {activeChannel.name}
                    </h1>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/5 border border-white/10 text-gray-400">
                        {activeChannel.category || 'General'}
                      </span>
                      <span className="text-gray-600 text-xs">•</span>
                      <span className="text-[10px] text-gray-500 font-medium">
                        URL Source: {activeChannel.url.substring(0, 45)}...
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  {/* Favorite Toggle */}
                  <button
                    onClick={() => toggleFavorite(activeChannel.id)}
                    className={`flex items-center gap-2 h-10 px-4 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      isFavorite 
                        ? 'bg-red-500/10 border-red-500/25 text-red-500' 
                        : 'bg-white/5 border-white/10 text-gray-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFavorite ? 'fill-red-500' : ''}`} />
                    <span>{isFavorite ? 'Favorited' : 'Add Favorite'}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-panel rounded-2xl p-8 text-center text-gray-400 border border-white/5">
              <Tv className="w-12 h-12 text-brand-primary/40 mx-auto mb-3" />
              <h3 className="text-white font-bold mb-1">No Active Channel</h3>
              <p className="text-xs max-w-xs mx-auto">Select a stream source from the channel browser sidebar to start live streaming.</p>
            </div>
          )}
        </div>
      </div>

      {/* Toggle Sidebar floating button (when sidebar is closed) */}
      {!sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(true)}
          className="absolute top-4 right-4 z-20 p-2.5 rounded-xl bg-gray-950 border border-white/10 text-brand-primary hover:text-white shadow-2xl transition cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
      )}

      {/* Right Channels Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 340, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="hidden lg:flex flex-col h-full bg-gray-950 border-l border-white/5 z-10 flex-shrink-0"
          >
            {/* Sidebar Header */}
            <div className="p-4 border-b border-white/5 flex items-center justify-between">
              <h3 className="text-white font-bold text-sm flex items-center gap-2">
                <Tv className="w-4 h-4 text-brand-primary" /> Channel Browser
              </h3>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-1 rounded bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Filters */}
            <div className="p-4 border-b border-white/5 space-y-3">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-3.5 h-3.5" />
                <input
                  type="text"
                  placeholder="Quick search..."
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  className="w-full h-8 pl-9 pr-3 rounded-lg text-xs text-white bg-black border border-white/5 glass-input"
                />
              </div>

              {/* Group category selection */}
              <select
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
                className="w-full h-8 px-2 rounded-lg text-xs bg-black text-gray-300 border border-white/5 focus:outline-none"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Channels Scrollable List */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-2.5 space-y-1.5">
              {channels.length === 0 ? (
                <div className="text-center py-8 px-4 space-y-4">
                  <HelpCircle className="w-8 h-8 text-brand-primary/40 mx-auto animate-pulse" />
                  <div>
                    <p className="text-xs font-semibold text-white">No Channels Loaded</p>
                    <p className="text-[10px] text-gray-500 mt-1.5 leading-relaxed">
                      Before watching, you must import your M3U playlist file or supply a stream.
                    </p>
                  </div>
                  <button
                    onClick={handleLoadSports}
                    className="w-full py-2 bg-brand-primary text-black font-bold text-[10px] rounded-lg shadow-lg shadow-brand-primary/10 transition cursor-pointer"
                  >
                    Load Sports Playlist (120+ Ch)
                  </button>
                  <button
                    onClick={handleLoadSamples}
                    className="w-full py-2 bg-white/5 border border-white/10 text-white font-bold text-[10px] rounded-lg transition cursor-pointer"
                  >
                    Load Basic Samples
                  </button>
                  <Link href="/playlists" className="block w-full">
                    <button className="w-full py-2 bg-white/5 border border-white/10 text-gray-400 hover:text-white font-bold text-[10px] rounded-lg transition cursor-pointer">
                      Import Custom M3U
                    </button>
                  </Link>
                </div>
              ) : filteredSidebarChannels.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <HelpCircle className="w-8 h-8 opacity-30 mx-auto mb-2" />
                  <p className="text-xs">No channels found</p>
                </div>
              ) : (
                filteredSidebarChannels.map(channel => {
                  const isActive = activeChannel?.id === channel.id;
                  return (
                    <div
                      key={channel.id}
                      onClick={() => setActiveChannel(channel)}
                      className={`flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition select-none ${
                        isActive
                          ? 'bg-brand-primary/10 border border-brand-primary/25 text-white'
                          : 'hover:bg-white/5 text-gray-400 hover:text-white border border-transparent'
                      }`}
                    >
                      {channel.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img 
                          src={channel.logo} 
                          alt={channel.name} 
                          className="w-8 h-8 object-contain bg-gray-900 border border-white/5 rounded-lg p-0.5 flex-shrink-0"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=128&h=128&fit=crop';
                          }}
                        />
                      ) : (
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                          isActive ? 'bg-brand-primary/20 text-brand-primary' : 'bg-white/5 text-gray-400'
                        }`}>
                          {channel.name[0]}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-nowrap-ellipsis leading-tight">
                          {channel.name}
                        </p>
                        <p className="text-[10px] text-gray-500 text-nowrap-ellipsis mt-0.5">
                          {channel.category || 'General'}
                        </p>
                      </div>
                      
                      {/* Active green ping */}
                      {isActive && (
                        <span className="flex h-2 w-2 relative flex-shrink-0">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function LiveTVPage() {
  return (
    <Suspense 
      fallback={
        <div className="flex h-screen w-screen items-center justify-center bg-[#030712] text-white">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full border-4 border-brand-primary/20 border-t-brand-primary animate-spin mb-3" />
            <p className="text-xs text-gray-500">Loading channel parameters...</p>
          </div>
        </div>
      }
    >
      <LiveTVContent />
    </Suspense>
  );
}
