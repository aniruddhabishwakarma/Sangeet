import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Play, UserPlus, UserMinus, Music, Disc3, TrendingUp, Users, Clock, Sparkles, Heart } from 'lucide-react';
import { useFollow } from '../context/FollowContext';

const ArtistDetails = () => {
  const { id: artistId } = useParams();
  const navigate = useNavigate();
  const [artist, setArtist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);

  const { isFollowing: checkIsFollowing, toggleFollow, checkFollowStatus } = useFollow();
  const isFollowing = checkIsFollowing(artistId);

  useEffect(() => {
    fetchArtistData();
    checkFollowStatus(artistId);
  }, [artistId]);

  const fetchArtistData = async () => {
    try {
      const res = await fetch(`http://localhost:8000/api/artist/${artistId}/`);
      const data = await res.json();
      setArtist(data);
    } catch (err) {
      console.error('Error fetching artist details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFollowToggle = async () => {
    setFollowLoading(true);
    try {
      await toggleFollow(artistId);
    } catch (err) {
      console.error('Error toggling follow:', err);
    } finally {
      setFollowLoading(false);
    }
  };

  const handleSongClick = (songId) => {
    navigate(`/song-details/${songId}`);
  };

  const formatDuration = (ms) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  if (loading || !artist) {
    return (
      <div className="min-h-screen bg-[#121212] text-white flex items-center justify-center">
        <div className="flex gap-2">
          <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
          <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
          <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#121212] text-white">
      {/* Hero Section with Gradient Background */}
      <div className="relative bg-gradient-to-b from-blue-900/40 via-[#121212] to-[#121212] px-6 pt-20 pb-8">
        <div className="max-w-[1800px] mx-auto">
          <div className="flex flex-col md:flex-row items-end gap-8">
            {/* Artist Profile Image */}
            <div className="relative group">
              <div className="w-60 h-60 rounded-full overflow-hidden bg-gradient-to-br from-blue-500/20 to-purple-500/20 p-1 shadow-2xl">
                <img
                  src={artist.picture_url}
                  alt={artist.name}
                  className="w-full h-full rounded-full object-cover ring-4 ring-white/10 group-hover:ring-blue-500/50 transition-all duration-300"
                />
              </div>
              <div className="absolute -top-2 -right-2 bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                Verified Artist
              </div>
            </div>

            {/* Artist Info */}
            <div className="flex-1 text-center md:text-left">
              <div className="flex items-center gap-2 text-gray-400 mb-3 justify-center md:justify-start">
                <Sparkles className="w-5 h-5" />
                <span className="text-sm font-semibold uppercase tracking-wider">Artist</span>
              </div>
              <h1 className="text-6xl md:text-8xl font-black mb-6 bg-gradient-to-r from-white via-blue-200 to-purple-200 bg-clip-text text-transparent leading-tight">
                {artist.name}
              </h1>

              {/* Stats Grid */}
              <div className="flex flex-wrap gap-4 mb-6 justify-center md:justify-start">
                <div className="flex items-center gap-2 text-sm">
                  <Users className="w-4 h-4 text-blue-500" />
                  <span className="font-semibold">{artist.followers.toLocaleString()}</span>
                  <span className="text-gray-400">followers</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <TrendingUp className="w-4 h-4 text-green-500" />
                  <span className="font-semibold">{artist.popularity}</span>
                  <span className="text-gray-400">popularity</span>
                </div>
                {artist.genres && artist.genres.length > 0 && (
                  <div className="flex items-center gap-2 text-sm">
                    <Music className="w-4 h-4 text-purple-500" />
                    <span className="text-gray-400">{artist.genres.slice(0, 3).join(', ')}</span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-4 justify-center md:justify-start">
                <button
                  onClick={handleFollowToggle}
                  disabled={followLoading}
                  className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold transition-all duration-300 hover:scale-105 shadow-lg ${
                    isFollowing
                      ? 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
                      : 'bg-blue-500 hover:bg-blue-600 text-white shadow-blue-500/50'
                  }`}
                >
                  {followLoading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : isFollowing ? (
                    <>
                      <UserMinus className="w-5 h-5" />
                      Following
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-5 h-5" />
                      Follow
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-[1800px] mx-auto px-6 py-8 space-y-12">
        {/* Popular Songs */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <TrendingUp className="w-6 h-6 text-green-500" />
            <h2 className="text-3xl font-bold">Popular</h2>
          </div>

          <div className="space-y-2">
            {artist.songs.slice(0, 10).map((song, index) => (
              <div
                key={song.song_id}
                onClick={() => handleSongClick(song.song_id)}
                className="group grid grid-cols-[auto_50px_1fr_1fr_80px] gap-4 px-4 py-3 rounded-lg hover:bg-white/5 cursor-pointer transition-all duration-200"
              >
                {/* Rank */}
                <div className="flex items-center justify-center w-10">
                  <span className="text-gray-400 group-hover:hidden text-lg font-semibold">
                    {index + 1}
                  </span>
                  <Play className="hidden group-hover:block w-5 h-5 text-white fill-white" />
                </div>

                {/* Album Art */}
                <div className="flex items-center">
                  <img
                    src={song.cover_url}
                    alt={song.title}
                    className="w-12 h-12 rounded shadow-md"
                  />
                </div>

                {/* Title */}
                <div className="flex items-center min-w-0">
                  <div className="min-w-0">
                    <p className="font-semibold text-white truncate group-hover:text-green-400 transition-colors">
                      {song.title}
                    </p>
                    <p className="text-sm text-gray-400 truncate">{song.artist_name}</p>
                  </div>
                </div>

                {/* Album */}
                <div className="flex items-center min-w-0">
                  <p className="text-sm text-gray-400 truncate hover:text-white transition-colors">
                    {song.album_name || 'Single'}
                  </p>
                </div>

                {/* Duration */}
                <div className="flex items-center justify-end">
                  <p className="text-sm text-gray-400 tabular-nums">{formatDuration(song.duration)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Albums Section */}
        {artist.albums && artist.albums.length > 0 && (
          <div>
            <div className="flex items-center gap-3 mb-6">
              <Disc3 className="w-6 h-6 text-purple-500" />
              <h2 className="text-3xl font-bold">Albums</h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {artist.albums.map((album, index) => (
                <div
                  key={index}
                  className="group cursor-pointer"
                >
                  <div className="relative overflow-hidden rounded-xl mb-4 bg-white/5">
                    <img
                      src={album.cover_url}
                      alt={album.album_name}
                      className="w-full aspect-square object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button className="w-14 h-14 bg-green-500 rounded-full flex items-center justify-center shadow-lg shadow-green-500/50 hover:scale-110 transition-transform">
                        <Play className="w-6 h-6 text-black fill-black ml-0.5" />
                      </button>
                    </div>
                  </div>
                  <div>
                    <p className="font-semibold text-white truncate group-hover:text-green-400 transition-colors mb-1">
                      {album.album_name}
                    </p>
                    <p className="text-sm text-gray-400">Album</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Similar Artists */}
        {artist.similar_artists && artist.similar_artists.length > 0 && (
          <div>
            <div className="flex items-center gap-3 mb-6">
              <Users className="w-6 h-6 text-blue-500" />
              <h2 className="text-3xl font-bold">Fans also like</h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {artist.similar_artists.map((similar, index) => (
                <div
                  key={index}
                  className="group cursor-pointer text-center"
                  onClick={() => navigate(`/artist/${similar.artist_id}`)}
                >
                  <div className="relative overflow-hidden rounded-full mb-4 bg-white/5 mx-auto w-40 h-40">
                    <img
                      src={similar.picture_url}
                      alt={similar.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <p className="font-semibold text-white truncate group-hover:text-blue-400 transition-colors">
                    {similar.name}
                  </p>
                  <p className="text-sm text-gray-400">Artist</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ArtistDetails;
