import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { useMusic } from "../context/MusicContext";
import SongPlayerSidebar from "../components/SongPlayerSidebar";
import { Heart, Play, Pause, Clock, X } from "lucide-react";
import axios from "axios";

const LikedSongs = () => {
  const { collapsed } = useOutletContext();
  const [likedSongs, setLikedSongs] = useState([]);
  const [loading, setLoading] = useState(true);

  const {
    selectedSong,
    setSelectedSong,
    spotifyToken,
    player,
    deviceId,
    lastPlayedUri,
    setLastPlayedUri,
    setDeviceId,
  } = useMusic();

  // 🔁 Load liked songs
  useEffect(() => {
    const fetchLikedSongs = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const res = await fetch("http://localhost:8000/api/liked-songs/", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setLikedSongs(data);
        } else {
          console.error("❌ Failed to fetch liked songs");
        }
      } catch (err) {
        console.error("❌ Error loading liked songs:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchLikedSongs();
  }, []);

  // ▶️ Handle song play
  const handleSongClick = async (song) => {
    if (!player || !deviceId || !song?.uri) return;

    try {
      // Find device by name (ID can change on reconnect)
      const devicesResponse = await fetch('https://api.spotify.com/v1/me/player/devices', {
        headers: { 'Authorization': `Bearer ${spotifyToken}` }
      });
      const devicesData = await devicesResponse.json();
      const ourDevice = devicesData.devices.find(d => d.name === "My Player");

      if (!ourDevice) {
        console.error("❌ Device 'My Player' not found!");
        return;
      }

      // Use actual current device ID
      const actualDeviceId = ourDevice.id;
      if (actualDeviceId !== deviceId) {
        console.log("⚠️ Device ID changed, updating context:", actualDeviceId);
        setDeviceId(actualDeviceId);
      }

      if (!ourDevice.is_active) {
        console.log("⚠️ Device is inactive, activating...");

        // Activate device
        await fetch('https://api.spotify.com/v1/me/player', {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${spotifyToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            device_ids: [actualDeviceId],
            play: true
          }),
        });

        await new Promise(resolve => setTimeout(resolve, 1500));
      }

      // Now play the song
      const playResponse = await fetch(`https://api.spotify.com/v1/me/player/play?device_id=${actualDeviceId}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${spotifyToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          uris: [song.uri],
          position_ms: 0
        }),
      });

      if (playResponse.ok || playResponse.status === 204) {
        console.log("✅ Playback started!");
        setSelectedSong(song);
        setLastPlayedUri(song.uri);
      }
    } catch (err) {
      console.error("❌ Error playing song:", err);
    }
  };

  const handleNext = () => {
    if (!likedSongs.length || !selectedSong) return;
    const currentIndex = likedSongs.findIndex(s => s.song_id === selectedSong.song_id);
    const nextIndex = (currentIndex + 1) % likedSongs.length;
    const nextSong = likedSongs[nextIndex];
    handleSongClick(nextSong);
  };

  // ❤️ Unlike/Remove song
  const handleUnlike = async (e, songId) => {
    e.stopPropagation(); // Prevent song from playing when clicking unlike button
    try {
      const token = localStorage.getItem("authToken");
      const response = await axios.post(
        `http://localhost:8000/api/songs/${songId}/like/`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.status === 200 || response.status === 201) {
        // Remove song from the list
        setLikedSongs(prevSongs => prevSongs.filter(song => song.song_id !== songId));

        // If the removed song was playing, clear it
        if (selectedSong?.song_id === songId) {
          setSelectedSong(null);
        }
      }
    } catch (err) {
      console.error("❌ Error unliking song:", err);
    }
  };

  return (
    <div className="min-h-screen bg-[#121212] text-white px-6 pt-20 pb-8">
      <div className="max-w-[1800px] mx-auto">
        {/* Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
          {/* Songs List */}
          <div className="lg:col-span-2">
            {/* Header Section */}
            <div className="mb-6">
              <div className="flex items-center gap-6">
                {/* Heart Icon */}
                <div className="relative">
                  <div className="w-40 h-40 bg-gradient-to-br from-purple-500 via-purple-600 to-indigo-600 rounded-2xl shadow-2xl flex items-center justify-center relative overflow-hidden">
                    <Heart className="w-20 h-20 text-white fill-white" />
                    {/* Decorative blur effect */}
                    <div className="absolute -inset-4 bg-gradient-to-r from-purple-400/20 to-indigo-400/20 blur-2xl -z-10"></div>
                  </div>
                </div>

                {/* Text Info */}
                <div className="flex flex-col justify-end">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Playlist</p>
                  <h1 className="text-5xl font-black bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-3">
                    Liked Songs
                  </h1>
                  <div className="flex items-center gap-2 text-sm text-gray-300">
                    <span className="font-semibold">{likedSongs.length} songs</span>
                  </div>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="flex gap-2">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0s'}}></div>
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
                </div>
              </div>
            ) : likedSongs.length === 0 ? (
              <div className="text-center py-20">
                <Heart className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-400 mb-2">No liked songs yet</h3>
                <p className="text-gray-500">Songs you like will appear here</p>
              </div>
            ) : (
              <div className="space-y-1">
                {/* Table Header */}
                <div className="grid grid-cols-[40px_1fr_1fr_80px_60px] gap-4 px-4 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider border-b border-white/10">
                  <div className="text-center">#</div>
                  <div>Title</div>
                  <div>Album</div>
                  <div className="flex items-center justify-end gap-2">
                    <Clock className="w-3.5 h-3.5" />
                  </div>
                  <div></div>
                </div>

                {/* Songs */}
                {likedSongs.map((song, index) => {
                  const isPlaying = selectedSong?.song_id === song.song_id;
                  return (
                    <div
                      key={song.song_id}
                      onClick={() => handleSongClick(song)}
                      className={`group grid grid-cols-[40px_1fr_1fr_80px_60px] gap-4 px-4 py-3 rounded-lg cursor-pointer transition-all duration-200 ${
                        isPlaying
                          ? "bg-white/10 hover:bg-white/15"
                          : "hover:bg-white/5"
                      }`}
                    >
                      {/* Index / Play Button */}
                      <div className="flex items-center justify-center">
                        {isPlaying ? (
                          <div className="flex items-center gap-0.5">
                            <div className="w-0.5 h-3 bg-green-400 rounded-full animate-pulse"></div>
                            <div className="w-0.5 h-4 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
                            <div className="w-0.5 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
                          </div>
                        ) : (
                          <div className="relative">
                            <span className="group-hover:opacity-0 transition-opacity text-gray-400 text-sm">
                              {index + 1}
                            </span>
                            <Play className="absolute inset-0 m-auto w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" fill="currentColor" />
                          </div>
                        )}
                      </div>

                      {/* Title */}
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={song.album_cover}
                          alt={song.title}
                          className="w-10 h-10 rounded shadow-md"
                        />
                        <div className="min-w-0">
                          <p className={`font-medium truncate ${isPlaying ? "text-green-400" : "text-white"}`}>
                            {song.title}
                          </p>
                          <p className="text-sm text-gray-400 truncate">{song.artist_name || 'Unknown Artist'}</p>
                        </div>
                      </div>

                      {/* Album */}
                      <div className="flex items-center min-w-0">
                        <p className="text-sm text-gray-400 truncate hover:text-white transition-colors">
                          {song.album_name || 'Unknown Album'}
                        </p>
                      </div>

                      {/* Duration */}
                      <div className="flex items-center justify-end">
                        <p className="text-sm text-gray-400 tabular-nums">{song.duration}</p>
                      </div>

                      {/* Unlike Button */}
                      <div className="flex items-center justify-center">
                        <button
                          onClick={(e) => handleUnlike(e, song.song_id)}
                          className="opacity-0 group-hover:opacity-100 transition-all duration-200 p-2 hover:bg-white/10 rounded-full group/btn"
                          title="Remove from Liked Songs"
                        >
                          <Heart className="w-4 h-4 text-green-500 fill-green-500 group-hover/btn:text-red-500 group-hover/btn:fill-red-500 transition-colors" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sidebar Player */}
          <div className="lg:col-span-1">
            {selectedSong && player && deviceId && spotifyToken ? (
              <SongPlayerSidebar
                song={selectedSong}
                token={spotifyToken}
                player={player}
                deviceId={deviceId}
                onNext={handleNext}
              />
            ) : (
              <div className="sticky top-24 bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-sm rounded-2xl border border-white/10 p-8 text-center">
                <div className="mb-4">
                  <Play className="w-16 h-16 text-gray-600 mx-auto" />
                </div>
                <h3 className="text-lg font-bold text-gray-300 mb-2">No song playing</h3>
                <p className="text-sm text-gray-500">Select a song to start playing</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LikedSongs;
