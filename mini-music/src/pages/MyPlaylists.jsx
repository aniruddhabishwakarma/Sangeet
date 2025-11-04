import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { X, Music, Plus, Play } from 'lucide-react';
import NoPlaylist from '../assets/noplaylit.png'

const MyPlaylists = () => {
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('authToken');

  useEffect(() => {
    const fetchPlaylists = async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/playlists/', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPlaylists(res.data);
      } catch (err) {
        console.error('❌ Error fetching playlists:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPlaylists();
  }, [token]);

  const handleDelete = async (playlistId) => {
    const confirm = window.confirm("Are you sure you want to delete this playlist?");
    if (!confirm) return;

    try {
      await axios.delete(`http://localhost:8000/api/playlists/${playlistId}/delete/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Update UI
      setPlaylists(prev => prev.filter(p => p.id !== playlistId));
    } catch (err) {
      console.error("❌ Failed to delete playlist:", err);
      alert("Failed to delete playlist.");
    }
  };

  return (
    <div className="h-full text-white overflow-hidden">
      <div className="h-full bg-[#121212] rounded-lg p-6 overflow-y-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-4xl font-bold mb-2">Your Playlists</h1>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-[calc(100vh-200px)]">
            <div className="flex gap-2">
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0s'}}></div>
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
            </div>
          </div>
        ) : playlists.length === 0 ? (
          <div className="flex items-center justify-center h-[calc(100vh-200px)]">
            <div className="text-center max-w-md">
              <div className="w-32 h-32 mx-auto mb-6 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full flex items-center justify-center">
                <Music className="w-16 h-16 text-purple-400" />
              </div>
              <h2 className="text-3xl font-bold mb-3 text-white">Create your first playlist</h2>
              <p className="text-gray-400 mb-6">
                It's easy, we'll help you
              </p>
              <button className="bg-white hover:bg-gray-100 text-black font-bold px-8 py-3 rounded-full transition-all duration-200 hover:scale-105">
                Create playlist
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 pb-4">
            {playlists.map((playlist) => (
              <div
                key={playlist.id}
                className="group relative bg-[#181818] hover:bg-[#282828] rounded-lg p-4 transition-all duration-300 cursor-pointer"
              >
                {/* Delete Button */}
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    handleDelete(playlist.id);
                  }}
                  className="absolute top-2 right-2 p-2 bg-black/70 hover:bg-red-500/90 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all duration-200 z-20 hover:scale-110"
                  title="Delete playlist"
                >
                  <X className="w-4 h-4" />
                </button>

                <Link to={`/playlist/${playlist.id}`} className="block">
                  {/* Album Cover */}
                  <div className="relative mb-3 aspect-square rounded-md overflow-hidden shadow-xl">
                    <img
                      src={playlist.cover_url}
                      alt={playlist.name}
                      className="w-full h-full object-cover"
                    />
                    {/* Play Button on hover */}
                    <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                      <button className="bg-green-500 hover:bg-green-400 rounded-full p-3 shadow-2xl hover:scale-110 transition-transform duration-200">
                        <Play className="w-5 h-5 text-black" fill="currentColor" />
                      </button>
                    </div>
                  </div>

                  {/* Playlist Info */}
                  <div>
                    <h3 className="font-bold text-white mb-1 truncate text-sm">
                      {playlist.name}
                    </h3>
                    <p className="text-xs text-gray-400 truncate">
                      {playlist.description || 'Playlist'}
                    </p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyPlaylists;
