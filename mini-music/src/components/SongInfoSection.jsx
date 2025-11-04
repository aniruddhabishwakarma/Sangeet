import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Play, Heart, Plus } from 'lucide-react';
import AddToPlaylist from './AddToPlaylist'; // 👈 import

const SongInfoSection = ({ song, onPlayClick }) => {
  const navigate = useNavigate();
  const [liked, setLiked] = useState(false);
  const [showPlaylistDropdown, setShowPlaylistDropdown] = useState(false);
  const token = localStorage.getItem('authToken');

  useEffect(() => {
    const checkLike = async () => {
      if (!token || !song?.song_id) return;
      try {
        const res = await axios.get(
          `http://localhost:8000/api/songs/${song.song_id}/is-liked/`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setLiked(res.data.liked);
      } catch (err) {
        // Silently fail if not logged in with normal/Google account
        if (err.response?.status === 401) {
          console.log('ℹ️ Not logged in - likes disabled');
        } else {
          console.error('❌ Error checking like status:', err);
        }
      }
    };

    checkLike();
  }, [song?.song_id, token]);

  const toggleLike = async () => {
    if (!token) {
      alert('Please login with Google or create an account to like songs');
      return;
    }
    if (!song?.song_id) return;

    try {
      await axios.post(
        `http://localhost:8000/api/songs/${song.song_id}/like/`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setLiked((prev) => !prev);
    } catch (err) {
      if (err.response?.status === 401) {
        alert('Please login with Google or create an account to like songs');
      } else {
        console.error('❌ Error toggling like:', err);
      }
    }
  };

  return (
    <div className="flex flex-col sm:flex-row gap-8 relative group">
      {/* Artist Image with hover effect */}
      <div
        className="relative cursor-pointer"
        onClick={() => navigate(`/artist/${song.artist.id}`)}
        title={`View ${song.artist.name}'s profile`}
      >
        <div className="w-[240px] h-[240px] rounded-2xl overflow-hidden shadow-2xl ring-2 ring-white/10 transition-all duration-300 group-hover:ring-green-400/50 group-hover:shadow-green-400/20">
          <img
            src={song.artist.picture_url}
            alt="Artist"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <span className="text-white font-bold text-sm bg-black/50 px-4 py-2 rounded-full backdrop-blur-sm">
              View Artist
            </span>
          </div>
        </div>
        {/* Decorative blur effect */}
        <div className="absolute -inset-4 bg-gradient-to-r from-green-400/20 to-blue-400/20 blur-2xl -z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
      </div>

      <div className="flex flex-col justify-center gap-4 flex-1">
        {/* Song Info */}
        <div className="space-y-2">
          <div className="inline-block">
            <span className="text-xs font-semibold text-green-400 bg-green-400/10 px-3 py-1 rounded-full border border-green-400/20">
              NOW PLAYING
            </span>
          </div>
          <h1 className="text-5xl font-black bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent leading-tight">
            {song.title}
          </h1>
          <div className="flex items-center gap-2">
            <p
              className="text-xl font-semibold text-gray-300 hover:text-white transition-colors cursor-pointer hover:underline"
              onClick={() => navigate(`/artist/${song.artist.id}`)}
              title={`View ${song.artist.name}'s profile`}
            >
              {song.artist.name}
            </p>
            {song.popularity && (
              <span className="text-xs text-gray-500 bg-white/5 px-2 py-0.5 rounded">
                {song.popularity}% popularity
              </span>
            )}
          </div>
          {song.album_name && (
            <p className="text-sm text-gray-400 flex items-center gap-2">
              <span className="text-gray-600">•</span>
              <span className="hover:text-green-400 transition-colors cursor-pointer">
                {song.album_name}
              </span>
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 mt-4">
          {/* Play Button */}
          <button
            onClick={onPlayClick}
            className="group/play bg-green-500 hover:bg-green-400 text-black font-bold px-8 py-3.5 rounded-full flex items-center gap-3 shadow-lg hover:shadow-xl hover:shadow-green-500/50 transition-all duration-300 hover:scale-105 active:scale-95"
          >
            <Play size={20} fill="currentColor" className="group-hover/play:scale-110 transition-transform" />
            <span>Play All</span>
          </button>

          {/* Like Button */}
          <button
            onClick={toggleLike}
            className={`group/like relative p-3.5 rounded-full transition-all duration-300 hover:scale-110 active:scale-95 ${
              liked
                ? 'bg-green-500/20 hover:bg-green-500/30 ring-2 ring-green-500/50'
                : 'bg-white/5 hover:bg-white/10 ring-1 ring-white/10'
            }`}
            title={liked ? "Remove from Liked Songs" : "Add to Liked Songs"}
          >
            <Heart
              className={`w-6 h-6 transition-all duration-300 ${
                liked
                  ? 'text-green-400 fill-green-400 animate-pulse'
                  : 'text-gray-300 group-hover/like:text-white group-hover/like:scale-110'
              }`}
            />
            {/* Heart burst animation on like */}
            {liked && (
              <div className="absolute inset-0 -z-10">
                <div className="absolute inset-0 bg-green-400/30 rounded-full animate-ping"></div>
              </div>
            )}
          </button>

          {/* Add to Playlist Button */}
          <div className="relative">
            <button
              onClick={() => setShowPlaylistDropdown(!showPlaylistDropdown)}
              className={`group/add p-3.5 rounded-full transition-all duration-300 hover:scale-110 active:scale-95 ${
                showPlaylistDropdown
                  ? 'bg-green-500/20 ring-2 ring-green-500/50'
                  : 'bg-white/5 hover:bg-white/10 ring-1 ring-white/10'
              }`}
              title="Add to Playlist"
            >
              <Plus
                className={`w-6 h-6 transition-all duration-300 ${
                  showPlaylistDropdown
                    ? 'text-green-400 rotate-45'
                    : 'text-gray-300 group-hover/add:text-white group-hover/add:rotate-90'
                }`}
              />
            </button>

            {/* Playlist Dropdown with animation */}
            {showPlaylistDropdown && (
              <div className="absolute top-full mt-2 z-50 animate-in slide-in-from-top-2 duration-200">
                <AddToPlaylist
                  songId={song.song_id}
                  onClose={() => setShowPlaylistDropdown(false)}
                />
              </div>
            )}
          </div>

          {/* Share Button (optional) */}
          <button
            className="group/share p-3.5 rounded-full bg-white/5 hover:bg-white/10 ring-1 ring-white/10 transition-all duration-300 hover:scale-110 active:scale-95"
            title="Share"
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: song.title,
                  text: `Listen to ${song.title} by ${song.artist.name}`,
                  url: window.location.href
                });
              } else {
                navigator.clipboard.writeText(window.location.href);
                alert('Link copied to clipboard!');
              }
            }}
          >
            <svg className="w-6 h-6 text-gray-300 group-hover/share:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
            </svg>
          </button>
        </div>

        {/* Additional Info */}
        <div className="flex items-center gap-6 mt-2 text-sm text-gray-400">
          {song.duration && (
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {song.duration}
            </span>
          )}
          {song.explicit && (
            <span className="text-xs bg-gray-600 px-2 py-0.5 rounded font-bold">
              E
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default SongInfoSection;
