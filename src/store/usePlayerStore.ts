import { create } from 'zustand';

export interface Playlist {
  id: string;
  name: string;
  url?: string;
  channelsCount: number;
  importedAt: number;
}

export interface Channel {
  id: string;
  name: string;
  url: string;
  logo?: string;
  category?: string;
  playlistId?: string;
  isCustom?: boolean;
}

export interface PlayerSettings {
  theme: 'dark' | 'light';
  autoPlay: boolean;
  defaultVolume: number;
  qualityPreference: string;
  language: string;
  useCorsProxy: boolean;
  corsProxy: string;
}

interface PlayerState {
  playlists: Playlist[];
  channels: Channel[];
  favorites: string[];
  recentlyWatched: string[];
  activeChannel: Channel | null;
  searchQuery: string;
  selectedCategory: string;
  settings: PlayerSettings;
  isHydrated: boolean;
  
  // Actions
  hydrateStore: () => void;
  addPlaylist: (playlist: Playlist, newChannels: Channel[]) => void;
  deletePlaylist: (playlistId: string) => void;
  addChannel: (channel: Channel) => void;
  editChannel: (channel: Channel) => void;
  deleteChannel: (channelId: string) => void;
  toggleFavorite: (channelId: string) => void;
  addToRecentlyWatched: (channelId: string) => void;
  setActiveChannel: (channel: Channel | null) => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  updateSettings: (settings: Partial<PlayerSettings>) => void;
}

const DEFAULT_SETTINGS: PlayerSettings = {
  theme: 'dark',
  autoPlay: true,
  defaultVolume: 0.7,
  qualityPreference: 'auto',
  language: 'en',
  useCorsProxy: false,
  corsProxy: 'https://cors-proxy.cooks.fyi/',
};

export const usePlayerStore = create<PlayerState>((set, get) => ({
  playlists: [],
  channels: [],
  favorites: [],
  recentlyWatched: [],
  activeChannel: null,
  searchQuery: '',
  selectedCategory: 'All',
  settings: DEFAULT_SETTINGS,
  isHydrated: false,

  hydrateStore: () => {
    if (typeof window === 'undefined') return;
    try {
      const playlists = JSON.parse(localStorage.getItem('sh_playlists') || '[]');
      const channels = JSON.parse(localStorage.getItem('sh_channels') || '[]');
      const favorites = JSON.parse(localStorage.getItem('sh_favorites') || '[]');
      const recentlyWatched = JSON.parse(localStorage.getItem('sh_recently_watched') || '[]');
      const settings = {
        ...DEFAULT_SETTINGS,
        ...JSON.parse(localStorage.getItem('sh_settings') || '{}'),
      };

      set({
        playlists,
        channels,
        favorites,
        recentlyWatched,
        settings,
        isHydrated: true,
      });

      // Synchronize document class list for theme
      if (settings.theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch (e) {
      console.error('Failed to hydrate player store', e);
      set({ isHydrated: true });
    }
  },

  addPlaylist: (playlist, newChannels) => {
    const playlists = [...get().playlists.filter(p => p.id !== playlist.id), playlist];
    // Keep custom channels and channels from other playlists
    const channels = [
      ...get().channels.filter(c => c.playlistId !== playlist.id),
      ...newChannels
    ];

    set({ playlists, channels });
    localStorage.setItem('sh_playlists', JSON.stringify(playlists));
    localStorage.setItem('sh_channels', JSON.stringify(channels));
  },

  deletePlaylist: (playlistId) => {
    const playlists = get().playlists.filter(p => p.id !== playlistId);
    const channels = get().channels.filter(c => c.playlistId !== playlistId);
    
    // Clear active channel if it belonged to this playlist
    const activeChannel = get().activeChannel;
    const newActiveChannel = activeChannel?.playlistId === playlistId ? null : activeChannel;

    set({ playlists, channels, activeChannel: newActiveChannel });
    localStorage.setItem('sh_playlists', JSON.stringify(playlists));
    localStorage.setItem('sh_channels', JSON.stringify(channels));
  },

  addChannel: (channel) => {
    const channels = [channel, ...get().channels];
    set({ channels });
    localStorage.setItem('sh_channels', JSON.stringify(channels));
  },

  editChannel: (updatedChannel) => {
    const channels = get().channels.map(c => c.id === updatedChannel.id ? updatedChannel : c);
    const activeChannel = get().activeChannel;
    const newActiveChannel = activeChannel?.id === updatedChannel.id ? updatedChannel : activeChannel;

    set({ channels, activeChannel: newActiveChannel });
    localStorage.setItem('sh_channels', JSON.stringify(channels));
  },

  deleteChannel: (channelId) => {
    const channels = get().channels.filter(c => c.id !== channelId);
    const favorites = get().favorites.filter(id => id !== channelId);
    const recentlyWatched = get().recentlyWatched.filter(id => id !== channelId);
    
    const activeChannel = get().activeChannel;
    const newActiveChannel = activeChannel?.id === channelId ? null : activeChannel;

    set({ channels, favorites, recentlyWatched, activeChannel: newActiveChannel });
    localStorage.setItem('sh_channels', JSON.stringify(channels));
    localStorage.setItem('sh_favorites', JSON.stringify(favorites));
    localStorage.setItem('sh_recently_watched', JSON.stringify(recentlyWatched));
  },

  toggleFavorite: (channelId) => {
    const favorites = get().favorites.includes(channelId)
      ? get().favorites.filter(id => id !== channelId)
      : [...get().favorites, channelId];

    set({ favorites });
    localStorage.setItem('sh_favorites', JSON.stringify(favorites));
  },

  addToRecentlyWatched: (channelId) => {
    // Bring to front, filter out duplicate, limit to 20
    const recentlyWatched = [
      channelId,
      ...get().recentlyWatched.filter(id => id !== channelId)
    ].slice(0, 20);

    set({ recentlyWatched });
    localStorage.setItem('sh_recently_watched', JSON.stringify(recentlyWatched));
  },

  setActiveChannel: (channel) => {
    set({ activeChannel: channel });
    if (channel) {
      get().addToRecentlyWatched(channel.id);
    }
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  setSelectedCategory: (category) => {
    set({ selectedCategory: category });
  },

  updateSettings: (newSettings) => {
    const settings = { ...get().settings, ...newSettings };
    set({ settings });
    localStorage.setItem('sh_settings', JSON.stringify(settings));

    // Synchronize document class list for theme
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  },
}));
