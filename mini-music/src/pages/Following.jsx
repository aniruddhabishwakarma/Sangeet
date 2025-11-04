import { Users, TrendingUp, Music, UserMinus, Sparkles, UserPlus, Lightbulb, UserCheck, Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useFollow } from '../context/FollowContext';
import { useState, useEffect } from 'react';
import axios from 'axios';

const Following = () => {
  const navigate = useNavigate();
  const { followingArtists, loading, toggleFollow } = useFollow();
  const [unfollowingId, setUnfollowingId] = useState(null);
  const [followingId, setFollowingId] = useState(null);
  const [insights, setInsights] = useState({
    similar_users: [],
    recommended_artists: [],
    similar_users_count: 0,
    total_followed_artists: 0
  });
  const [insightsLoading, setInsightsLoading] = useState(true);

  useEffect(() => {
    const fetchInsights = async () => {
      const token = localStorage.getItem('authToken');
      if (!token) {
        console.log('❌ No auth token found');
        setInsightsLoading(false);
        return;
      }

      if (followingArtists.length === 0) {
        console.log('⚠️ No followed artists, skipping insights fetch');
        setInsightsLoading(false);
        return;
      }

      console.log(`🔍 Fetching insights for ${followingArtists.length} followed artists...`);

      try {
        const response = await axios.get('http://localhost:8000/api/following-insights/', {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('📊 Following Insights Response:', response.data);
        console.log('🎯 Recommended Artists:', response.data.recommended_artists);
        console.log('🎯 Recommended Artists Count:', response.data.recommended_artists?.length || 0);
        console.log('👥 Similar Users Count:', response.data.similar_users_count || 0);

        if (!response.data.recommended_artists || response.data.recommended_artists.length === 0) {
          console.log('⚠️ No recommended artists found. This could mean:');
          console.log('   - No other users follow the same artists as you');
          console.log('   - Similar users don\'t follow any different artists');
        }

        setInsights(response.data);
        setInsightsLoading(false);
      } catch (err) {
        console.error('❌ Error fetching insights:', err);
        console.error('Error details:', err.response?.data);
        setInsightsLoading(false);
      }
    };

    if (!loading) {
      fetchInsights();
    }
  }, [followingArtists, loading]);

  const handleUnfollow = async (e, artistId) => {
    e.stopPropagation();
    setUnfollowingId(artistId);
    try {
      await toggleFollow(artistId);
    } catch (err) {
      console.error('Error unfollowing artist:', err);
    } finally {
      setUnfollowingId(null);
    }
  };

  const handleFollow = async (e, artistId) => {
    e.stopPropagation();
    setFollowingId(artistId);
    try {
      await toggleFollow(artistId);
      // Remove from recommended list after following
      setInsights(prev => ({
        ...prev,
        recommended_artists: prev.recommended_artists.filter(a => a.artist_id !== artistId)
      }));
    } catch (err) {
      console.error('Error following artist:', err);
    } finally {
      setFollowingId(null);
    }
  };

  const handleArtistClick = (artistId) => {
    navigate(`/artist/${artistId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#121212] text-white flex items-center justify-center">
        <div className="flex gap-2">
          <div className="w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
          <div className="w-3 h-3 bg-blue-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
          <div className="w-3 h-3 bg-blue-400 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#121212] text-white px-6 py-8">
      <div className="max-w-[1800px] mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-8 h-8 text-blue-500" />
            <h1 className="text-5xl font-black bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
              Following
            </h1>
          </div>
        </div>

        {/* Empty State */}
        {followingArtists.length === 0 ? (
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center max-w-md">
              <div className="w-40 h-40 mx-auto mb-8 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-full flex items-center justify-center relative">
                <Users className="w-20 h-20 text-blue-400" />
                <div className="absolute -inset-4 bg-gradient-to-r from-blue-400/20 to-purple-400/20 blur-2xl -z-10"></div>
              </div>
              <h2 className="text-4xl font-bold mb-4 text-white">Follow your favorite artists</h2>
              <p className="text-gray-400 mb-8 text-lg leading-relaxed">
                Discover and follow artists to keep up with their latest releases and never miss a beat
              </p>
              <button
                onClick={() => navigate('/')}
                className="bg-blue-500 hover:bg-blue-600 text-white font-bold px-8 py-3 rounded-full transition-all duration-300 hover:scale-105 shadow-lg shadow-blue-500/50"
              >
                Discover Artists
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Your Followed Artists Section */}
            <div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                {followingArtists.map((artist) => (
              <div
                key={artist.artist_id}
                className="group cursor-pointer"
                onClick={() => handleArtistClick(artist.artist_id)}
              >
                <div className="relative bg-white/5 hover:bg-white/10 rounded-2xl p-5 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/20">
                  {/* Artist Image */}
                  <div className="relative mb-4">
                    <div className="w-full aspect-square rounded-full overflow-hidden bg-gradient-to-br from-blue-500/20 to-purple-500/20 p-1">
                      <img
                        src={artist.picture_url}
                        alt={artist.name}
                        className="w-full h-full rounded-full object-cover ring-2 ring-white/10 group-hover:ring-blue-500/50 transition-all duration-300"
                      />
                    </div>

                    {/* Unfollow Button */}
                    <button
                      onClick={(e) => handleUnfollow(e, artist.artist_id)}
                      disabled={unfollowingId === artist.artist_id}
                      className="absolute -top-2 -right-2 w-10 h-10 bg-blue-500 hover:bg-red-500 rounded-full flex items-center justify-center transition-all duration-300 opacity-0 group-hover:opacity-100 hover:scale-110 shadow-lg disabled:opacity-50"
                      title="Unfollow"
                    >
                      {unfollowingId === artist.artist_id ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      ) : (
                        <UserMinus className="w-5 h-5 text-white" />
                      )}
                    </button>

                    {/* Verified Badge */}
                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-blue-500 text-white px-2 py-0.5 rounded-full text-xs font-bold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      Following
                    </div>
                  </div>

                  {/* Artist Info */}
                  <div className="text-center space-y-2">
                    <h3 className="font-bold text-white truncate group-hover:text-blue-400 transition-colors text-base">
                      {artist.name}
                    </h3>

                    {/* Stats */}
                    <div className="flex items-center justify-center gap-3 text-xs text-gray-400">
                      <div className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        <span>{(artist.followers / 1000000).toFixed(1)}M</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" />
                        <span>{artist.popularity}</span>
                      </div>
                    </div>

                    {/* Genres */}
                    {artist.genres && artist.genres.length > 0 && (
                      <div className="flex items-center justify-center gap-1 text-xs text-gray-500">
                        <Music className="w-3 h-3" />
                        <span className="truncate">{artist.genres.slice(0, 2).join(', ')}</span>
                      </div>
                    )}

                    {/* Followed Date */}
                    <p className="text-xs text-gray-500">
                      {new Date(artist.followed_at).toLocaleDateString('en-US', {
                        month: 'short',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

            {/* Recommended Artists Section - Similar Users Like These */}
            {!insightsLoading && insights.recommended_artists && insights.recommended_artists.length > 0 && (
              <div className="mt-12">
                <div className="flex items-center gap-3 mb-2">
                  <Lightbulb className="w-6 h-6 text-green-500" />
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-green-200 bg-clip-text text-transparent">
                    Similar users like this
                  </h2>
                </div>
                <p className="text-gray-400 mb-6 text-sm">
                  Based on {insights.similar_users_count} users with similar taste
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                  {insights.recommended_artists.map((artist) => (
                    <div
                      key={artist.artist_id}
                      className="group cursor-pointer"
                      onClick={() => handleArtistClick(artist.artist_id)}
                    >
                      <div className="relative bg-white/5 hover:bg-white/10 rounded-2xl p-5 transition-all duration-300 hover:shadow-2xl hover:shadow-green-500/20">
                        {/* Artist Image */}
                        <div className="relative mb-4">
                          <div className="w-full aspect-square rounded-full overflow-hidden bg-gradient-to-br from-green-500/20 to-emerald-500/20 p-1">
                            <img
                              src={artist.picture_url}
                              alt={artist.name}
                              className="w-full h-full rounded-full object-cover ring-2 ring-white/10 group-hover:ring-green-500/50 transition-all duration-300"
                            />
                          </div>

                          {/* Follow Button */}
                          <button
                            onClick={(e) => handleFollow(e, artist.artist_id)}
                            disabled={followingId === artist.artist_id}
                            className="absolute -top-2 -right-2 w-10 h-10 bg-green-500 hover:bg-green-600 rounded-full flex items-center justify-center transition-all duration-300 opacity-0 group-hover:opacity-100 hover:scale-110 shadow-lg disabled:opacity-50"
                            title="Follow"
                          >
                            {followingId === artist.artist_id ? (
                              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                              <UserPlus className="w-5 h-5 text-white" />
                            )}
                          </button>

                          {/* Recommendation Badge */}
                          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-green-500 text-black px-2 py-0.5 rounded-full text-xs font-bold flex items-center gap-1">
                            <Heart className="w-3 h-3" fill="currentColor" />
                            {artist.recommended_by_count || 0}
                          </div>
                        </div>

                        {/* Artist Info */}
                        <div className="text-center space-y-2">
                          <h3 className="font-bold text-white truncate group-hover:text-green-400 transition-colors text-base">
                            {artist.name}
                          </h3>

                          {/* Stats */}
                          <div className="flex items-center justify-center gap-3 text-xs text-gray-400">
                            <div className="flex items-center gap-1">
                              <Users className="w-3 h-3" />
                              <span>{(artist.followers / 1000000).toFixed(1)}M</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <TrendingUp className="w-3 h-3" />
                              <span>{artist.popularity}</span>
                            </div>
                          </div>

                          {/* Genres */}
                          {artist.genres && artist.genres.length > 0 && (
                            <div className="flex items-center justify-center gap-1 text-xs text-gray-500">
                              <Music className="w-3 h-3" />
                              <span className="truncate">{artist.genres.slice(0, 2).join(', ')}</span>
                            </div>
                          )}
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
    </div>
  );
};

export default Following;
  