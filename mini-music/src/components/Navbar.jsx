import React, { useState, useRef, useEffect } from "react";
import { useUser } from "../context/UserContext";
import { Search, X, User, LogOut, Settings, ChevronDown, Clock, Sparkles } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useSearch } from "../context/SearchContext";
import axios from "axios";
import ProfileCompletionModal from "./ProfileCompletionModal";

const Navbar = () => {
  const { user, logout, loading } = useUser();
  const { searchQuery, setSearchQuery } = useSearch();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const res = await axios.get("http://localhost:8000/api/search-history/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSearchHistory(res.data.reverse()); // recent first
    } catch (err) {
      console.error("Failed to fetch search history", err);
    }
  };

  const deleteKeyword = async (id) => {
    try {
      const token = localStorage.getItem("authToken");
      await axios.delete(`http://localhost:8000/api/delete-search-keyword/${id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSearchHistory(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  const clearAllHistory = async () => {
    try {
      const token = localStorage.getItem("authToken");
      await axios.delete("http://localhost:8000/api/clear-search-history/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSearchHistory([]);
      setHistoryOpen(false);
    } catch (err) {
      console.error("Clear all failed", err);
    }
  };

  const handleSearchSubmit = async (e) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      const trimmed = searchQuery.trim();
      try {
        const res = await axios.get(`http://localhost:8000/api/search/?q=${encodeURIComponent(trimmed)}`);
        const { exact_song, exact_artist } = res.data;

        if (exact_song || exact_artist) {
          
          const token = localStorage.getItem("authToken");
          await axios.post("http://localhost:8000/api/save-search-keyword/", {
            keyword: trimmed,
            song_id: exact_song?.id || null,
            artist_id: exact_artist?.artist_id || null,
          }, {
            headers: { Authorization: `Bearer ${token}` },
          });
        }

        navigate(`/search?q=${encodeURIComponent(trimmed)}`);
        setHistoryOpen(false);
      } catch (err) {
        console.error("Search failed", err);
      }
    }
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        !dropdownRef.current?.contains(e.target) &&
        !inputRef.current?.contains(e.target)
      ) {
        setDropdownOpen(false);
        setHistoryOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      <ProfileCompletionModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        profileCompletion={user?.profile_completion || 0}
      />
      <div className="w-full fixed h-16 bg-gradient-to-b from-black to-black/95 backdrop-blur-lg flex items-center justify-between px-6 z-50 border-b border-white/5">
      {/* Left Section */}
      <div className="flex items-center gap-6 w-80">
        <Link to="/" className="text-white text-xl font-bold hover:scale-105 transition-all duration-300 flex items-center gap-2 group">
          <span className="text-2xl group-hover:rotate-12 transition-transform duration-300">🎧</span>
          <span className="bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent">saṅgeet</span>
        </Link>
      </div>

      {/* Center - Enhanced Search Box */}
      <div className="flex-1 max-w-2xl relative" ref={dropdownRef}>
        <div className="relative group">
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearchSubmit}
            onFocus={() => {
              fetchHistory();
              setHistoryOpen(true);
            }}
            placeholder="Search for songs, artists, or albums..."
            className="w-full rounded-full px-6 py-3 pl-14 text-sm bg-[#1a1a1a] text-white placeholder-gray-500 outline-none border border-transparent hover:border-white/10 focus:border-green-500/50 transition-all duration-300 focus:bg-[#242424] focus:shadow-lg focus:shadow-green-500/10"
          />
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-green-500 h-5 w-5 transition-colors duration-300" />
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery('');
                setHistoryOpen(false);
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors duration-200 p-1 hover:bg-white/10 rounded-full"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Enhanced Search History Dropdown */}
        {historyOpen && searchHistory.length > 0 && (
          <div className="absolute top-full left-0 w-full mt-3 bg-[#282828] rounded-2xl shadow-2xl shadow-black/50 z-[999] overflow-hidden border border-white/10 backdrop-blur-xl">
            <div className="px-4 py-3 border-b border-white/5 flex items-center gap-2">
              <Clock className="w-4 h-4 text-green-500" />
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Recent Searches</span>
            </div>
            <ul className="max-h-96 overflow-y-auto custom-scrollbar">
              {[...searchHistory].slice(0, 6).reverse().map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between hover:bg-white/5 px-4 py-3 transition-all duration-200 group border-b border-white/5 last:border-0"
                >
                  <div
                    className="flex items-center gap-3 cursor-pointer flex-1"
                    onClick={() => {
                      setSearchQuery(item.keyword);
                      navigate(`/search?q=${encodeURIComponent(item.keyword)}`);
                      setHistoryOpen(false);
                    }}
                  >
                    {item.type === "song" ? (
                      <>
                        <div className="relative">
                          <img src={item.cover_url} alt={item.title} className="w-12 h-12 rounded-lg object-cover shadow-lg" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent rounded-lg"></div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-white truncate group-hover:text-green-400 transition-colors">{item.title}</p>
                          <p className="text-xs text-gray-400 truncate">Song • {item.artist}</p>
                        </div>
                      </>
                    ) : item.type === "artist" ? (
                      <>
                        <div className="relative">
                          <img src={item.picture_url} alt={item.artist_name} className="w-12 h-12 rounded-full object-cover shadow-lg ring-2 ring-white/10" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-white truncate group-hover:text-green-400 transition-colors">{item.artist_name}</p>
                          <p className="text-xs text-gray-400">Artist</p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-green-500/20 to-blue-500/20 flex items-center justify-center">
                          <Search className="w-5 h-5 text-green-500" />
                        </div>
                        <p className="text-sm font-medium text-white group-hover:text-green-400 transition-colors">{item.keyword}</p>
                      </>
                    )}
                  </div>
                  <button
                    onClick={() => deleteKeyword(item.id)}
                    className="text-gray-500 hover:text-white p-2 rounded-full hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-all duration-200"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>

            {/* Clear All Footer */}
            <div className="flex justify-between items-center px-4 py-3 bg-white/5 border-t border-white/10">
              <span className="text-xs text-gray-500 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                {searchHistory.length} recent searches
              </span>
              <button
                onClick={clearAllHistory}
                className="text-xs text-gray-400 hover:text-white font-semibold transition-colors hover:underline"
              >
                Clear all
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Right Section - Enhanced User Menu */}
      <div className="flex items-center gap-3 w-80 justify-end">
        {!loading && user && (
          <div className="relative">
            <button
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="group relative flex items-center gap-2 bg-white/5 hover:bg-white/10 rounded-full p-1 transition-all duration-300 hover:scale-105 border border-transparent hover:border-white/20"
            >
              <img
                src={user.profile_picture || "https://i.pravatar.cc/40"}
                alt="Profile"
                className="w-9 h-9 rounded-full object-cover ring-2 ring-green-500/50 group-hover:ring-green-500 transition-all duration-300"
              />
              <ChevronDown className={`w-4 h-4 text-gray-400 group-hover:text-white mr-1 transition-all duration-300 ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Enhanced Dropdown Menu */}
            {dropdownOpen && (
              <div
                className="absolute right-0 mt-3 w-64 bg-[#282828] rounded-2xl shadow-2xl shadow-black/50 overflow-hidden z-50 border border-white/10 backdrop-blur-xl animate-slideDown"
                onClick={(e) => e.stopPropagation()}
              >
                {/* User Info Header */}
                <div className="px-4 py-4 bg-gradient-to-br from-green-500/10 to-blue-500/10 border-b border-white/10">
                  <div className="flex items-center gap-3 mb-3">
                    <img
                      src={user.profile_picture || "https://i.pravatar.cc/40"}
                      alt="Profile"
                      className="w-12 h-12 rounded-full object-cover ring-2 ring-green-500/50"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-white truncate">{user.username || 'User'}</p>
                      <p className="text-xs text-gray-400 truncate">{user.email || 'user@example.com'}</p>
                    </div>
                  </div>

                  {/* Profile Completion Indicator */}
                  {user.profile_completion !== undefined && (
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs text-gray-400">Profile Completion</span>
                        <span className={`text-xs font-bold ${
                          user.profile_completion < 50 ? 'text-red-400' :
                          user.profile_completion < 80 ? 'text-yellow-400' : 'text-green-400'
                        }`}>
                          {user.profile_completion}%
                        </span>
                      </div>
                      <div className="w-full bg-zinc-700 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 ${
                            user.profile_completion < 50 ? 'bg-red-500' :
                            user.profile_completion < 80 ? 'bg-yellow-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${user.profile_completion}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Menu Items */}
                <div className="p-2">
                  <button
                    onMouseDown={() => {
                      setDropdownOpen(false);
                      navigate('/profile');
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 rounded-xl text-white transition-all duration-200 group"
                  >
                    <div className="w-9 h-9 rounded-lg bg-white/5 group-hover:bg-green-500/20 flex items-center justify-center transition-all duration-200">
                      <Settings className="w-5 h-5 text-gray-400 group-hover:text-green-500 transition-colors" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-semibold">Profile Settings</p>
                      <p className="text-xs text-gray-500">Manage your profile</p>
                    </div>
                  </button>
                </div>

                <div className="h-px bg-white/10 my-2"></div>

                {/* Logout Button */}
                <div className="p-2">
                  <button
                    onMouseDown={logout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-white hover:bg-red-500/10 rounded-xl transition-all duration-200 group"
                  >
                    <div className="w-9 h-9 rounded-lg bg-white/5 group-hover:bg-red-500/20 flex items-center justify-center transition-all duration-200">
                      <LogOut className="w-5 h-5 text-gray-400 group-hover:text-red-500 transition-colors" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-semibold group-hover:text-red-400 transition-colors">Log out</p>
                      <p className="text-xs text-gray-500">Sign out of your account</p>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
    </>
  );
};

export default Navbar;
