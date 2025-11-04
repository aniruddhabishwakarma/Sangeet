import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Music2, Heart, Mic2, Sparkles, TrendingUp } from 'lucide-react';
import axios from 'axios';

const Home = ({ token, onSongSelect, setGoogleUser }) => {
  const [songs, setSongs] = useState([]);
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasPersonalization, setHasPersonalization] = useState(false);
  const [stats, setStats] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) return;

    const authToken = localStorage.getItem('authToken');

    if (!authToken) {
      // Fallback to random content if not authenticated
      Promise.all([
        fetch('http://localhost:8000/api/random-songs/').then(res => res.json()),
        fetch('http://localhost:8000/api/random-artists/').then(res => res.json())
      ])
        .then(([songsData, artistsData]) => {
          console.log("🎧 Songs fetched:", songsData);
          console.log("🎤 Artists fetched:", artistsData);
          setSongs(songsData);
          setArtists(artistsData);
          setLoading(false);
        })
        .catch(err => {
          console.error("❌ Error fetching data:", err);
          setLoading(false);
        });
      return;
    }

    // Fetch personalized home page data
    axios.get('http://localhost:8000/api/home-data/', {
      headers: { Authorization: `Bearer ${authToken}` }
    })
      .then(response => {
        console.log("🏠 Home data fetched:", response.data);
        setHasPersonalization(response.data.has_personalization);
        setArtists(response.data.artists);
        setSongs(response.data.songs);
        setStats({
          collaborative_artists: response.data.collaborative_artists_count || 0,
          content_based_artists: response.data.content_based_artists_count || 0,
          followed_artists: response.data.followed_artists_count || 0
        });
        setLoading(false);
      })
      .catch(err => {
        console.error("❌ Error fetching home data:", err);
        // Fallback to random content
        Promise.all([
          fetch('http://localhost:8000/api/random-songs/').then(res => res.json()),
          fetch('http://localhost:8000/api/random-artists/').then(res => res.json())
        ])
          .then(([songsData, artistsData]) => {
            setSongs(songsData);
            setArtists(artistsData);
            setLoading(false);
          });
      });
  }, [token]);

  const handleLogout = () => {
    localStorage.removeItem("googleUser");
    localStorage.removeItem("google-id-token");
    setGoogleUser(null);
    navigate("/login");
  };

  const handleSongClick = (song) => {
    onSongSelect(song);
    navigate(`/song-details/${song.song_id}`);
  };

  const handleArtistClick = (artistId) => {
    navigate(`/artist/${artistId}`);
  };

  if (loading) {
    return (
      <div className="h-screen flex justify-center items-center overflow-hidden">
        <div className="flex gap-2">
          <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0s'}}></div>
          <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
          <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full text-white overflow-hidden">
      <div className="h-full bg-[#121212] rounded-lg p-6 overflow-y-auto">
        {/* Header Section */}
        <div className="mb-6">
          <h2 className="text-3xl font-bold">
            {hasPersonalization ? 'Welcome back!' : 'Good evening'}
          </h2>
          <p className="text-gray-400 text-sm mt-1">
            Discover your next favorite track
          </p>
        </div>

        {/* Artists Section */}
        {artists.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Mic2 className="w-5 h-5 text-green-500" />
                <h3 className="text-xl font-bold">
                  {hasPersonalization ? 'Recommended Artists' : 'Popular Artists'}
                </h3>
              </div>
              {hasPersonalization && (
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <TrendingUp className="w-3 h-3" />
                  <span>Personalized for you</span>
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-5 gap-4">
              {artists.map((artist, index) => (
                <div
                  key={index}
                  onClick={() => handleArtistClick(artist.artist_id)}
                  className="group bg-[#181818] hover:bg-[#282828] rounded-lg p-4 transition-all duration-300 cursor-pointer"
                >
                  {/* Artist Image */}
                  <div className="relative mb-4 aspect-square rounded-full overflow-hidden shadow-xl">
                    <img
                      src={artist.picture_url}
                      alt={artist.name}
                      className="w-full h-full object-cover"
                    />
                    {/* Play Button on Hover */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <button className="bg-green-500 hover:bg-green-400 rounded-full p-3 shadow-2xl hover:scale-110 transition-transform duration-200">
                        <Play className="w-5 h-5 text-black" fill="currentColor" />
                      </button>
                    </div>
                  </div>

                  {/* Artist Info */}
                  <div className="text-center">
                    <h3 className="font-bold text-white truncate text-sm mb-1">
                      {artist.name}
                    </h3>
                    <p className="text-xs text-gray-400 capitalize">Artist</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Songs Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Music2 className="w-5 h-5 text-green-500" />
              <h3 className="text-xl font-bold">
                {hasPersonalization ? 'Recommended Tracks' : 'Popular Tracks'}
              </h3>
            </div>
            {hasPersonalization && (
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Heart className="w-3 h-3" />
                <span>Based on your taste</span>
              </div>
            )}
          </div>
          {songs.length === 0 ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <Music2 className="w-20 h-20 text-gray-600 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-gray-400 mb-2">No songs available</h3>
                <p className="text-gray-500">Check back later for new music</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-6 gap-4 pb-4">
              {songs.map((song, index) => (
                <div
                  key={index}
                  onClick={() => handleSongClick(song)}
                  className="group relative bg-[#181818] hover:bg-[#282828] rounded-lg p-4 transition-all duration-300 cursor-pointer"
                >
                  {/* Album Cover */}
                  <div className="relative mb-3 aspect-square rounded-md overflow-hidden shadow-xl">
                    <img
                      src={song.album_cover}
                      alt={song.title || song.song_title}
                      className="w-full h-full object-cover"
                    />

                    {/* Play Button - Appears on Hover */}
                    <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                      <button className="bg-green-500 hover:bg-green-400 rounded-full p-3 shadow-2xl hover:scale-110 transition-transform duration-200">
                        <Play className="w-5 h-5 text-black" fill="currentColor" />
                      </button>
                    </div>
                  </div>

                  {/* Song Info */}
                  <div>
                    <h3 className="font-bold text-white truncate text-sm mb-1">
                      {song.title || song.song_title}
                    </h3>
                    <p className="text-xs text-gray-400 truncate">
                      {song.artist?.name || song.artist_name}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
