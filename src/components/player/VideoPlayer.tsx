'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { 
  Play, Pause, Volume2, VolumeX, Maximize, Minimize, Settings, 
  Tv, RefreshCw, Share2, Copy, Check, Info, HelpCircle
} from 'lucide-react';
import Hls from 'hls.js';
import { usePlayerStore, Channel } from '@/store/usePlayerStore';
import { motion, AnimatePresence } from 'framer-motion';

interface VideoPlayerProps {
  channel: Channel | null;
}

export default function VideoPlayer({ channel }: VideoPlayerProps) {
  const { settings, updateSettings } = usePlayerStore();
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);

  // Player state
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(settings.defaultVolume);
  const [isBuffering, setIsBuffering] = useState(false);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isPiPActive, setIsPiPActive] = useState(false);
  const [qualities, setQualities] = useState<string[]>([]);
  const [activeQuality, setActiveQuality] = useState(-1); // -1 = Auto
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Fade controls after inactivity
  const resetControlsTimeout = useCallback(() => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying && !showQualityMenu) {
        setShowControls(false);
      }
    }, 3500);
  }, [isPlaying, showQualityMenu]);

  useEffect(() => {
    const handleMouseMove = () => resetControlsTimeout();
    const container = containerRef.current;
    if (container) {
      container.addEventListener('mousemove', handleMouseMove);
    }
    return () => {
      if (container) {
        container.removeEventListener('mousemove', handleMouseMove);
      }
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, [resetControlsTimeout]);

  // Handle stream initialization & cleanup
  const loadStream = useCallback((streamUrl: string) => {
    if (!videoRef.current) return;
    
    // Reset state
    setPlaybackError(null);
    setIsBuffering(true);
    setQualities([]);
    setActiveQuality(-1);
    setIsPlaying(false);

    // Destroy existing hls instance
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const video = videoRef.current;
    
    // Prepend CORS proxy if enabled and not already proxied
    const finalUrl = settings.useCorsProxy && !streamUrl.startsWith(settings.corsProxy)
      ? `${settings.corsProxy}${streamUrl}`
      : streamUrl;

    // Check HLS support
    if (Hls.isSupported()) {
      const hls = new Hls({
        maxMaxBufferLength: 10,
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 30,
      });
      hlsRef.current = hls;

      hls.loadSource(finalUrl);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, (_, data) => {
        setIsBuffering(false);
        const levels = hls.levels.map((level, idx) => {
          return level.height ? `${level.height}p` : `Level ${idx + 1}`;
        });
        setQualities(['Auto', ...levels]);
        
        if (settings.autoPlay) {
          video.play()
            .then(() => setIsPlaying(true))
            .catch(() => setIsPlaying(false));
        }
      });

      // Handle errors
      hls.on(Hls.Events.ERROR, (_, data) => {
        console.error('HLS error:', data);
        if (data.fatal) {
          setIsBuffering(false);
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              // Try to recover network error
              if (retryCount < 3) {
                setRetryCount(prev => prev + 1);
                setPlaybackError(`Network issue (often CORS blocked). Retrying (${retryCount + 1}/3)...`);
                hls.startLoad();
              } else {
                setPlaybackError('Failed to load stream (Network Error). This stream is likely CORS blocked. Enable the CORS Proxy in settings to bypass this restrictions.');
              }
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              // Try to recover media error
              hls.recoverMediaError();
              break;
            default:
              setPlaybackError('Stream failed to load. The stream may be offline or blocked by browser security (CORS).');
              break;
          }
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      // Native iOS Safari support
      video.src = finalUrl;
      video.addEventListener('loadedmetadata', () => {
        setIsBuffering(false);
        if (settings.autoPlay) {
          video.play()
            .then(() => setIsPlaying(true))
            .catch(() => setIsPlaying(false));
        }
      });
      video.addEventListener('error', () => {
        setPlaybackError('Failed to load stream natively. Check if stream URL is active and supports CORS.');
        setIsBuffering(false);
      });
    } else {
      setPlaybackError('Your browser does not support HLS streaming.');
      setIsBuffering(false);
    }
  }, [settings.autoPlay, retryCount]);

  useEffect(() => {
    if (channel?.url) {
      setRetryCount(0);
      loadStream(channel.url);
    }
    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [channel, loadStream]);

  // Sync state to video element events
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onWaiting = () => setIsBuffering(true);
    const onPlaying = () => setIsBuffering(false);
    const onVolumeChange = () => {
      setVolume(video.volume);
      setIsMuted(video.muted);
    };

    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('waiting', onWaiting);
    video.addEventListener('playing', onPlaying);
    video.addEventListener('volumechange', onVolumeChange);

    return () => {
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('waiting', onWaiting);
      video.removeEventListener('playing', onPlaying);
      video.removeEventListener('volumechange', onVolumeChange);
    };
  }, []);

  // Update volume in video tag and save settings
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
    }
    updateSettings({ defaultVolume: val });
  };

  const toggleMute = () => {
    if (videoRef.current) {
      const targetMute = !isMuted;
      videoRef.current.muted = targetMute;
      setIsMuted(targetMute);
    }
  };

  const togglePlay = () => {
    if (!videoRef.current || playbackError) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(() => {});
    }
    resetControlsTimeout();
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch(err => {
        console.error('Error entering fullscreen:', err);
      });
    } else {
      document.exitFullscreen().then(() => {
        setIsFullscreen(false);
      });
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const togglePiP = async () => {
    if (!videoRef.current) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        setIsPiPActive(false);
      } else {
        await videoRef.current.requestPictureInPicture();
        setIsPiPActive(true);
      }
    } catch (e) {
      console.error('PiP failed', e);
    }
  };

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is writing in input or textarea
      if (
        document.activeElement?.tagName === 'INPUT' || 
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      switch (e.key.toLowerCase()) {
        case ' ':
          e.preventDefault();
          togglePlay();
          break;
        case 'm':
          toggleMute();
          break;
        case 'f':
          toggleFullscreen();
          break;
        case 'p':
          togglePiP();
          break;
        case 'arrowup':
          e.preventDefault();
          if (videoRef.current) {
            const newVol = Math.min(1, videoRef.current.volume + 0.05);
            videoRef.current.volume = newVol;
          }
          break;
        case 'arrowdown':
          e.preventDefault();
          if (videoRef.current) {
            const newVol = Math.max(0, videoRef.current.volume - 0.05);
            videoRef.current.volume = newVol;
          }
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, isMuted, isFullscreen, playbackError]);

  const selectQuality = (idx: number) => {
    if (hlsRef.current) {
      hlsRef.current.currentLevel = idx - 1; // -1 for Auto, 0+ for levels
      setActiveQuality(idx - 1);
    }
    setShowQualityMenu(false);
  };

  const copyUrl = () => {
    if (!channel?.url) return;
    navigator.clipboard.writeText(channel.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareChannel = () => {
    if (!channel) return;
    const shareUrl = `${window.location.origin}/live?channel=${encodeURIComponent(channel.id)}`;
    navigator.clipboard.writeText(shareUrl);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  return (
    <div 
      ref={containerRef}
      className={`relative group overflow-hidden rounded-2xl border border-glass-border bg-black aspect-video flex items-center justify-center ${
        isFullscreen ? 'w-screen h-screen rounded-none border-none' : 'w-full shadow-2xl'
      }`}
    >
      {/* Video Node */}
      <video
        ref={videoRef}
        className="w-full h-full object-contain cursor-pointer"
        onClick={togglePlay}
        playsInline
      />

      {/* Buffering Spinner */}
      <AnimatePresence>
        {isBuffering && !playbackError && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm pointer-events-none"
          >
            <div className="relative w-16 h-16">
              <div className="w-16 h-16 rounded-full border-4 border-brand-primary/20 border-t-brand-primary animate-spin" />
              <Tv className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-brand-primary w-6 h-6 animate-pulse" />
            </div>
            <span className="mt-4 text-sm font-medium text-gray-300">Loading live stream...</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error View */}
      <AnimatePresence>
        {playbackError && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-black/85 backdrop-blur-md px-6 text-center z-10"
          >
            <div className="w-14 h-14 rounded-full bg-red-950/50 border border-red-500/30 flex items-center justify-center text-red-500 mb-4 animate-bounce">
              <HelpCircle className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Stream Playback Failed</h3>
            <p className="text-gray-400 text-sm max-w-md mb-6">{playbackError}</p>
            <button
              onClick={() => channel?.url && loadStream(channel.url)}
              className="flex items-center gap-2 px-5 py-2.5 bg-brand-primary hover:bg-brand-primary/90 text-black font-semibold rounded-xl transition duration-200"
            >
              <RefreshCw className="w-4 h-4" /> Retry Connection
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Glassmorphic Playback Control Overlay */}
      <AnimatePresence>
        {showControls && channel && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-black/80 via-transparent to-black/60 p-4 z-10 pointer-events-none"
          >
            {/* Top Bar Info */}
            <div className="flex items-center justify-between w-full pointer-events-auto">
              <div className="flex items-center gap-3">
                {channel.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img 
                    src={channel.logo} 
                    alt={channel.name} 
                    className="w-10 h-10 object-contain rounded-lg bg-gray-900 border border-white/10 p-1 flex-shrink-0"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=128&h=128&fit=crop';
                    }}
                  />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-emerald-950/40 border border-brand-primary/20 flex items-center justify-center text-brand-primary font-bold">
                    {channel.name[0]}
                  </div>
                )}
                <div>
                  <h4 className="text-white font-medium text-nowrap-ellipsis max-w-[250px] md:max-w-[450px]">
                    {channel.name}
                  </h4>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="flex h-2 w-2 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                    </span>
                    <span className="text-red-500 font-bold text-xs uppercase tracking-wider">Live</span>
                    <span className="text-gray-400 text-xs">•</span>
                    <span className="text-gray-400 text-xs bg-white/10 px-1.5 py-0.5 rounded">
                      {channel.category || 'General'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Utility buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={shareChannel}
                  title="Share channel stream"
                  className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-white/10 transition"
                >
                  {copiedShare ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
                </button>
                <button
                  onClick={copyUrl}
                  title="Copy stream URL"
                  className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-white/10 transition"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Middle Play Button Indicator */}
            <div className="flex items-center justify-center w-full grow pointer-events-none">
              <motion.button 
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.95 }}
                onClick={togglePlay}
                className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-auto shadow-2xl"
              >
                {isPlaying ? <Pause className="w-8 h-8 fill-white" /> : <Play className="w-8 h-8 fill-white translate-x-0.5" />}
              </motion.button>
            </div>

            {/* Bottom Controls Bar */}
            <div className="flex items-center justify-between w-full glass-panel rounded-xl p-3 border border-white/5 pointer-events-auto">
              <div className="flex items-center gap-4">
                {/* Play/Pause toggle */}
                <button 
                  onClick={togglePlay}
                  className="text-gray-300 hover:text-white transition"
                >
                  {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
                </button>

                {/* Volume section */}
                <div className="flex items-center gap-2 group/volume">
                  <button 
                    onClick={toggleMute}
                    className="text-gray-300 hover:text-white transition"
                  >
                    {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeChange}
                    className="w-16 md:w-24 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-brand-primary"
                  />
                </div>
              </div>

              {/* Player size settings */}
              <div className="flex items-center gap-3.5 relative">
                {/* Quality selector */}
                {qualities.length > 1 && (
                  <div className="relative">
                    <button
                      onClick={() => setShowQualityMenu(!showQualityMenu)}
                      className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-white/10 transition"
                    >
                      <Settings className="w-3.5 h-3.5" />
                      {activeQuality === -1 ? 'Auto' : qualities[activeQuality + 1]}
                    </button>
                    {showQualityMenu && (
                      <div className="absolute bottom-full right-0 mb-2 w-28 bg-gray-950/90 backdrop-blur-md border border-white/10 rounded-lg p-1 flex flex-col gap-0.5 z-20 shadow-xl">
                        {qualities.map((q, idx) => (
                          <button
                            key={idx}
                            onClick={() => selectQuality(idx)}
                            className={`w-full text-left text-xs px-2.5 py-1.5 rounded-md transition ${
                              (idx === 0 && activeQuality === -1) || (idx - 1 === activeQuality)
                                ? 'bg-brand-primary text-black font-semibold'
                                : 'text-gray-300 hover:bg-white/5 hover:text-white'
                            }`}
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Picture in picture */}
                <button
                  onClick={togglePiP}
                  title="Picture in Picture"
                  className="text-gray-300 hover:text-white transition"
                >
                  <Tv className="w-5 h-5" />
                </button>

                {/* Fullscreen */}
                <button
                  onClick={toggleFullscreen}
                  title="Toggle Fullscreen"
                  className="text-gray-300 hover:text-white transition"
                >
                  {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Keyboard instructions tooltip for first play */}
      {!channel && (
        <div className="text-center p-6 text-gray-400">
          <Tv className="w-16 h-16 text-brand-primary/40 mx-auto mb-4 animate-pulse" />
          <p className="text-white font-medium mb-1">No Channel Selected</p>
          <p className="text-xs max-w-sm">Select a channel from the dashboard or sidebar to start streaming.</p>
        </div>
      )}
    </div>
  );
}
