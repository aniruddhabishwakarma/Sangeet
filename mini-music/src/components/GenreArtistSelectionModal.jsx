import { useState, useEffect, useRef } from 'react';
import { X, Search, Music, Loader2, Check, UserPlus, UserCheck, Sparkles } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const GenreArtistSelectionModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1 = genres, 2 = artists
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [followedArtists, setFollowedArtists] = useState(new Set());
  const [saving, setSaving] = useState(false);
  const searchTimeoutRef = useRef(null);

  const availableGenres = [
    'Pop', 'Rock', 'Hip Hop', 'R&B', 'Jazz', 'Classical', 'Electronic',
    'Country', 'Reggae', 'Blues', 'Metal', 'Indie', 'Folk', 'Latin',
    'K-Pop', 'Soul', 'Funk', 'Disco', 'Punk', 'Alternative'
  ];

  const toggleGenre = (genre) => {
    setSelectedGenres(prev =>
      prev.includes(genre)
        ? prev.filter(g => g !== genre)
        : [...prev, genre]
    );
  };

  const searchArtists = async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      setSearching(false);
      return;
    }

    setSearching(true);
    try {
      const res = await axios.get(`http://localhost:8000/api/search/?q=${encodeURIComponent(query.trim())}`);

      // Extract artists from search results
      const artists = [];
      if (res.data.exact_artist) {
        artists.push(res.data.exact_artist);
      }
      if (res.data.multi_match_artists) {
        artists.push(...res.data.multi_match_artists);
      }

      // Remove duplicates based on artist_id
      const uniqueArtists = artists.filter((artist, index, self) =>
        index === self.findIndex((a) => a.artist_id === artist.artist_id)
      );

      setSearchResults(uniqueArtists);
    } catch (err) {
      console.error('Search failed:', err);
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  // Live search with debounce using useEffect
  useEffect(() => {
    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // If query is empty, clear results immediately
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setSearching(false);
      return;
    }

    // Set searching state immediately for better UX
    setSearching(true);

    // Debounce the actual search
    searchTimeoutRef.current = setTimeout(() => {
      searchArtists(searchQuery);
    }, 300); // Reduced from 500ms to 300ms for faster response

    // Cleanup function
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery]);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const toggleFollow = async (artistId) => {
    const token = localStorage.getItem('authToken');
    try {
      await axios.post(
        `http://localhost:8000/api/artist/${artistId}/follow/`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setFollowedArtists(prev => {
        const newSet = new Set(prev);
        if (newSet.has(artistId)) {
          newSet.delete(artistId);
          toast.success('Unfollowed artist');
        } else {
          newSet.add(artistId);
          toast.success('Following artist!');
        }
        return newSet;
      });
    } catch (err) {
      console.error('Follow failed:', err);
      toast.error('Failed to follow artist');
    }
  };

  const handleSaveGenres = async () => {
    if (selectedGenres.length === 0) {
      toast.error('Please select at least one genre');
      return;
    }

    setSaving(true);
    const token = localStorage.getItem('authToken');
    try {
      await axios.put(
        'http://localhost:8000/api/profile/update/',
        { favorite_genres: selectedGenres },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Genres saved!');
      setStep(2);
    } catch (err) {
      console.error('Failed to save genres:', err);
      toast.error('Failed to save genres');
    } finally {
      setSaving(false);
    }
  };

  const handleFinish = () => {
    if (followedArtists.size === 0) {
      toast('Follow at least one artist to get personalized recommendations!', {
        icon: '💡',
      });
    }
    onClose();
    navigate('/');
  };

  const handleSkip = () => {
    if (step === 1) {
      setStep(2);
    } else {
      handleFinish();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] rounded-2xl max-w-2xl w-full border border-zinc-700 shadow-2xl animate-slideUp max-h-[90vh] overflow-hidden flex flex-col">

        {/* Header */}
        <div className="p-6 border-b border-zinc-800 flex-shrink-0">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">
                  {step === 1 ? 'Choose Your Genres' : 'Follow Your Favorite Artists'}
                </h2>
                <p className="text-sm text-gray-400">
                  {step === 1
                    ? 'Select genres you love to get personalized recommendations'
                    : 'Search and follow artists to customize your feed'}
                </p>
              </div>
            </div>
            <button
              onClick={handleFinish}
              className="text-gray-400 hover:text-white transition-colors p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Progress Indicator */}
          <div className="flex items-center gap-2 mt-4">
            <div className={`h-1 flex-1 rounded-full ${step >= 1 ? 'bg-green-500' : 'bg-zinc-700'}`}></div>
            <div className={`h-1 flex-1 rounded-full ${step >= 2 ? 'bg-green-500' : 'bg-zinc-700'}`}></div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 1 ? (
            // Genre Selection
            <div>
              <div className="mb-4">
                <p className="text-sm text-gray-400">
                  Selected: <span className="text-green-500 font-semibold">{selectedGenres.length}</span> genre{selectedGenres.length !== 1 ? 's' : ''}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                {availableGenres.map((genre) => (
                  <button
                    key={genre}
                    onClick={() => toggleGenre(genre)}
                    className={`px-5 py-2.5 rounded-full font-medium text-sm transition-all flex items-center gap-2 ${
                      selectedGenres.includes(genre)
                        ? 'bg-green-500 text-black shadow-lg shadow-green-500/25'
                        : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
                    }`}
                  >
                    {selectedGenres.includes(genre) && <Check className="w-4 h-4" />}
                    {genre}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            // Artist Search & Follow
            <div>
              {/* Search Bar */}
              <div className="mb-6">
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    placeholder="Search for artists..."
                    className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg px-4 py-3 pl-12 focus:outline-none focus:border-green-500 transition-all"
                  />
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  {searching && (
                    <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 text-green-500 w-5 h-5 animate-spin" />
                  )}
                </div>
              </div>

              {/* Stats */}
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm text-gray-400">
                  Following: <span className="text-green-500 font-semibold">{followedArtists.size}</span> artist{followedArtists.size !== 1 ? 's' : ''}
                </p>
                {followedArtists.size > 0 && (
                  <p className="text-xs text-gray-500">
                    Great! Your feed will be personalized
                  </p>
                )}
              </div>

              {/* Search Results - Fixed height container to prevent flickering */}
              <div className="min-h-[400px] max-h-[400px] overflow-y-auto space-y-3 custom-scrollbar pr-2">
                {/* Loading State */}
                {searching && (
                  <div className="text-center py-12">
                    <Loader2 className="w-16 h-16 text-green-500 mx-auto mb-4 animate-spin" />
                    <p className="text-gray-400">Searching for artists...</p>
                  </div>
                )}

                {/* No Results */}
                {!searching && searchResults.length === 0 && searchQuery.trim() && (
                  <div className="text-center py-12">
                    <Music className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400">No artists found for "{searchQuery}"</p>
                    <p className="text-sm text-gray-500 mt-2">Try a different search term</p>
                  </div>
                )}

                {/* Empty State */}
                {!searching && searchResults.length === 0 && !searchQuery.trim() && (
                  <div className="text-center py-12">
                    <Search className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400">Search for your favorite artists</p>
                    <p className="text-sm text-gray-500 mt-2">Try searching for "Metallica", "Drake", "Taylor Swift", or "The Weeknd"</p>
                  </div>
                )}

                {/* Artist Results */}
                {!searching && searchResults.map((artist) => (
                  <div
                    key={artist.artist_id}
                    className="flex items-center gap-4 p-4 bg-zinc-800/50 rounded-xl hover:bg-zinc-800 transition-all border border-zinc-700/50"
                  >
                    <img
                      src={artist.picture_url}
                      alt={artist.name}
                      className="w-16 h-16 rounded-full object-cover ring-2 ring-zinc-700"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-white truncate">{artist.name}</h3>
                      <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
                        <span>{artist.followers?.toLocaleString() || 0} followers</span>
                        {artist.genres && artist.genres.length > 0 && (
                          <span>• {artist.genres.slice(0, 2).join(', ')}</span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => toggleFollow(artist.artist_id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
                        followedArtists.has(artist.artist_id)
                          ? 'bg-zinc-700 text-white hover:bg-zinc-600'
                          : 'bg-green-500 text-black hover:bg-green-600'
                      }`}
                    >
                      {followedArtists.has(artist.artist_id) ? (
                        <>
                          <UserCheck className="w-4 h-4" />
                          Following
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-4 h-4" />
                          Follow
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>

              {/* Custom Scrollbar Styles */}
              <style>{`
                .custom-scrollbar::-webkit-scrollbar {
                  width: 8px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                  background: rgba(255, 255, 255, 0.05);
                  border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                  background: rgba(34, 197, 94, 0.5);
                  border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                  background: rgba(34, 197, 94, 0.7);
                }
              `}</style>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-zinc-800 flex gap-3 flex-shrink-0">
          <button
            onClick={handleSkip}
            className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-gray-300 font-semibold py-3 px-4 rounded-lg transition-all"
          >
            {step === 1 ? 'Skip Genres' : 'Skip for Now'}
          </button>

          {step === 1 ? (
            <button
              onClick={handleSaveGenres}
              disabled={saving || selectedGenres.length === 0}
              className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-black font-bold py-3 px-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {saving ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Saving...
                </>
              ) : (
                'Continue to Artists'
              )}
            </button>
          ) : (
            <button
              onClick={handleFinish}
              className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-black font-bold py-3 px-4 rounded-lg transition-all flex items-center justify-center gap-2"
            >
              Get Started
              <Sparkles className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default GenreArtistSelectionModal;
