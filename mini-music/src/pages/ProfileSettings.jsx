import { useState, useEffect } from 'react';
import { User, Mail, MapPin, Calendar, Phone, Globe, Twitter, Instagram, Award, Edit3, Save, X } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useUser } from '../context/UserContext';

const ProfileSettings = () => {
  const { refetchUser } = useUser();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    given_name: '',
    family_name: '',
    bio: '',
    location: '',
    date_of_birth: '',
    phone_number: '',
    website: '',
    twitter_handle: '',
    instagram_handle: '',
    favorite_genres: [],
  });

  const token = localStorage.getItem('authToken');

  // Available genres for selection
  const availableGenres = [
    'Pop', 'Rock', 'Hip Hop', 'R&B', 'Jazz', 'Classical', 'Electronic',
    'Country', 'Reggae', 'Blues', 'Metal', 'Indie', 'Folk', 'Latin',
    'K-Pop', 'Soul', 'Funk', 'Disco', 'Punk', 'Alternative'
  ];

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/profile/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(res.data);

      // Extract full_name from API response (format: "FirstName LastName")
      const fullName = res.data.full_name || '';
      const [firstName, ...lastNameParts] = fullName.split(' ');
      const lastName = lastNameParts.join(' ');

      setFormData({
        // Use given_name/family_name if available, otherwise use first_name/last_name from full_name
        given_name: res.data.given_name || firstName || '',
        family_name: res.data.family_name || lastName || '',
        bio: res.data.bio || '',
        location: res.data.location || '',
        date_of_birth: res.data.date_of_birth || '',
        phone_number: res.data.phone_number || '',
        website: res.data.website || '',
        twitter_handle: res.data.twitter_handle || '',
        instagram_handle: res.data.instagram_handle || '',
        favorite_genres: res.data.favorite_genres || [],
      });
      setLoading(false);
    } catch (err) {
      console.error('Error fetching profile:', err);
      toast.error('Failed to load profile');
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const toggleGenre = (genre) => {
    setFormData(prev => ({
      ...prev,
      favorite_genres: prev.favorite_genres.includes(genre)
        ? prev.favorite_genres.filter(g => g !== genre)
        : [...prev.favorite_genres, genre]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await axios.put(
        'http://localhost:8000/api/profile/update/',
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProfile(res.data);
      setIsEditing(false);
      toast.success('Profile updated successfully!');

      // Refetch user data to update navbar
      if (refetchUser) {
        refetchUser();
      }
    } catch (err) {
      console.error('Error updating profile:', err);
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      given_name: profile.given_name || '',
      family_name: profile.family_name || '',
      bio: profile.bio || '',
      location: profile.location || '',
      date_of_birth: profile.date_of_birth || '',
      phone_number: profile.phone_number || '',
      website: profile.website || '',
      twitter_handle: profile.twitter_handle || '',
      instagram_handle: profile.instagram_handle || '',
      favorite_genres: profile.favorite_genres || [],
    });
    setIsEditing(false);
  };

  if (loading) {
    return (
      <div className="h-screen flex justify-center items-center">
        <div className="flex gap-2">
          <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
          <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
          <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
        </div>
      </div>
    );
  }

  const completionPercentage = profile?.profile_completion || 0;
  const completionColor = completionPercentage < 50 ? 'text-red-500' : completionPercentage < 80 ? 'text-yellow-500' : 'text-green-500';
  const progressColor = completionPercentage < 50 ? 'bg-red-500' : completionPercentage < 80 ? 'bg-yellow-500' : 'bg-green-500';

  return (
    <div className="h-full text-white overflow-hidden">
      <div className="h-full bg-[#121212] rounded-lg p-6 overflow-y-auto">

        {/* Header with Profile Completion */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold mb-2">Profile Settings</h1>
              <p className="text-gray-400">Manage your personal information</p>
            </div>

            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-black font-semibold px-5 py-2.5 rounded-lg transition-all"
              >
                <Edit3 className="w-4 h-4" />
                Edit Profile
              </button>
            )}
          </div>

          {/* Profile Completion Card */}
          <div className="bg-gradient-to-r from-[#181818] to-[#282828] rounded-xl p-6 border border-zinc-700">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <Award className={`w-6 h-6 ${completionColor}`} />
                <div>
                  <h3 className="text-xl font-bold">Profile Completion</h3>
                  <p className="text-sm text-gray-400">Complete your profile to unlock all features</p>
                </div>
              </div>
              <span className={`text-3xl font-black ${completionColor}`}>
                {completionPercentage}%
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-zinc-700 rounded-full h-3 overflow-hidden">
              <div
                className={`h-full ${progressColor} transition-all duration-500 rounded-full`}
                style={{ width: `${completionPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Profile Form */}
        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Profile Picture & Basic Info */}
          <div className="bg-[#181818] rounded-xl p-6 border border-zinc-700">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <User className="w-6 h-6 text-green-500" />
              Basic Information
            </h2>

            <div className="flex items-start gap-6 mb-6">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center flex-shrink-0">
                {profile?.profile_picture ? (
                  <img src={profile.profile_picture} alt="Profile" className="w-full h-full rounded-full object-cover" />
                ) : (
                  <User className="w-12 h-12 text-white" />
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold">{profile?.username}</h3>
                <p className="text-gray-400 flex items-center gap-2 mt-1">
                  <Mail className="w-4 h-4" />
                  {profile?.email}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  {profile?.is_google_user ? 'Logged in with Google' : 'Email & Password Account'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">First Name</label>
                <input
                  type="text"
                  name="given_name"
                  value={formData.given_name}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-green-500 disabled:opacity-60 disabled:cursor-not-allowed"
                  placeholder="Enter first name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Last Name</label>
                <input
                  type="text"
                  name="family_name"
                  value={formData.family_name}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-green-500 disabled:opacity-60 disabled:cursor-not-allowed"
                  placeholder="Enter last name"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-400 mb-2">Bio</label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                disabled={!isEditing}
                rows={3}
                maxLength={500}
                className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-green-500 disabled:opacity-60 disabled:cursor-not-allowed resize-none"
                placeholder="Tell us about yourself..."
              />
              <p className="text-xs text-gray-500 mt-1 text-right">{formData.bio.length}/500</p>
            </div>
          </div>

          {/* Contact Information */}
          <div className="bg-[#181818] rounded-xl p-6 border border-zinc-700">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Phone className="w-6 h-6 text-green-500" />
              Contact Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Location
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-green-500 disabled:opacity-60 disabled:cursor-not-allowed"
                  placeholder="City, Country"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Date of Birth
                </label>
                <input
                  type="date"
                  name="date_of_birth"
                  value={formData.date_of_birth}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-green-500 disabled:opacity-60 disabled:cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2 flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone_number"
                  value={formData.phone_number}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-green-500 disabled:opacity-60 disabled:cursor-not-allowed"
                  placeholder="+1 (555) 000-0000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2 flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  Website
                </label>
                <input
                  type="url"
                  name="website"
                  value={formData.website}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-green-500 disabled:opacity-60 disabled:cursor-not-allowed"
                  placeholder="https://example.com"
                />
              </div>
            </div>
          </div>

          {/* Social Media */}
          <div className="bg-[#181818] rounded-xl p-6 border border-zinc-700">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Twitter className="w-6 h-6 text-green-500" />
              Social Media
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2 flex items-center gap-2">
                  <Twitter className="w-4 h-4" />
                  Twitter Handle
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">@</span>
                  <input
                    type="text"
                    name="twitter_handle"
                    value={formData.twitter_handle}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg pl-8 pr-4 py-2.5 focus:outline-none focus:border-green-500 disabled:opacity-60 disabled:cursor-not-allowed"
                    placeholder="yourusername"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2 flex items-center gap-2">
                  <Instagram className="w-4 h-4" />
                  Instagram Handle
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">@</span>
                  <input
                    type="text"
                    name="instagram_handle"
                    value={formData.instagram_handle}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg pl-8 pr-4 py-2.5 focus:outline-none focus:border-green-500 disabled:opacity-60 disabled:cursor-not-allowed"
                    placeholder="yourusername"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Favorite Genres */}
          <div className="bg-[#181818] rounded-xl p-6 border border-zinc-700">
            <h2 className="text-2xl font-bold mb-6">Favorite Genres</h2>
            <p className="text-gray-400 text-sm mb-4">Select your favorite music genres (select multiple)</p>

            <div className="flex flex-wrap gap-2">
              {availableGenres.map((genre) => (
                <button
                  key={genre}
                  type="button"
                  onClick={() => isEditing && toggleGenre(genre)}
                  disabled={!isEditing}
                  className={`px-4 py-2 rounded-full font-medium text-sm transition-all ${
                    formData.favorite_genres.includes(genre)
                      ? 'bg-green-500 text-black'
                      : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
                  } ${!isEditing && 'opacity-60 cursor-not-allowed'}`}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          {isEditing && (
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={handleCancel}
                className="flex items-center gap-2 bg-zinc-700 hover:bg-zinc-600 text-white font-semibold px-6 py-3 rounded-lg transition-all"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-black font-semibold px-6 py-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default ProfileSettings;
