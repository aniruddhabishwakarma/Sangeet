import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Users, Mic2, Music, Heart, MessageCircle, UserPlus, TrendingUp, Activity } from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const token = localStorage.getItem('adminToken');
    console.log('🔑 Admin Token:', token ? 'Present' : 'Missing');
    try {
      console.log('📡 Fetching admin stats from API...');
      const response = await axios.get('http://localhost:8000/api/admin/dashboard-stats/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Stats received:', response.data);
      setStats(response.data);
      setLoading(false);
    } catch (err) {
      console.error('❌ Error fetching stats:', err);
      console.error('Response:', err.response?.data);
      console.error('Status:', err.response?.status);
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate('/admin/login');
      }
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex gap-2">
          <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0s'}}></div>
          <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
          <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
              {/* Stats Overview */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {/* Total Users */}
                <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/20 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                      <Users className="w-6 h-6 text-blue-500" />
                    </div>
                    <span className="text-xs text-blue-400 bg-blue-500/10 px-2 py-1 rounded-lg">
                      +{stats?.recent_activity?.new_users_week || 0} this week
                    </span>
                  </div>
                  <h3 className="text-3xl font-black text-white mb-1">
                    {stats?.overview?.total_users?.toLocaleString() || 0}
                  </h3>
                  <p className="text-sm text-gray-400">Total Users</p>
                </div>

                {/* Total Artists */}
                <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border border-purple-500/20 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                      <Mic2 className="w-6 h-6 text-purple-500" />
                    </div>
                    <TrendingUp className="w-5 h-5 text-purple-400" />
                  </div>
                  <h3 className="text-3xl font-black text-white mb-1">
                    {stats?.overview?.total_artists?.toLocaleString() || 0}
                  </h3>
                  <p className="text-sm text-gray-400">Total Artists</p>
                </div>

                {/* Total Songs */}
                <div className="bg-gradient-to-br from-pink-500/10 to-pink-600/5 border border-pink-500/20 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-pink-500/20 rounded-xl flex items-center justify-center">
                      <Music className="w-6 h-6 text-pink-500" />
                    </div>
                    <Activity className="w-5 h-5 text-pink-400" />
                  </div>
                  <h3 className="text-3xl font-black text-white mb-1">
                    {stats?.overview?.total_songs?.toLocaleString() || 0}
                  </h3>
                  <p className="text-sm text-gray-400">Total Songs</p>
                </div>

                {/* Total Likes */}
                <div className="bg-gradient-to-br from-green-500/10 to-green-600/5 border border-green-500/20 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                      <Heart className="w-6 h-6 text-green-500" />
                    </div>
                    <span className="text-xs text-green-400 bg-green-500/10 px-2 py-1 rounded-lg">
                      +{stats?.recent_activity?.new_likes_week || 0} this week
                    </span>
                  </div>
                  <h3 className="text-3xl font-black text-white mb-1">
                    {stats?.overview?.total_likes?.toLocaleString() || 0}
                  </h3>
                  <p className="text-sm text-gray-400">Total Likes</p>
                </div>
              </div>

              {/* Secondary Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-[#181818] border border-white/5 rounded-2xl p-6 hover:bg-[#282828] transition-all duration-200">
                  <div className="flex items-center gap-3 mb-4">
                    <MessageCircle className="w-5 h-5 text-orange-500" />
                    <h4 className="font-bold text-white">Comments</h4>
                  </div>
                  <p className="text-2xl font-black text-white">
                    {stats?.overview?.total_comments?.toLocaleString() || 0}
                  </p>
                  <p className="text-sm text-gray-400 mt-1">
                    +{stats?.recent_activity?.new_comments_week || 0} this week
                  </p>
                </div>

                <div className="bg-[#181818] border border-white/5 rounded-2xl p-6 hover:bg-[#282828] transition-all duration-200">
                  <div className="flex items-center gap-3 mb-4">
                    <UserPlus className="w-5 h-5 text-blue-500" />
                    <h4 className="font-bold text-white">Follows</h4>
                  </div>
                  <p className="text-2xl font-black text-white">
                    {stats?.overview?.total_follows?.toLocaleString() || 0}
                  </p>
                  <p className="text-sm text-gray-400 mt-1">
                    +{stats?.recent_activity?.new_follows_week || 0} this week
                  </p>
                </div>

                <div className="bg-[#181818] border border-white/5 rounded-2xl p-6 hover:bg-[#282828] transition-all duration-200">
                  <div className="flex items-center gap-3 mb-4">
                    <Music className="w-5 h-5 text-purple-500" />
                    <h4 className="font-bold text-white">Playlists</h4>
                  </div>
                  <p className="text-2xl font-black text-white">
                    {stats?.overview?.total_playlists?.toLocaleString() || 0}
                  </p>
                  <p className="text-sm text-gray-400 mt-1">User created</p>
                </div>
              </div>

              {/* Top Content */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Artists */}
                <div className="bg-[#181818] border border-white/5 rounded-2xl p-6">
                  <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <Mic2 className="w-5 h-5 text-purple-500" />
                    Top Artists
                    <span className="text-xs text-gray-400 font-normal ml-auto">By Follows</span>
                  </h3>
                  <div className="space-y-3">
                    {stats?.top_data?.top_artists?.map((artist, index) => (
                      <div key={artist.artist_id} className="flex items-center gap-4 p-3 bg-black/30 rounded-xl hover:bg-[#282828] transition-all duration-200 cursor-pointer group">
                        <span className={`text-2xl font-black w-8 ${
                          index === 0 ? 'text-yellow-500' :
                          index === 1 ? 'text-gray-300' :
                          'text-orange-600'
                        }`}>{index + 1}</span>
                        <img
                          src={artist.picture_url}
                          alt={artist.name}
                          className="w-12 h-12 rounded-full object-cover ring-2 ring-white/10"
                        />
                        <div className="flex-1">
                          <p className="font-semibold text-white group-hover:text-green-400 transition-colors">{artist.name}</p>
                          <p className="text-sm text-gray-400">{artist.follow_count} follows</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-purple-400">{artist.popularity}/100</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Top Songs */}
                <div className="bg-[#181818] border border-white/5 rounded-2xl p-6">
                  <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <Music className="w-5 h-5 text-pink-500" />
                    Top Songs
                    <span className="text-xs text-gray-400 font-normal ml-auto">By Likes</span>
                  </h3>
                  <div className="space-y-3">
                    {stats?.top_data?.top_songs?.map((song, index) => (
                      <div key={song.song_id} className="flex items-center gap-4 p-3 bg-black/30 rounded-xl hover:bg-[#282828] transition-all duration-200 cursor-pointer group">
                        <span className={`text-2xl font-black w-8 ${
                          index === 0 ? 'text-yellow-500' :
                          index === 1 ? 'text-gray-300' :
                          'text-orange-600'
                        }`}>{index + 1}</span>
                        <img
                          src={song.cover_url}
                          alt={song.title}
                          className="w-12 h-12 rounded object-cover ring-2 ring-white/10"
                        />
                        <div className="flex-1">
                          <p className="font-semibold text-white group-hover:text-green-400 transition-colors">{song.title}</p>
                          <p className="text-sm text-gray-400">{song.artist_name}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-red-400 flex items-center gap-1">
                            <Heart className="w-4 h-4 fill-red-400" />
                            {song.like_count}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
  );
};

export default AdminDashboard;
