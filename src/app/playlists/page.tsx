'use client';

import React, { useState, useRef } from 'react';
import { usePlayerStore, Playlist, Channel } from '@/store/usePlayerStore';
import { parseM3UPlaylist, exportToM3U } from '@/lib/m3uParser';
import { 
  FolderClosed, Upload, Link2, Plus, Download, Trash2, Calendar, 
  Layers, Settings, AlertCircle, FileText, CheckCircle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PlaylistPage() {
  const { playlists, channels, addPlaylist, deletePlaylist, addChannel } = usePlayerStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // View states
  const [playlistName, setPlaylistName] = useState('');
  const [playlistUrl, setPlaylistUrl] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Manual channel form state
  const [showAddCustom, setShowAddCustom] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [customCategory, setCustomCategory] = useState('Custom Streams');
  const [customLogo, setCustomLogo] = useState('');

  const triggerMessage = (type: 'success' | 'error', text: string) => {
    setMsg({ type, text });
    setTimeout(() => setMsg(null), 5500);
  };

  // Handle M3U file upload
  const processM3UText = (text: string, name: string) => {
    try {
      const playlistId = `pl-${Date.now()}`;
      const parsedChannels = parseM3UPlaylist(text, playlistId);
      
      if (parsedChannels.length === 0) {
        triggerMessage('error', 'The file did not contain any valid IPTV/HLS stream channels.');
        return;
      }

      addPlaylist({
        id: playlistId,
        name: name || `Playlist ${playlists.length + 1}`,
        channelsCount: parsedChannels.length,
        importedAt: Date.now()
      }, parsedChannels);

      triggerMessage('success', `Successfully loaded playlist "${name}" with ${parsedChannels.length} channels!`);
      setPlaylistName('');
    } catch (e) {
      console.error(e);
      triggerMessage('error', 'Failed to parse M3U file. Ensure it is formatted correctly.');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      processM3UText(text, playlistName || file.name.replace(/\.[^/.]+$/, ""));
      setIsLoading(false);
    };
    reader.onerror = () => {
      triggerMessage('error', 'Could not read file.');
      setIsLoading(false);
    };
    reader.readAsText(file);
  };

  // Drag and drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      setIsLoading(true);
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        processM3UText(text, playlistName || file.name.replace(/\.[^/.]+$/, ""));
        setIsLoading(false);
      };
      reader.readAsText(file);
    }
  };

  const handleLoadSportsM3U = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/sports.m3u');
      if (!response.ok) throw new Error('Could not fetch /sports.m3u');
      const text = await response.text();
      processM3UText(text, 'Sports Playlist Feeds');
    } catch (err) {
      console.error(err);
      triggerMessage('error', 'Failed to load public/sports.m3u. Make sure the file exists in the public directory.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Pasted M3U URL
  const handleFetchPlaylist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!playlistUrl) return;

    setIsLoading(true);
    try {
      const response = await fetch(playlistUrl);
      if (!response.ok) throw new Error('Network response was not ok');
      const text = await response.text();
      processM3UText(text, playlistName || `Remote Playlist ${playlists.length + 1}`);
      setPlaylistUrl('');
    } catch (err) {
      console.error(err);
      triggerMessage('error', 'CORS restriction or network error. If direct pasting fails due to browser safety, download the M3U file locally and drag-and-drop it here instead.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Manual Custom Stream Adding
  const handleAddCustomChannel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName || !customUrl) return;

    const channelId = `custom-${Date.now()}`;
    addChannel({
      id: channelId,
      name: customName,
      url: customUrl,
      category: customCategory || 'Custom Streams',
      logo: customLogo || undefined,
      playlistId: 'custom',
      isCustom: true
    });

    // Also verify if the "custom" playlist is in lists
    const customPl = playlists.find(p => p.id === 'custom');
    if (!customPl) {
      addPlaylist({
        id: 'custom',
        name: 'User Custom Streams',
        channelsCount: 1,
        importedAt: Date.now()
      }, []);
    }

    triggerMessage('success', `Added custom stream "${customName}" to your channels library!`);
    setCustomName('');
    setCustomUrl('');
    setCustomLogo('');
    setShowAddCustom(false);
  };

  // Handle exporting channels
  const handleExportPlaylist = () => {
    if (channels.length === 0) {
      triggerMessage('error', 'No channels in your library to export.');
      return;
    }
    const m3uContent = exportToM3U(channels);
    const blob = new Blob([m3uContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `streamhub_playlist_${Date.now()}.m3u`;
    link.click();
    URL.revokeObjectURL(url);
    triggerMessage('success', 'M3U playlist file exported successfully!');
  };

  return (
    <div className="px-4 md:px-8 py-6 space-y-6 pb-24 md:pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-950/20 border border-brand-primary/20 flex items-center justify-center text-brand-primary">
            <FolderClosed className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Playlist Manager</h2>
            <p className="text-xs text-gray-400">Import and configure your live streaming playlists</p>
          </div>
        </div>

        {channels.length > 0 && (
          <button
            onClick={handleExportPlaylist}
            className="flex items-center gap-2 h-10 px-4 rounded-xl text-xs font-bold bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-white/10 transition cursor-pointer self-start sm:self-auto"
          >
            <Download className="w-4 h-4" /> Export Playlist (.m3u)
          </button>
        )}
      </div>

      {/* Messages */}
      <AnimatePresence>
        {msg && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-4 rounded-2xl text-xs font-medium border flex items-start gap-3 max-w-2xl ${
              msg.type === 'success' 
                ? 'bg-emerald-950/30 border-emerald-500/20 text-emerald-400' 
                : 'bg-red-950/30 border-red-500/20 text-red-400'
            }`}
          >
            {msg.type === 'success' ? <CheckCircle className="w-4.5 h-4.5 flex-shrink-0" /> : <AlertCircle className="w-4.5 h-4.5 flex-shrink-0" />}
            <span>{msg.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Add/Import options */}
        <div className="lg:col-span-2 space-y-6">
          {/* M3U Importer */}
          <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-4">
            <h3 className="text-white font-bold text-sm flex items-center gap-2">
              <Upload className="w-4.5 h-4.5 text-brand-primary" /> Import M3U Playlist File
            </h3>

            <div className="space-y-3">
              <label className="block text-xs font-semibold text-gray-400">Custom Playlist Name (Optional)</label>
              <input
                type="text"
                placeholder="e.g. My Favorite News channels"
                value={playlistName}
                onChange={(e) => setPlaylistName(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl text-sm text-white glass-input"
              />
            </div>

            {/* Drag & Drop File Container */}
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition select-none flex flex-col items-center justify-center space-y-3 ${
                dragActive 
                  ? 'border-brand-primary bg-brand-primary/5' 
                  : 'border-white/10 bg-black/20 hover:bg-black/35 hover:border-white/20'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".m3u,.m3u8,.txt"
                className="hidden"
                onChange={handleFileUpload}
              />
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-gray-400">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">
                  {isLoading ? 'Reading Playlist File...' : 'Select or drop M3U playlist file'}
                </p>
                <p className="text-[10px] text-gray-500 mt-1">Accepts .m3u, .m3u8 or plain text format</p>
              </div>
            </div>

            {/* Premium direct import of the custom sports list */}
            <button
              type="button"
              disabled={isLoading}
              onClick={handleLoadSportsM3U}
              className="w-full h-10 bg-brand-primary hover:bg-brand-primary/90 text-black font-bold text-xs rounded-xl shadow-lg shadow-brand-primary/10 transition cursor-pointer flex items-center justify-center gap-2"
            >
              <Upload className="w-4 h-4 fill-current" /> Load the 120+ Sports Channels List (M3U)
            </button>

            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-white/5"></div>
              <span className="flex-shrink mx-4 text-gray-500 text-[10px] uppercase font-bold tracking-wider">or paste direct link</span>
              <div className="flex-grow border-t border-white/5"></div>
            </div>

            {/* URL past form */}
            <form onSubmit={handleFetchPlaylist} className="flex gap-2">
              <input
                type="url"
                required
                placeholder="https://example.com/playlist.m3u"
                value={playlistUrl}
                onChange={(e) => setPlaylistUrl(e.target.value)}
                className="flex-1 h-10 px-3.5 rounded-xl text-sm text-white glass-input"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="px-5 bg-white/5 border border-white/10 hover:bg-brand-primary hover:text-black hover:border-brand-primary text-gray-300 font-bold text-xs rounded-xl transition cursor-pointer flex-shrink-0"
              >
                Fetch Link
              </button>
            </form>
          </div>

          {/* Quick single Custom Stream Adder */}
          <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-bold text-sm flex items-center gap-2">
                <Plus className="w-4.5 h-4.5 text-brand-primary" /> Add Custom Stream Source
              </h3>
              <button
                onClick={() => setShowAddCustom(!showAddCustom)}
                className="text-xs text-brand-primary font-bold hover:underline"
              >
                {showAddCustom ? 'Collapse Form' : 'Expand Form'}
              </button>
            </div>

            {showAddCustom && (
              <form onSubmit={handleAddCustomChannel} className="space-y-4 pt-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-400 mb-1.5">Channel Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. NASA TV UHD"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-xl text-sm text-white glass-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-400 mb-1.5">Stream URL (.m3u8)</label>
                    <input
                      type="url"
                      required
                      placeholder="https://example.com/stream.m3u8"
                      value={customUrl}
                      onChange={(e) => setCustomUrl(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-xl text-sm text-white glass-input"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-400 mb-1.5">Group Category</label>
                    <input
                      type="text"
                      placeholder="e.g. Science"
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-xl text-sm text-white glass-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-400 mb-1.5">Logo Image URL (Optional)</label>
                    <input
                      type="url"
                      placeholder="https://example.com/logo.png"
                      value={customLogo}
                      onChange={(e) => setCustomLogo(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-xl text-sm text-white glass-input"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full h-10 bg-brand-primary text-black font-bold text-xs rounded-xl shadow-lg transition cursor-pointer"
                >
                  Save Stream Source
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right column: active playlists list */}
        <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-4 h-fit">
          <h3 className="text-white font-bold text-sm flex items-center gap-2">
            <Layers className="w-4.5 h-4.5 text-brand-secondary" /> Active Playlists
          </h3>

          {playlists.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              <FolderClosed className="w-8 h-8 opacity-30 mx-auto mb-2" />
              <p className="text-xs">No active playlists imported</p>
            </div>
          ) : (
            <div className="space-y-3">
              {playlists.map(playlist => (
                <div
                  key={playlist.id}
                  className="p-3.5 rounded-xl bg-black/35 border border-white/5 flex flex-col space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white text-nowrap-ellipsis max-w-[150px]">
                      {playlist.name}
                    </span>
                    <button
                      onClick={() => deletePlaylist(playlist.id)}
                      title="Delete playlist"
                      className="p-1.5 rounded-lg bg-red-950/20 border border-red-500/20 text-red-400 hover:text-white hover:bg-red-500/30 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-gray-500 font-semibold border-t border-white/5 pt-2">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(playlist.importedAt).toLocaleDateString()}
                    </span>
                    <span className="bg-white/5 px-2 py-0.5 rounded text-gray-400">
                      {playlist.channelsCount} channels
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
