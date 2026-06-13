'use client';

import React from 'react';
import { Search, FolderOpen, Radio, Tv, Layers } from 'lucide-react';
import { usePlayerStore } from '../../store/usePlayerStore';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { searchQuery, setSearchQuery, channels, playlists, isHydrated } = usePlayerStore();

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    
    // Auto-redirect to Live TV page if search is started and we're not on Live, Favorites, History or Playlists page.
    // This provides a smooth streaming navigation experience
    if (e.target.value && pathname !== '/live' && pathname !== '/favorites' && pathname !== '/history') {
      router.push('/live');
    }
  };

  // Get human-friendly header title based on route
  const getHeaderTitle = () => {
    switch (pathname) {
      case '/':
        return 'StreamHub Dashboard';
      case '/live':
        return 'Live Streaming Portal';
      case '/favorites':
        return 'My Favorite Channels';
      case '/history':
        return 'Recently Watched History';
      case '/playlists':
        return 'M3U Playlist Manager';
      case '/settings':
        return 'Player Settings';
      default:
        return 'StreamHub Live';
    }
  };

  return (
    <header className="glass-panel border-b border-white/5 px-4 md:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 z-20">
      {/* Title / Title Indicator */}
      <div className="flex items-center gap-3 w-full sm:w-auto">
        {/* Mobile branding */}
        <div className="md:hidden flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-primary to-brand-secondary">
          <Tv className="w-4 h-4 text-black" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white tracking-wide">{getHeaderTitle()}</h2>
          <p className="text-[11px] text-gray-400 hidden sm:block">
            {isHydrated ? `${channels.length} channels loaded across ${playlists.length} playlists` : 'Loading...'}
          </p>
        </div>
      </div>

      {/* Global Search and Import shortcut */}
      <div className="flex items-center gap-3 w-full sm:w-auto">
        <div className="relative w-full sm:w-64 md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
          <input
            type="text"
            placeholder="Search channels, categories, or keywords..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full h-10 pl-10 pr-4 rounded-xl text-sm text-white glass-input placeholder-gray-500 w-full"
          />
        </div>

        {/* Quick Upload Action */}
        <Link href="/playlists">
          <button 
            title="Import Playlists"
            className="flex items-center gap-2 h-10 px-4 rounded-xl text-xs font-bold bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-white/10 transition cursor-pointer flex-shrink-0"
          >
            <FolderOpen className="w-4 h-4" />
            <span className="hidden md:inline">Import Playlist</span>
          </button>
        </Link>
      </div>
    </header>
  );
}
