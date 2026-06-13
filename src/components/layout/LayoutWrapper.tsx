'use client';

import React, { useEffect } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import { usePlayerStore } from '../../store/usePlayerStore';
import { Tv } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const { hydrateStore, isHydrated } = usePlayerStore();

  useEffect(() => {
    hydrateStore();
    
    // Register PWA Service Worker
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((reg) => console.log('Service Worker registered successfully:', reg.scope))
        .catch((err) => console.error('Service Worker registration failed:', err));
    }
  }, [hydrateStore]);

  return (
    <AnimatePresence mode="wait">
      {!isHydrated ? (
        <motion.div 
          key="loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.3 } }}
          className="fixed inset-0 flex h-screen w-screen items-center justify-center bg-[#030712] text-white z-50"
        >
          <div className="flex flex-col items-center">
            <div className="relative w-16 h-16 mb-4">
              <div className="w-16 h-16 rounded-full border-4 border-brand-primary/20 border-t-brand-primary animate-spin" />
              <Tv className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-brand-primary w-6 h-6 animate-pulse" />
            </div>
            <h2 className="text-xl font-bold tracking-widest bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              STREAMHUB LIVE
            </h2>
            <p className="text-xs text-gray-500 mt-2 tracking-wider animate-pulse">Initializing Media Engine...</p>
          </div>
        </motion.div>
      ) : (
        <motion.div 
          key="app"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.4 } }}
          className="flex h-screen w-screen overflow-hidden bg-dark-base text-gray-100 font-sans"
        >
          {/* Universal Sidebar Navigation */}
          <Sidebar />

          {/* Main App Window */}
          <div className="flex flex-col flex-1 h-full overflow-hidden">
            {/* Responsive Top Bar */}
            <Header />

            {/* Main Page Viewport */}
            <main className="flex-1 overflow-y-auto custom-scrollbar pb-20 md:pb-0">
              {children}
            </main>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
