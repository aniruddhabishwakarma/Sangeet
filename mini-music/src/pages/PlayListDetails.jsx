import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useMusic } from "../context/MusicContext";
import SongPlayerSidebar from "../components/SongPlayerSidebar";
import { Play, Clock, Music } from "lucide-react";

const PlaylistDetails = () => {
  const { id: playlistId } = useParams();
  const [playlist, setPlaylist] = useState(null);
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);

  const {
    selectedSong,
    setSelectedSong,
    spotifyToken,
    player,
    deviceId,
    setDeviceId,
    lastPlayedUri,
    setLastPlayedUri,
  } = useMusic();

  useEffect(() => {
    const fetchPlaylist = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const res = await fetch(`http://localhost:8000/api/playlists/${playlistId}/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setPlaylist(data);
          setSongs(data.songs || []);
        } else {
          console.error("Failed to fetch playlist");
        }
      } catch (err) {
        console.error("Error fetching playlist:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPlaylist();
  }, [playlistId]);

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

      const actualDeviceId = ourDevice.id;
      if (actualDeviceId !== deviceId) {
        setDeviceId(actualDeviceId);
      }

      if (!ourDevice.is_active) {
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
        setSelectedSong(song);
        setLastPlayedUri(song.uri);
      }
    } catch (err) {
      console.error("❌ Error playing song:", err);
    }
  };

  const handleNext = () => {
    if (!songs.length || !selectedSong) return;
    const currentIndex = songs.findIndex(s => s.song_id === selectedSong.song_id);
    const nextIndex = (currentIndex + 1) % songs.length;
    handleSongClick(songs[nextIndex]);
  };

  const handlePlayAll = () => {
    if (songs.length) {
      handleSongClick(songs[0]);
    }
  };

  return (
    <div className="min-h-screen bg-[#121212] text-white px-6 pt-20 pb-8">
      <div className="max-w-[1800px] mx-auto">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="flex gap-2">
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0s'}}></div>
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
            {/* Songs List */}
            <div className="lg:col-span-2">
              {/* Header Section */}
              {playlist && (
                <div className="mb-6">
                  <div className="flex items-center gap-6">
                    {/* Playlist Cover */}
                    <div className="relative">
                      <div className="w-40 h-40 bg-gradient-to-br from-green-500 via-green-600 to-emerald-600 rounded-2xl shadow-2xl flex items-center justify-center relative overflow-hidden">
                        {songs[0]?.album_cover ? (
                          <img
                            src={songs[0].album_cover}
                            alt={playlist.playlist_name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Music className="w-20 h-20 text-white" />
                        )}
                        {/* Decorative blur effect */}
                        <div className="absolute -inset-4 bg-gradient-to-r from-green-400/20 to-emerald-400/20 blur-2xl -z-10"></div>
                      </div>
                    </div>

                    {/* Text Info */}
                    <div className="flex flex-col justify-end">
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Playlist</p>
                      <h1 className="text-5xl font-black bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-3">
                        {playlist.playlist_name}
                      </h1>
                      {playlist.description && (
                        <p className="text-sm text-gray-300 mb-3">{playlist.description}</p>
                      )}
                      <div className="flex items-center gap-2 text-sm text-gray-300">
                        <span className="font-semibold">{songs.length} songs</span>
                      </div>

                      {/* Play All Button */}
                      {songs.length > 0 && (
                        <button
                          onClick={handlePlayAll}
                          className="mt-4 bg-green-500 hover:bg-green-400 text-black font-bold px-6 py-2.5 rounded-full flex items-center gap-2 shadow-lg hover:shadow-xl hover:shadow-green-500/50 transition-all duration-300 hover:scale-105 active:scale-95 w-fit"
                        >
                          <Play size={18} fill="currentColor" />
                          <span>Play All</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Songs */}
              {songs.length === 0 ? (
                <div className="text-center py-20">
                  <Music className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-gray-400 mb-2">No songs in this playlist</h3>
                  <p className="text-gray-500">Add songs to get started</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {/* Table Header */}
                  <div className="grid grid-cols-[40px_1fr_1fr_80px] gap-4 px-4 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider border-b border-white/10">
                    <div className="text-center">#</div>
                    <div>Title</div>
                    <div>Album</div>
                    <div className="flex items-center justify-end gap-2">
                      <Clock className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  {/* Songs */}
                  {songs.map((song, index) => {
                    const isPlaying = selectedSong?.song_id === song.song_id;
                    return (
                      <div
                        key={song.song_id}
                        onClick={() => handleSongClick(song)}
                        className={`group grid grid-cols-[40px_1fr_1fr_80px] gap-4 px-4 py-3 rounded-lg cursor-pointer transition-all duration-200 ${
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
        )}
      </div>
    </div>
  );
};

export default PlaylistDetails;
