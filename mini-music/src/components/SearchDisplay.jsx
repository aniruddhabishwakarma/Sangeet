import Noresults from '../assets/noresults.png';
import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Music, User as UserIcon, Disc3, Clock, TrendingUp, Sparkles } from 'lucide-react';

const SearchDisplay = ({ results, setSelectedSong }) => {
  const {
    exact_artist,
    songs_by_artist,
    albums_by_artist,
    exact_song,
    related_songs,
    artist_top_songs,
  } = results;

  const navigate = useNavigate();
  const artistFromSong = exact_song?.artist || null;
  const imgRef = useRef(null);

  const handleSongClick = (song) => {
    setSelectedSong?.(song);
    navigate(`/song-details/${song.id}`);
  };

  const handleArtistClick = (artistId) => {
    navigate(`/artist/${artistId}`);
  };

  const formatDuration = (ms) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="text-white px-4 py-6 space-y-8">
      {/* ❌ No Results */}
      {!exact_song && !exact_artist && (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
          <div className="mb-8 animate-pulse">
            <Music className="w-32 h-32 text-gray-600 mx-auto mb-4" />
          </div>
          <h2 className="text-4xl font-bold mb-3 bg-gradient-to-r from-gray-200 to-gray-400 bg-clip-text text-transparent">
            No results found
          </h2>
          <p className="text-gray-400 text-lg mb-2">
            We couldn't find what you're looking for
          </p>
          <p className="text-gray-500 text-sm">
            Try searching with different keywords or check your spelling
          </p>
        </div>
      )}

      {/* 🎤 Exact Artist Match (No exact song) */}
      {exact_artist && !exact_song && (
        <div className="space-y-10 animate-fadeIn">
          {/* Hero Artist Section */}
          <div className="relative">
            <div className="flex flex-col md:flex-row gap-8 items-start">
              {/* Artist Profile Card */}
              <div className="relative group">
                <div className="w-72 h-72 rounded-2xl overflow-hidden bg-gradient-to-br from-green-500/20 to-blue-500/20 p-1">
                  <img
                    src={exact_artist.picture_url}
                    alt={exact_artist.name}
                    className="w-full h-full rounded-2xl object-cover ring-4 ring-white/10 group-hover:ring-green-500/50 transition-all duration-300"
                    ref={imgRef}
                    crossOrigin="anonymous"
                  />
                </div>
                <div className="absolute -bottom-4 -right-4 bg-green-500 text-black px-4 py-2 rounded-full font-bold text-sm shadow-lg shadow-green-500/50">
                  <Sparkles className="inline w-4 h-4 mr-1" />
                  Top Result
                </div>
              </div>

              {/* Artist Info */}
              <div className="flex-1 space-y-6">
                <div>
                  <div className="flex items-center gap-2 text-gray-400 mb-3">
                    <UserIcon className="w-5 h-5" />
                    <span className="text-sm font-semibold uppercase tracking-wider">Artist</span>
                  </div>
                  <h1 className="text-6xl md:text-7xl font-black mb-4 bg-gradient-to-r from-white via-green-200 to-blue-200 bg-clip-text text-transparent leading-tight">
                    {exact_artist.name}
                  </h1>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:bg-white/10 transition-all">
                    <div className="flex items-center gap-2 mb-2">
                      <UserIcon className="w-4 h-4 text-green-500" />
                      <p className="text-xs text-gray-400 uppercase tracking-wide">Followers</p>
                    </div>
                    <p className="text-2xl font-bold">{exact_artist.followers.toLocaleString()}</p>
                  </div>

                  <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:bg-white/10 transition-all">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="w-4 h-4 text-blue-500" />
                      <p className="text-xs text-gray-400 uppercase tracking-wide">Popularity</p>
                    </div>
                    <p className="text-2xl font-bold">{exact_artist.popularity} <span className="text-sm text-gray-400">/ 100</span></p>
                  </div>

                  <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:bg-white/10 transition-all col-span-2 md:col-span-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Music className="w-4 h-4 text-purple-500" />
                      <p className="text-xs text-gray-400 uppercase tracking-wide">Genres</p>
                    </div>
                    <p className="text-sm font-semibold">{exact_artist.genres.slice(0, 2).join(', ')}</p>
                  </div>
                </div>

                <button
                  onClick={() => handleArtistClick(exact_artist.artist_id)}
                  className="px-8 py-3 bg-green-500 hover:bg-green-600 text-black font-bold rounded-full transition-all duration-300 hover:scale-105 shadow-lg shadow-green-500/50"
                >
                  View Full Profile
                </button>
              </div>
            </div>
          </div>

          {/* Popular Tracks Section */}
          {songs_by_artist?.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-6 h-6 text-green-500" />
                <h2 className="text-3xl font-bold">Popular Tracks</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {songs_by_artist.map((song, index) => (
                  <div
                    key={song.id}
                    className="group bg-white/5 backdrop-blur-sm hover:bg-white/10 rounded-xl p-4 cursor-pointer transition-all duration-300 border border-transparent hover:border-green-500/50 hover:shadow-lg hover:shadow-green-500/20"
                    onClick={() => handleSongClick(song)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="relative flex-shrink-0">
                        <img
                          src={song.cover_url}
                          alt={song.title}
                          className="w-16 h-16 rounded-lg object-cover"
                        />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                          <Play className="w-6 h-6 text-white fill-white" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-white truncate group-hover:text-green-400 transition-colors">
                          {song.title}
                        </p>
                        <p className="text-sm text-gray-400 truncate">{song.album_name || 'Single'}</p>
                      </div>
                      <div className="text-2xl font-bold text-gray-600 group-hover:text-green-500 transition-colors">
                        #{index + 1}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Albums Section */}
          {albums_by_artist?.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Disc3 className="w-6 h-6 text-blue-500" />
                <h2 className="text-3xl font-bold">Albums</h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
                {albums_by_artist.map((album, index) => (
                  <div
                    key={index}
                    className="group cursor-pointer"
                    onClick={() => console.log('Album clicked:', album.album_name)}
                  >
                    <div className="relative overflow-hidden rounded-xl mb-3 bg-white/5">
                      <img
                        src={album.cover_url}
                        alt={album.album_name}
                        className="w-full aspect-square object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="absolute bottom-3 right-3 w-12 h-12 bg-green-500 rounded-full flex items-center justify-center shadow-lg shadow-green-500/50 hover:scale-110 transition-transform">
                          <Play className="w-5 h-5 text-black fill-black ml-0.5" />
                        </button>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="font-semibold text-white truncate group-hover:text-green-400 transition-colors">
                        {album.album_name}
                      </p>
                      <p className="text-sm text-gray-400">Album</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 🎯 Exact Song Match (Top Result layout) */}
      {exact_song && (
        <div className="space-y-10 animate-fadeIn">
          {/* Hero Section */}
          <div>
            <div className="flex items-center gap-2 text-gray-400 mb-6">
              <Sparkles className="w-5 h-5 text-green-500" />
              <span className="text-sm font-semibold uppercase tracking-wider">Top Result</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Song Card - Large */}
              <div
                className="group relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm rounded-2xl p-6 cursor-pointer overflow-hidden border border-white/10 hover:border-green-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-green-500/20"
                onClick={() => handleSongClick(exact_song)}
              >
                <div className="relative z-10">
                  <div className="relative w-40 h-40 mb-6">
                    <img
                      src={exact_song.cover_url}
                      alt={exact_song.title}
                      className="w-full h-full object-cover rounded-xl shadow-2xl group-hover:scale-105 transition-transform duration-300"
                      ref={imgRef}
                      crossOrigin="anonymous"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center shadow-lg shadow-green-500/50">
                        <Play className="w-8 h-8 text-black fill-black ml-1" />
                      </div>
                    </div>
                  </div>
                  <h3 className="text-3xl font-black mb-2 group-hover:text-green-400 transition-colors line-clamp-2">
                    {exact_song.title}
                  </h3>
                  <p className="text-lg text-gray-300 mb-4">Song • {artistFromSong?.name}</p>
                  <div className="flex items-center gap-4 text-sm text-gray-400">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {formatDuration(exact_song.duration)}
                    </div>
                    <div className="flex items-center gap-1">
                      <TrendingUp className="w-4 h-4" />
                      {exact_song.popularity}
                    </div>
                  </div>
                </div>
              </div>

              {/* Artist Card */}
              {artistFromSong && (
                <div
                  className="group relative bg-gradient-to-br from-blue-500/10 to-purple-500/10 backdrop-blur-sm rounded-2xl p-6 cursor-pointer overflow-hidden border border-white/10 hover:border-blue-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/20"
                  onClick={() => navigate(`/artist/${artistFromSong.id || artistFromSong.artist_id}`)}
                >
                  <div className="relative z-10 flex flex-col items-center text-center h-full justify-center">
                    <div className="relative mb-6">
                      <div className="w-40 h-40 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 p-2">
                        <img
                          src={artistFromSong.picture_url}
                          alt={artistFromSong.name}
                          className="w-full h-full object-cover rounded-full ring-4 ring-white/20 group-hover:ring-blue-500/50 transition-all duration-300"
                        />
                      </div>
                      <div className="absolute -top-2 -right-2 bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                        Artist
                      </div>
                    </div>
                    <h3 className="text-2xl font-bold mb-2 group-hover:text-blue-400 transition-colors">
                      {artistFromSong.name}
                    </h3>
                    {artistFromSong.genres && (
                      <p className="text-sm text-gray-400 mb-4">
                        {artistFromSong.genres.slice(0, 2).join(' • ')}
                      </p>
                    )}
                    <div className="flex gap-4 text-sm">
                      {artistFromSong.followers && (
                        <div className="text-center">
                          <p className="text-xl font-bold">{(artistFromSong.followers / 1000000).toFixed(1)}M</p>
                          <p className="text-gray-400">Followers</p>
                        </div>
                      )}
                      {artistFromSong.popularity && (
                        <div className="text-center">
                          <p className="text-xl font-bold">{artistFromSong.popularity}</p>
                          <p className="text-gray-400">Popularity</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* More by Artist Section */}
          {artist_top_songs?.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Music className="w-6 h-6 text-green-500" />
                  <h2 className="text-3xl font-bold">More by {artistFromSong?.name}</h2>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {artist_top_songs.map((song) => (
                  <div
                    key={song.id}
                    className="group cursor-pointer"
                    onClick={() => handleSongClick(song)}
                  >
                    <div className="relative overflow-hidden rounded-xl mb-3 bg-white/5">
                      <img
                        src={song.cover_url}
                        alt={song.title}
                        className="w-full aspect-square object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center shadow-lg shadow-green-500/50 hover:scale-110 transition-transform">
                          <Play className="w-5 h-5 text-black fill-black ml-0.5" />
                        </button>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="font-semibold text-sm text-white truncate group-hover:text-green-400 transition-colors">
                        {song.title}
                      </p>
                      <p className="text-xs text-gray-400 truncate">{song.album_name || 'Single'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Related Songs */}
          {related_songs?.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-6 h-6 text-blue-500" />
                <h2 className="text-3xl font-bold">You Might Also Like</h2>
              </div>
              <div className="space-y-2">
                {related_songs.map((song, index) => (
                  <div
                    key={song.id}
                    onClick={() => handleSongClick(song)}
                    className="group bg-white/5 backdrop-blur-sm hover:bg-white/10 rounded-xl p-4 cursor-pointer transition-all duration-300 border border-transparent hover:border-green-500/50"
                  >
                    <div className="flex items-center gap-4">
                      <div className="text-lg font-bold text-gray-600 group-hover:text-green-500 transition-colors w-6 text-center">
                        {index + 1}
                      </div>
                      <div className="relative flex-shrink-0">
                        <img
                          src={song.cover_url}
                          alt={song.title}
                          className="w-14 h-14 rounded-lg object-cover"
                        />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                          <Play className="w-5 h-5 text-white fill-white" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-white truncate group-hover:text-green-400 transition-colors">
                          {song.title}
                        </p>
                        <p className="text-sm text-gray-400 truncate">{song.album_name || 'Single'}</p>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-400">
                        <div className="hidden md:flex items-center gap-1">
                          <TrendingUp className="w-4 h-4" />
                          <span>{song.popularity}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>{formatDuration(song.duration)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

    
    
      
    



    </div>
  );
};

export default SearchDisplay;
