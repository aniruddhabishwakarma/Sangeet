import { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const FollowContext = createContext();

export const useFollow = () => {
  const context = useContext(FollowContext);
  if (!context) {
    throw new Error('useFollow must be used within a FollowProvider');
  }
  return context;
};

export const FollowProvider = ({ children }) => {
  const [followingArtists, setFollowingArtists] = useState([]);
  const [loading, setLoading] = useState(false);
  const [followStatusCache, setFollowStatusCache] = useState({});

  // Fetch all following artists
  const fetchFollowingArtists = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        setFollowingArtists([]);
        return;
      }

      const response = await axios.get(
        'http://localhost:8000/api/following-artists/',
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setFollowingArtists(response.data);

      // Update cache
      const cache = {};
      response.data.forEach(artist => {
        cache[artist.artist_id] = true;
      });
      setFollowStatusCache(cache);
    } catch (err) {
      console.error('Error fetching following artists:', err);
      setFollowingArtists([]);
    } finally {
      setLoading(false);
    }
  };

  // Check if user is following an artist
  const isFollowing = (artistId) => {
    return followStatusCache[artistId] || false;
  };

  // Toggle follow status
  const toggleFollow = async (artistId) => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await axios.post(
        `http://localhost:8000/api/artist/${artistId}/follow/`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const isNowFollowing = response.data.is_following;

      // Update cache
      setFollowStatusCache(prev => ({
        ...prev,
        [artistId]: isNowFollowing
      }));

      // Update following list
      if (isNowFollowing) {
        // Fetch the artist details to add to the list
        fetchFollowingArtists();
      } else {
        // Remove from list
        setFollowingArtists(prev =>
          prev.filter(artist => artist.artist_id !== artistId)
        );
      }

      return isNowFollowing;
    } catch (err) {
      console.error('Error toggling follow:', err);
      throw err;
    }
  };

  // Check follow status for a specific artist
  const checkFollowStatus = async (artistId) => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await axios.get(
        `http://localhost:8000/api/artist/${artistId}/is-following/`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const isFollowingArtist = response.data.is_following;

      // Update cache
      setFollowStatusCache(prev => ({
        ...prev,
        [artistId]: isFollowingArtist
      }));

      return isFollowingArtist;
    } catch (err) {
      console.error('Error checking follow status:', err);
      return false;
    }
  };

  // Initial fetch and refetch on auth changes
  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (token) {
      fetchFollowingArtists();
    } else {
      // Clear data if no token
      setFollowingArtists([]);
      setFollowStatusCache({});
    }

    // Listen for auth changes
    const handleAuthUpdate = () => {
      const newToken = localStorage.getItem("authToken");
      if (newToken) {
        fetchFollowingArtists();
      } else {
        setFollowingArtists([]);
        setFollowStatusCache({});
      }
    };

    window.addEventListener("auth-updated", handleAuthUpdate);
    return () => {
      window.removeEventListener("auth-updated", handleAuthUpdate);
    };
  }, []);

  const value = {
    followingArtists,
    loading,
    isFollowing,
    toggleFollow,
    checkFollowStatus,
    refreshFollowing: fetchFollowingArtists
  };

  return (
    <FollowContext.Provider value={value}>
      {children}
    </FollowContext.Provider>
  );
};
