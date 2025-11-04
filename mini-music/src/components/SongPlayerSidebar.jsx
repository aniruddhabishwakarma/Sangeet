import { useEffect, useState, useRef } from 'react';
import ColorThief from 'colorthief';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { useMusic } from '../context/MusicContext';
import { useNavigate } from 'react-router-dom';

const SongPlayerSidebar = ({ song, token, player, deviceId, onNext }) => {
  const [isPaused, setIsPaused] = useState(true);
  const [volume, setVolume] = useState(0.7);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(1);
  const [bgGradient, setBgGradient] = useState('#1e1e2f');
  const imgRef = useRef(null);
  const progressBarRef = useRef(null);
  const navigate = useNavigate();
  console.log(song)

  const {
    lastPlayedUri,
    setLastPlayedUri,
    setDeviceId
  } = useMusic(); // ✅ from context

  useEffect(() => {
    if (!player || !deviceId || !song?.uri) return;

    // ✅ Prevent replay if already playing this song
    if (lastPlayedUri === song.uri) return;

    const playSong = async () => {
      try {
        console.log("🎵 Starting playback for:", song.title);
        console.log("🎵 Device ID:", deviceId);
        console.log("🎵 URI:", song.uri);

        // Step 1: Find our Web Player device by name (ID can change)
        const devicesResponse = await fetch('https://api.spotify.com/v1/me/player/devices', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const devicesData = await devicesResponse.json();

        // Find by name instead of ID (device ID changes on reconnect)
        const ourDevice = devicesData.devices.find(d => d.name === "My Player");

        console.log("🔍 All devices:", devicesData.devices.map(d => ({ name: d.name, id: d.id, active: d.is_active })));
        console.log("🔍 Our device status:", ourDevice);

        if (!ourDevice) {
          console.error("❌ Device 'My Player' not found in Spotify's device list!");
          console.error("💡 Try refreshing the page");
          return;
        }

        // Use the actual current device ID and update context
        const actualDeviceId = ourDevice.id;
        if (actualDeviceId !== deviceId) {
          console.log("⚠️ Device ID changed, updating context:", actualDeviceId);
          setDeviceId(actualDeviceId);
        }

        if (!ourDevice.is_active) {
          console.log("⚠️ Device is inactive, activating...");

          // Transfer playback to activate device (use actual device ID)
          const transferResponse = await fetch('https://api.spotify.com/v1/me/player', {
            method: 'PUT',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              device_ids: [actualDeviceId],
              play: true  // Start playing immediately
            }),
          });

          if (!transferResponse.ok && transferResponse.status !== 204) {
            console.error("❌ Failed to activate device:", transferResponse.status);
          }

          // Wait for device to activate
          await new Promise(resolve => setTimeout(resolve, 1500));
        }

        // Step 2: Now play the song (use actual device ID)
        const playResponse = await fetch(`https://api.spotify.com/v1/me/player/play?device_id=${actualDeviceId}`, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            uris: [song.uri],
            position_ms: 0
          }),
        });

        if (playResponse.ok || playResponse.status === 204) {
          console.log("✅ Playback started!");
          setLastPlayedUri(song.uri);
        } else {
          const errorText = await playResponse.text();
          console.error(`❌ Play failed: ${playResponse.status}`, errorText);
        }
      } catch (err) {
        console.error("❌ Error:", err);
      }
    };

    playSong();
    setProgress(0);
    setDuration(1);
    setIsPaused(false);
  }, [song?.uri, player, deviceId, token, lastPlayedUri, setLastPlayedUri, song?.title]);

  useEffect(() => {
    const interval = setInterval(async () => {
      if (player) {
        const state = await player.getCurrentState();
        if (state) {
          setIsPaused(state.paused);
          setProgress(state.position);
          setDuration(state.duration);
          if (!state.paused && state.position >= state.duration - 1000) {
            onNext?.();
          }
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [player, onNext]);

  useEffect(() => {
    const handleKeydown = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (e.code === 'Space' && tag !== 'input' && tag !== 'textarea') {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  }, [player]);

  useEffect(() => {
    const colorThief = new ColorThief();
    const getColor = () => {
      if (imgRef.current && imgRef.current.complete) {
        const [r, g, b] = colorThief.getColor(imgRef.current);
        setBgGradient(`linear-gradient(to bottom, rgb(${r},${g},${b}), #181818)`);
      }
    };
    if (imgRef.current) {
      if (imgRef.current.complete) getColor();
      else imgRef.current.onload = getColor;
    }
  }, [song.album_cover]);

  const togglePlay = async () => {
    if (!player) return;
    const state = await player.getCurrentState();
    if (!state) return;
    if (state.paused) {
      await player.resume();
      setIsPaused(false);
    } else {
      await player.pause();
      setIsPaused(true);
    }
  };

  const handleSkipBack = async () => {
    if (!player) return;
    await player.seek(0);
    setProgress(0);
  };

  const handleVolumeChange = async (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (player) await player.setVolume(newVolume);
  };

  const handleProgressClick = async (e) => {
    if (!player || !progressBarRef.current) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const percentage = (e.clientX - rect.left) / rect.width;
    const newTime = percentage * duration;
    await player.seek(newTime);
    setProgress(newTime);
  };

  const formatTime = (ms) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
  };

  const progressPercent = (progress / duration) * 100;

  return (
    <div
      className="relative p-6 rounded-2xl shadow-2xl text-white w-full max-w-[320px] mx-auto overflow-hidden backdrop-blur-lg border border-white/10"
      style={{ background: bgGradient }}
    >
      {/* Decorative overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/40 pointer-events-none"></div>

      {/* Album Cover with hover effect */}
      <div
        onClick={() => navigate(`/song-details/${song.song_id}`)}
        className="relative cursor-pointer group mb-5"
      >
        <img
          ref={imgRef}
          crossOrigin="anonymous"
          src={song.album_cover}
          alt="Album"
          className="w-full object-cover rounded-xl shadow-lg transition-transform duration-300 group-hover:scale-105"
        />
        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 rounded-xl flex items-center justify-center">
          <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-white text-sm font-semibold">
            View Details →
          </div>
        </div>
      </div>

      {/* Song Info */}
      <div className="relative z-10 text-center mb-4">
        <div className="overflow-hidden mb-1">
          <h3 className="text-lg font-bold truncate hover:text-green-400 transition-colors cursor-pointer">
            {song.title}
          </h3>
        </div>
        <p className="text-sm text-gray-300/90 truncate hover:text-white transition-colors">
          {song.artist_name}
        </p>
      </div>

      {/* Progress Bar */}
      <div className="relative z-10 mb-4">
        <div className="flex justify-between text-xs text-gray-400 mb-2 px-1">
          <span className="font-mono">{formatTime(progress)}</span>
          <span className="font-mono">{formatTime(duration)}</span>
        </div>
        <div
          ref={progressBarRef}
          onClick={handleProgressClick}
          className="relative w-full h-2 bg-white/10 rounded-full cursor-pointer group overflow-hidden"
        >
          <div
            className="absolute h-full bg-gradient-to-r from-green-400 to-green-500 rounded-full transition-all shadow-lg shadow-green-500/50"
            style={{ width: `${progressPercent}%` }}
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"></div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="relative z-10 flex items-center justify-center gap-4">
        {/* Skip Back */}
        <button
          onClick={handleSkipBack}
          className="text-gray-300 hover:text-white hover:scale-110 transition-all duration-200 active:scale-95"
          title="Restart"
        >
          <SkipBack className="w-6 h-6" />
        </button>

        {/* Play/Pause - Main Button */}
        <button
          onClick={togglePlay}
          className="relative bg-white text-black hover:bg-green-400 hover:scale-110 active:scale-95 transition-all duration-200 p-4 rounded-full shadow-xl hover:shadow-2xl hover:shadow-green-400/50 group"
          title={isPaused ? "Play" : "Pause"}
        >
          {isPaused ? (
            <Play className="w-6 h-6 ml-0.5" fill="currentColor" />
          ) : (
            <Pause className="w-6 h-6" fill="currentColor" />
          )}
        </button>

        {/* Skip Forward */}
        <button
          onClick={onNext}
          className="text-gray-300 hover:text-white hover:scale-110 transition-all duration-200 active:scale-95"
          title="Next"
        >
          <SkipForward className="w-6 h-6" />
        </button>

        {/* Volume Control */}
        <div className="relative">
          <button
            onClick={() => setShowVolumeSlider((prev) => !prev)}
            className="text-gray-300 hover:text-white hover:scale-110 transition-all duration-200 active:scale-95 p-2"
            title="Volume"
          >
            {volume > 0 ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
          {showVolumeSlider && (
            <div className="absolute -top-32 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-md rounded-full p-2 shadow-xl">
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={handleVolumeChange}
                className="w-24 h-1 rotate-[-90deg] origin-center accent-green-500 cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #10b981 ${volume * 100}%, rgba(255,255,255,0.2) ${volume * 100}%)`
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Playing indicator */}
      {!isPaused && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 opacity-70">
          <div className="w-1 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0s'}}></div>
          <div className="w-1 h-4 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
          <div className="w-1 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
        </div>
      )}
    </div>
  );
};

export default SongPlayerSidebar;
