'use client';

import React, { useEffect, useState } from 'react';
import { usePlayerStore } from '@/store/usePlayerStore';
import { 
  Settings, Sliders, Volume2, Monitor, RotateCcw, 
  Trash2, Info, Check, Globe, HelpCircle, HardDrive, Download 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SettingsPage() {
  const { settings, updateSettings, channels, playlists } = usePlayerStore();
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  
  // PWA installation state
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstallApp = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstallable(false);
      setDeferredPrompt(null);
    }
  };

  const triggerSuccess = (text: string) => {
    setSuccessMsg(text);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    updateSettings({ defaultVolume: val });
  };

  const handleToggleAutoplay = () => {
    updateSettings({ autoPlay: !settings.autoPlay });
    triggerSuccess('Autoplay setting updated!');
  };

  const handleToggleCorsProxy = () => {
    updateSettings({ useCorsProxy: !settings.useCorsProxy });
    triggerSuccess('CORS Proxy setting updated!');
  };

  const handleCorsProxyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateSettings({ corsProxy: e.target.value });
  };

  const handleQualityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateSettings({ qualityPreference: e.target.value });
    triggerSuccess('Playback quality priority saved!');
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateSettings({ language: e.target.value });
    triggerSuccess('Language configuration updated!');
  };

  const handleThemeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateSettings({ theme: e.target.value as 'dark' | 'light' });
    triggerSuccess('Theme preference updated!');
  };

  const resetAllData = () => {
    if (confirm('CAUTION: This will delete ALL imported playlists, channels, favorites, and watch history from this browser. This cannot be undone. Proceed?')) {
      localStorage.clear();
      triggerSuccess('All player database metrics wiped! Reloading...');
      setTimeout(() => {
        window.location.href = '/';
      }, 1500);
    }
  };

  // Estimate localStorage usage
  const getStorageSize = () => {
    if (typeof window === 'undefined') return '0 KB';
    let total = 0;
    for (const key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        total += ((localStorage[key] || '').length + key.length) * 2;
      }
    }
    return `${(total / 1024).toFixed(2)} KB`;
  };

  return (
    <div className="px-4 md:px-8 py-6 space-y-6 pb-24 md:pb-12 max-w-4xl">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-blue-950/20 border border-brand-secondary/20 flex items-center justify-center text-brand-secondary">
          <Settings className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Application Settings</h2>
          <p className="text-xs text-gray-400">Configure playback quality, autoplay parameters, and interface configurations</p>
        </div>
      </div>

      {/* Success notification banner */}
      <AnimatePresence>
        {successMsg && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3 bg-emerald-950/30 border border-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-xl flex items-center gap-2"
          >
            <Check className="w-4 h-4" /> {successMsg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Core preferences column */}
        <div className="md:col-span-2 space-y-6">
          {/* Player controls preference */}
          <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-5">
            <h3 className="text-white font-bold text-sm flex items-center gap-2 border-b border-white/5 pb-3">
              <Sliders className="w-4.5 h-4.5 text-brand-primary" /> Player & Playback Preferences
            </h3>

            {/* Volume */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-gray-300">Default Stream Volume</span>
                <span className="text-gray-400">{Math.round(settings.defaultVolume * 100)}%</span>
              </div>
              <div className="flex items-center gap-3">
                <Volume2 className="w-4 h-4 text-gray-400" />
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={settings.defaultVolume}
                  onChange={handleVolumeChange}
                  className="flex-1 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-primary"
                />
              </div>
            </div>

            {/* Autoplay toggling */}
            <div className="flex items-center justify-between py-1.5 border-t border-white/5 pt-4">
              <div>
                <span className="text-xs font-semibold text-gray-300 block">Auto-Play Live Feeds</span>
                <span className="text-[10px] text-gray-500">Play channels immediately when selected</span>
              </div>
              <button
                onClick={handleToggleAutoplay}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition duration-200 focus:outline-none cursor-pointer ${
                  settings.autoPlay ? 'bg-brand-primary' : 'bg-gray-800'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition duration-200 ${
                    settings.autoPlay ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Quality preference select */}
            <div className="flex items-center justify-between py-1.5 border-t border-white/5 pt-4">
              <div>
                <span className="text-xs font-semibold text-gray-300 block">Default Quality priority</span>
                <span className="text-[10px] text-gray-500">Pick preferred quality levels if available</span>
              </div>
              <select
                value={settings.qualityPreference}
                onChange={handleQualityChange}
                className="h-8 px-2 text-xs rounded-lg bg-black text-gray-300 border border-white/10 focus:outline-none cursor-pointer"
              >
                <option value="auto">Auto (Adaptive)</option>
                <option value="1080">1080p (FHD)</option>
                <option value="720">720p (HD)</option>
                <option value="480">480p (SD)</option>
                <option value="360">360p</option>
              </select>
            </div>

            {/* CORS Proxy toggle */}
            <div className="flex flex-col border-t border-white/5 pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-gray-300 block">Enable CORS Proxy Helper</span>
                  <span className="text-[10px] text-gray-500">Route streams through proxy to bypass browser Cross-Origin blocks</span>
                </div>
                <button
                  type="button"
                  onClick={handleToggleCorsProxy}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition duration-200 focus:outline-none cursor-pointer ${
                    settings.useCorsProxy ? 'bg-brand-primary' : 'bg-gray-800'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition duration-200 ${
                      settings.useCorsProxy ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {settings.useCorsProxy && (
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-semibold text-gray-400">Proxy Endpoint URL</label>
                  <input
                    type="url"
                    value={settings.corsProxy}
                    onChange={handleCorsProxyChange}
                    placeholder="https://cors-proxy.cooks.fyi/"
                    className="w-full h-8 px-3.5 rounded-lg text-xs text-white glass-input"
                  />
                  <p className="text-[9px] text-gray-500">
                    Prepend this URL to stream requests. Note: public proxies may have bandwidth limits.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Interface options */}
          <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-5">
            <h3 className="text-white font-bold text-sm flex items-center gap-2 border-b border-white/5 pb-3">
              <Monitor className="w-4.5 h-4.5 text-brand-secondary" /> Interface & Customization
            </h3>

            {/* Theme selection */}
            <div className="flex items-center justify-between py-1.5">
              <div>
                <span className="text-xs font-semibold text-gray-300 block">Visual UI Theme</span>
                <span className="text-[10px] text-gray-500">Toggle between Dark and Light appearances</span>
              </div>
              <select
                value={settings.theme}
                onChange={handleThemeChange}
                className="h-8 px-2 text-xs rounded-lg bg-black text-gray-300 border border-white/10 focus:outline-none cursor-pointer"
              >
                <option value="dark">Extreme Dark (Glassmorphic)</option>
                <option value="light">Classic Light Theme</option>
              </select>
            </div>

            {/* Language selector */}
            <div className="flex items-center justify-between py-1.5 border-t border-white/5 pt-4">
              <div>
                <span className="text-xs font-semibold text-gray-300 block">System Language</span>
                <span className="text-[10px] text-gray-500">Set application language translations</span>
              </div>
              <select
                value={settings.language}
                onChange={handleLanguageChange}
                className="h-8 px-2 text-xs rounded-lg bg-black text-gray-300 border border-white/10 focus:outline-none cursor-pointer"
              >
                <option value="en">English (US)</option>
                <option value="es">Español (ES)</option>
                <option value="fr">Français (FR)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Diagnostic & installation details */}
        <div className="space-y-6">
          {/* PWA Section */}
          {isInstallable && (
            <div className="glass-panel rounded-2xl p-5 border border-brand-primary/20 bg-emerald-950/10 space-y-3">
              <h4 className="text-white font-bold text-xs flex items-center gap-1.5">
                <Download className="w-4 h-4 text-brand-primary" /> Install StreamHub Live
              </h4>
              <p className="text-[10px] text-gray-400 leading-relaxed">
                Add StreamHub Live directly to your homescreen. Works offline for interface caching and launches as a standalone app.
              </p>
              <button
                onClick={handleInstallApp}
                className="w-full h-8 bg-brand-primary text-black font-bold text-xs rounded-lg shadow-lg shadow-brand-primary/10 transition cursor-pointer"
              >
                Install Native Application
              </button>
            </div>
          )}

          {/* Database stats */}
          <div className="glass-panel rounded-2xl p-5 border border-white/5 space-y-4">
            <h4 className="text-white font-bold text-xs flex items-center gap-1.5">
              <HardDrive className="w-4 h-4 text-brand-secondary" /> Local Database Status
            </h4>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[10px] font-semibold text-gray-400">
                <span>Total Playlists</span>
                <span className="text-white">{playlists.length}</span>
              </div>
              <div className="flex items-center justify-between text-[10px] font-semibold text-gray-400">
                <span>Total Stream Records</span>
                <span className="text-white">{channels.length}</span>
              </div>
              <div className="flex items-center justify-between text-[10px] font-semibold text-gray-400 border-b border-white/5 pb-2.5">
                <span>LocalStorage Cache Size</span>
                <span className="text-white">{getStorageSize()}</span>
              </div>
              <button
                onClick={resetAllData}
                className="w-full h-8 bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 hover:text-white rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Wipe Local Databases
              </button>
            </div>
          </div>

          {/* Platform Info */}
          <div className="glass-panel rounded-2xl p-5 border border-white/5 text-[10px] text-gray-400 space-y-2">
            <h4 className="text-white font-bold text-xs flex items-center gap-1.5">
              <Info className="w-4 h-4 text-brand-accent" /> Platform Disclaimers
            </h4>
            <p className="leading-relaxed">
              StreamHub Live is a generic HLS media client. We do not host, broadcast, or verify any stream URLs loaded into this client.
            </p>
            <p className="leading-relaxed font-semibold">
              Please use only legally authorized playlists and feeds.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
