import { Channel } from '../store/usePlayerStore';

/**
 * Parses a string content representing an M3U playlist.
 * @param content The M3U playlist file content
 * @param playlistId The ID of the playlist being imported
 * @returns Array of parsed channels
 */
export function parseM3UPlaylist(content: string, playlistId: string): Channel[] {
  const channels: Channel[] = [];
  const lines = content.split(/\r?\n/);
  
  let currentChannel: Partial<Channel> = {};
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    if (line.startsWith('#EXTINF:')) {
      // Parse info line
      // Example: #EXTINF:-1 tvg-id="NASA" tvg-logo="https://.." group-title="Science",NASA TV
      currentChannel = {
        playlistId,
        isCustom: false,
      };

      // Extract metadata attributes using key="value" pattern
      const attrRegex = /([a-zA-Z0-9_-]+)="([^"]*)"/g;
      let match;
      while ((match = attrRegex.exec(line)) !== null) {
        const key = match[1].toLowerCase();
        const value = match[2];
        
        if (key === 'tvg-logo' || key === 'logo') {
          currentChannel.logo = value;
        } else if (key === 'group-title' || key === 'group' || key === 'category') {
          currentChannel.category = value;
        }
      }

      // Extract the name (everything after the last comma)
      const commaIndex = line.lastIndexOf(',');
      if (commaIndex !== -1) {
        currentChannel.name = line.substring(commaIndex + 1).trim();
      } else {
        // Fallback name parsing
        currentChannel.name = `Channel ${channels.length + 1}`;
      }
    } else if (line.startsWith('http://') || line.startsWith('https://') || line.includes('.m3u8')) {
      // Found a URL, which corresponds to the current channel info
      if (currentChannel.name) {
        currentChannel.url = line;
        currentChannel.id = `${playlistId}-${channels.length}-${Date.now()}`;
        if (!currentChannel.category) {
          currentChannel.category = 'General';
        }
        channels.push(currentChannel as Channel);
        currentChannel = {}; // Reset for next channel
      }
    }
  }
  
  return channels;
}

/**
 * Converts channels array back into standard M3U string.
 */
export function exportToM3U(channels: Channel[]): string {
  let m3u = '#EXTM3U\n';
  channels.forEach(channel => {
    const group = channel.category ? ` group-title="${channel.category}"` : '';
    const logo = channel.logo ? ` tvg-logo="${channel.logo}"` : '';
    m3u += `#EXTINF:-1${group}${logo},${channel.name}\n${channel.url}\n`;
  });
  return m3u;
}

/**
 * Legally authorized, royalty-free test streams for instant platform preview.
 */
export const SAMPLE_CHANNELS: Channel[] = [
  {
    id: 'sample-nasa',
    name: 'NASA TV Public Stream',
    url: 'https://ntv1.nasatv.live/live/nasatv/playlist.m3u8',
    logo: 'https://www.nasa.gov/wp-content/themes/nasa-official/assets/images/nasa-logo.svg',
    category: 'Science & News',
    playlistId: 'sample',
    isCustom: false,
  },
  {
    id: 'sample-bein',
    name: 'beIN SPORTS XTRA',
    url: 'https://bein-xtra-bein.amagi.tv/playlist.m3u8',
    logo: 'https://i.ibb.co/HT49GPmB/XTRA-2.png',
    category: 'Sports',
    playlistId: 'sample',
    isCustom: false,
  },
  {
    id: 'sample-cbs-golazo',
    name: 'CBS Sports Golazo Network',
    url: 'https://proped3fhg87.airspace-cdn.cbsivideo.com/golazo-live-dai/master/golazo-live-dai.m3u8',
    logo: 'https://i.imgur.com/eMjutHS.png',
    category: 'Sports',
    playlistId: 'sample',
    isCustom: false,
  },
  {
    id: 'sample-dazn-combat',
    name: 'DAZN Combat (Rakuten)',
    url: 'https://dazn-combat-rakuten.amagi.tv/hls/amagi_hls_data_rakutenAA-dazn-combat-rakuten/CDN/master.m3u8',
    logo: 'https://i.postimg.cc/VsW3Jsrz/logo-DAZN-Combat.png',
    category: 'Sports',
    playlistId: 'sample',
    isCustom: false,
  },
  {
    id: 'sample-30a-golf',
    name: '30A Golf Kingdom',
    url: 'https://30a-tv.com/feeds/vidaa/golf.m3u8',
    logo: 'https://i.imgur.com/Lv53nh4.png',
    category: 'Sports',
    playlistId: 'sample',
    isCustom: false,
  },
  {
    id: 'sample-accdn',
    name: 'ACC Digital Network (ACCDN)',
    url: 'https://raycom-accdn-firetv.amagi.tv/playlist.m3u8',
    logo: 'https://i.imgur.com/V6Kaqha.png',
    category: 'Sports',
    playlistId: 'sample',
    isCustom: false,
  },
  {
    id: 'sample-bbb',
    name: 'Big Buck Bunny (Mux HLS Test)',
    url: 'https://test-streams.mux.dev/x36xhg7/x36xhg7.m3u8',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/c/c5/Big_Buck_Bunny_Logo.png',
    category: 'Entertainment',
    playlistId: 'sample',
    isCustom: false,
  },
  {
    id: 'sample-sintel',
    name: 'Sintel (Akamai Adaptive Test)',
    url: 'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8',
    logo: 'https://durian.blender.org/wp-content/themes/durian/images/logo.png',
    category: 'Movies',
    playlistId: 'sample',
    isCustom: false,
  },
  {
    id: 'sample-tos',
    name: 'Tears of Steel (Unified Stream)',
    url: 'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8',
    logo: 'https://mango.blender.org/wp-content/themes/mango/images/logo.png',
    category: 'Science Fiction',
    playlistId: 'sample',
    isCustom: false,
  },
  {
    id: 'sample-oceans',
    name: 'Oceans (JWPlayer Adaptive Test)',
    url: 'https://playertest.longtailvideo.com/adaptive/oceans/oceans.m3u8',
    logo: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=128&h=128&fit=crop',
    category: 'Nature',
    playlistId: 'sample',
    isCustom: false,
  }
];
