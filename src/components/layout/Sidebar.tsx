'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, Tv, Heart, History, FolderClosed, Settings, Menu, X, Play
} from 'lucide-react';
import { usePlayerStore } from '../../store/usePlayerStore';
import { motion } from 'framer-motion';

export default function Sidebar() {
  const pathname = usePathname();
  const { favorites, playlists, isHydrated } = usePlayerStore();

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Live TV', icon: Tv, path: '/live' },
    { name: 'Favorites', icon: Heart, path: '/favorites', badge: isHydrated ? favorites.length : 0 },
    { name: 'History', icon: History, path: '/history' },
    { name: 'Playlists', icon: FolderClosed, path: '/playlists', badge: isHydrated ? playlists.length : 0 },
    { name: 'Settings', icon: Settings, path: '/settings' },
  ];

  return (
    <>
      {/* Desktop & Tablet Sidebar */}
      <aside className="hidden md:flex flex-col w-64 h-screen glass-panel border-r border-white/5 p-4 flex-shrink-0 z-30">
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-2 py-4 mb-6 select-none">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center shadow-lg shadow-brand-primary/20">
            <Play className="w-5 h-5 fill-black text-black translate-x-0.5" />
          </div>
          <div>
            <h1 className="font-bold text-white tracking-wide text-lg bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
              StreamHub
            </h1>
            <div className="flex items-center gap-1.5 -mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse" />
              <span className="text-[10px] text-brand-primary uppercase font-bold tracking-widest">Live</span>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5">
          {menuItems.map((item) => {
            const isActive = pathname === item.path;
            const Icon = item.icon;

            return (
              <Link key={item.path} href={item.path}>
                <div 
                  className={`group relative flex items-center justify-between px-3.5 py-3 rounded-xl transition duration-200 cursor-pointer overflow-hidden ${
                    isActive 
                      ? 'bg-brand-primary/10 text-brand-primary border-l-4 border-brand-primary' 
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {/* Active highlight background glow */}
                  {isActive && (
                    <motion.div 
                      layoutId="activeGlow" 
                      className="absolute inset-0 bg-brand-primary/5 -z-10" 
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  
                  <div className="flex items-center gap-3.5">
                    <Icon className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-brand-primary' : ''}`} />
                    <span className="font-medium text-sm">{item.name}</span>
                  </div>

                  {item.badge !== undefined && item.badge > 0 && (
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold transition-colors duration-200 ${
                      isActive ? 'bg-brand-primary text-black' : 'bg-white/10 text-white'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Footer Credit info */}
        <div className="px-2 py-4 border-t border-white/5 text-[11px] text-gray-500 text-center">
          <p className="font-medium text-gray-400">StreamHub Live v1.0.0</p>
          <p className="mt-1">Play legally authorized streams</p>
        </div>
      </aside>

      {/* Mobile Navigation Bar (Bottom Tab Navigation) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-gray-950/80 backdrop-blur-lg border-t border-white/5 flex items-center justify-around px-2 py-1 z-30">
        {menuItems.map((item) => {
          const isActive = pathname === item.path;
          const Icon = item.icon;

          return (
            <Link key={item.path} href={item.path} className="flex flex-col items-center justify-center flex-1 py-1 relative">
              <div 
                className={`flex flex-col items-center gap-1 rounded-xl w-12 py-1 ${
                  isActive ? 'text-brand-primary' : 'text-gray-400'
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2 text-[9px] bg-brand-primary text-black px-1 rounded-full font-extrabold min-w-[14px] text-center">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-medium tracking-tight leading-none">
                  {item.name.split(' ')[0]}
                </span>
              </div>
              {isActive && (
                <motion.div 
                  layoutId="activeTabIndicator" 
                  className="absolute bottom-0 w-8 h-1 bg-brand-primary rounded-t-full" 
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
