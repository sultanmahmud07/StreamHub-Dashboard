'use client';

import React, { useState } from 'react';
import { Play, Heart, Trash2, Edit, Copy, Check, MoreVertical, ExternalLink } from 'lucide-react';
import { Channel, usePlayerStore } from '../../store/usePlayerStore';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

interface ChannelCardProps {
  channel: Channel;
}

export default function ChannelCard({ channel }: ChannelCardProps) {
  const router = useRouter();
  const { toggleFavorite, favorites, deleteChannel, editChannel, setActiveChannel } = usePlayerStore();
  
  const [copied, setCopied] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // Edit form state
  const [editName, setEditName] = useState(channel.name);
  const [editUrl, setEditUrl] = useState(channel.url);
  const [editCategory, setEditCategory] = useState(channel.category || 'General');
  const [editLogo, setEditLogo] = useState(channel.logo || '');

  const isFavorite = favorites.includes(channel.id);

  const handlePlay = () => {
    setActiveChannel(channel);
    router.push('/live');
  };

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(channel.url);
    setCopied(true);
    setShowMenu(false);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(channel.id);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Are you sure you want to delete "${channel.name}"?`)) {
      deleteChannel(channel.id);
      setShowMenu(false);
    }
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    editChannel({
      ...channel,
      name: editName,
      url: editUrl,
      category: editCategory,
      logo: editLogo || undefined
    });
    setIsEditing(false);
  };

  return (
    <>
      <motion.div 
        layout
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.25 }}
        className="group relative flex flex-col glass-card glass-card-hover rounded-2xl overflow-hidden aspect-video cursor-pointer select-none"
        onClick={handlePlay}
      >
        {/* Card Logo background area */}
        <div className="relative flex-1 bg-gradient-to-b from-gray-900/40 to-gray-950/80 flex items-center justify-center p-6 min-h-[110px]">
          {channel.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img 
              src={channel.logo} 
              alt={channel.name} 
              className="max-h-16 max-w-full object-contain filter drop-shadow-lg transition-transform duration-300 group-hover:scale-110"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '';
                (e.target as HTMLImageElement).className = 'hidden';
              }}
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-emerald-950/20 border border-brand-primary/10 flex items-center justify-center text-brand-primary font-bold text-2xl group-hover:scale-110 transition duration-300">
              {channel.name[0]}
            </div>
          )}

          {/* Hover Play Button Overlay */}
          <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-300">
            <div className="w-12 h-12 rounded-full bg-brand-primary flex items-center justify-center text-black shadow-lg shadow-brand-primary/20 transform translate-y-3 group-hover:translate-y-0 transition-transform duration-300 font-semibold">
              <Play className="w-5 h-5 fill-black text-black translate-x-0.5" />
            </div>
          </div>

          {/* Quick Favorite Heart on Card top-left */}
          <button
            onClick={handleToggleFavorite}
            className={`absolute top-3 left-3 p-2 rounded-xl border backdrop-blur-md transition-all duration-200 ${
              isFavorite 
                ? 'bg-red-500/10 border-red-500/20 text-red-500' 
                : 'bg-white/5 border-white/10 text-gray-400 hover:text-white hover:bg-white/10 opacity-0 group-hover:opacity-100'
            }`}
            title={isFavorite ? "Remove from favorites" : "Add to favorites"}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-red-500' : ''}`} />
          </button>

          {/* More Action Dot button top-right */}
          <div className="absolute top-3 right-3">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 transition opacity-0 group-hover:opacity-100"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {/* Dropdown Options */}
            <AnimatePresence>
              {showMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={(e) => { e.stopPropagation(); setShowMenu(false); }} />
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    className="absolute right-0 mt-1.5 w-44 bg-gray-950/95 border border-white/10 rounded-xl p-1.5 z-20 shadow-2xl backdrop-blur-lg"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={handleCopy}
                      className="w-full text-left text-xs text-gray-300 hover:text-white hover:bg-white/5 px-2.5 py-2 rounded-lg flex items-center gap-2"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy Stream URL
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsEditing(true);
                        setShowMenu(false);
                      }}
                      className="w-full text-left text-xs text-gray-300 hover:text-white hover:bg-white/5 px-2.5 py-2 rounded-lg flex items-center gap-2"
                    >
                      <Edit className="w-3.5 h-3.5" /> Edit Channel
                    </button>
                    <div className="my-1 border-t border-white/5" />
                    <button
                      onClick={handleDelete}
                      className="w-full text-left text-xs text-red-400 hover:text-red-300 hover:bg-red-950/25 px-2.5 py-2 rounded-lg flex items-center gap-2"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete Channel
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Card Footer detail info */}
        <div className="px-4 py-3 bg-gray-950/90 border-t border-white/5 flex flex-col">
          <span className="text-white text-xs font-semibold text-nowrap-ellipsis">{channel.name}</span>
          <span className="text-[10px] text-gray-400 text-nowrap-ellipsis mt-0.5">
            {channel.category || 'General'}
          </span>
        </div>
      </motion.div>

      {/* Editing Dialog Modal */}
      <AnimatePresence>
        {isEditing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-gray-950 border border-white/10 rounded-2xl p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold text-white mb-4">Edit Channel Profile</h3>
              <form onSubmit={handleSaveEdit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5">Channel Name</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl text-sm text-white glass-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5">Stream URL (.m3u8)</label>
                  <input
                    type="url"
                    required
                    value={editUrl}
                    onChange={(e) => setEditUrl(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl text-sm text-white glass-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5">Category</label>
                  <input
                    type="text"
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl text-sm text-white glass-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5">Logo URL (Optional)</label>
                  <input
                    type="url"
                    value={editLogo}
                    onChange={(e) => setEditLogo(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl text-sm text-white glass-input"
                    placeholder="https://example.com/logo.png"
                  />
                </div>
                <div className="flex items-center justify-end gap-3.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold border border-white/10 text-gray-400 hover:text-white hover:bg-white/5"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-brand-primary text-black font-semibold rounded-xl text-sm hover:bg-brand-primary/90 transition duration-200"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
