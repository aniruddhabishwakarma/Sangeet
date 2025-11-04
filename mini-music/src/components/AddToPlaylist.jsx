import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { Music, Plus, X, Check } from "lucide-react";

const AddToPlaylist = ({ songId, onClose }) => {
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const token = localStorage.getItem("authToken");

  // Fetch playlists
  useEffect(() => {
    const fetchPlaylists = async () => {
      try {
        const res = await axios.get("http://localhost:8000/api/playlists/", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPlaylists(res.data);
      } catch (err) {
        console.error("❌ Error fetching playlists:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPlaylists();
  }, [token]);

  // Add song to selected playlist
  const handleAdd = async (playlistId) => {
    try {
      await axios.post(
        `http://localhost:8000/api/playlists/${playlistId}/add/`,
        { song_id: songId },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      toast.success("Added To Playlist")
      onClose();
    } catch (err) {
      console.error("❌ Error adding song:", err);
      alert("Failed to add song.");
    }
  };

  // Create a new playlist and auto add the song
  const handleCreatePlaylist = async () => {
    if (!newName.trim()) return alert("Name required");
    try {
      const res = await axios.post(
        `http://localhost:8000/api/playlists/create/`,
        { name: newName, description: newDesc },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const newPlaylist = res.data;
      setPlaylists((prev) => [newPlaylist, ...prev]); // update list
      setNewName('');
      setNewDesc('');
      setShowCreate(false);
      toast.success("🎉 Playlist created!");
      await handleAdd(newPlaylist.id); // auto add to new playlist
    } catch (err) {
      console.error("❌ Error creating playlist:", err);
      alert("Failed to create playlist");
    }
  };

  return (
    <div className="relative bg-black/90 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl w-80 overflow-hidden">
      {/* Header with gradient */}
      <div className="relative bg-gradient-to-r from-green-500/20 to-blue-500/20 px-5 py-4 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-green-500/20 rounded-lg">
              <Music className="w-4 h-4 text-green-400" />
            </div>
            <h3 className="text-white font-bold text-sm">Add to Playlist</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/10 rounded-full transition-all duration-200 hover:scale-110 active:scale-95"
            title="Close"
          >
            <X className="w-4 h-4 text-gray-400 hover:text-white transition-colors" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 max-h-80 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="flex gap-1">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0s'}}></div>
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
            </div>
          </div>
        ) : playlists.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-400 text-sm mb-2">No playlists yet</p>
            <p className="text-gray-500 text-xs">Create one to get started</p>
          </div>
        ) : (
          <div className="space-y-1">
            {playlists.map((p) => (
              <button
                key={p.id}
                onClick={() => handleAdd(p.id)}
                className="group w-full flex items-center gap-3 px-3 py-2.5 text-left text-white bg-white/5 hover:bg-green-500/10 rounded-lg transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] border border-transparent hover:border-green-500/30"
              >
                <div className="flex-shrink-0 p-1.5 bg-white/5 group-hover:bg-green-500/20 rounded-md transition-colors">
                  <Music className="w-3.5 h-3.5 text-gray-400 group-hover:text-green-400 transition-colors" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate group-hover:text-green-400 transition-colors">
                    {p.name}
                  </p>
                  {p.description && (
                    <p className="text-xs text-gray-500 truncate">{p.description}</p>
                  )}
                </div>
                <Plus className="w-4 h-4 text-gray-400 group-hover:text-green-400 opacity-0 group-hover:opacity-100 transition-all" />
              </button>
            ))}
          </div>
        )}

        {/* Create Playlist Section */}
        <div className="mt-4 pt-4 border-t border-white/10">
          {!showCreate ? (
            <button
              onClick={() => setShowCreate(true)}
              className="group w-full flex items-center gap-2 px-3 py-2.5 text-green-400 bg-green-500/10 hover:bg-green-500/20 rounded-lg transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] border border-green-500/30"
            >
              <div className="p-1 bg-green-500/20 rounded-md group-hover:bg-green-500/30 transition-colors">
                <Plus className="w-3.5 h-3.5" />
              </div>
              <span className="text-sm font-semibold">Create new playlist</span>
            </button>
          ) : (
            <div className="space-y-3 animate-in slide-in-from-top-2 duration-200">
              <div>
                <label className="text-xs text-gray-400 mb-1.5 block font-medium">Playlist Name</label>
                <input
                  type="text"
                  placeholder="My Awesome Playlist"
                  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-green-500/50 focus:ring-2 focus:ring-green-500/20 transition-all"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  autoFocus
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1.5 block font-medium">Description (optional)</label>
                <textarea
                  placeholder="What's this playlist about?"
                  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-green-500/50 focus:ring-2 focus:ring-green-500/20 transition-all resize-none"
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={handleCreatePlaylist}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-400 text-black font-bold rounded-lg transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg hover:shadow-green-500/50"
                >
                  <Check className="w-4 h-4" />
                  <span className="text-sm">Create</span>
                </button>
                <button
                  onClick={() => {
                    setShowCreate(false);
                    setNewName('');
                    setNewDesc('');
                  }}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white rounded-lg transition-all duration-200 hover:scale-105 active:scale-95 border border-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AddToPlaylist;
