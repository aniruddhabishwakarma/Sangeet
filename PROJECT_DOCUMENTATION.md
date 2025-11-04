# Music Recommender System (MRS) - Project Documentation

## 📋 Project Overview

**saṅgeet** is a full-stack music streaming and recommendation web application that integrates with Spotify's API to provide users with a premium music experience. The platform allows users to discover, stream, and manage their favorite music with social features like following artists, creating playlists, and interacting with the community.

## 🏗️ Architecture

### Technology Stack

**Frontend:**
- React 19.0.0 + Vite 6.2.0
- React Router DOM 7.4.0 (Client-side routing)
- Tailwind CSS (Styling via CDN)
- Axios 1.8.4 (HTTP client)
- Lucide React (Icons)
- React Hot Toast (Notifications)
- Context API (State management)

**Backend:**
- Django 5.1 + Django REST Framework
- SQLite Database
- Django Simple JWT (Authentication)
- Django Allauth (Google OAuth)
- Django CORS Headers
- Spotify Web API Integration

**Authentication:**
- JWT-based authentication
- Google OAuth 2.0 (django-allauth)
- Normal email/password registration
- Spotify OAuth (for music playback)

## 🎯 Core Features Implemented

### 1. **User Authentication & Authorization**
- **Google OAuth Login**: One-click login with Google account
- **Email/Password Authentication**: Traditional signup and login
- **JWT Token Management**: Secure session handling with access/refresh tokens
- **Protected Routes**: Authentication guards on all user-specific pages
- **Profile Management**: User profile with display picture and info

### 2. **Music Streaming & Playback**
- **Spotify Web Player Integration**: Premium Spotify playback
- **Play/Pause Controls**: Full playback control
- **Device Management**: Auto-detect and activate playback devices
- **Auto-play**: Songs auto-play when navigating to song details
- **Playlist Playback**: "Play All" functionality for playlists
- **Next Track**: Skip to next song in playlist/liked songs

### 3. **Music Discovery & Search**
- **Intelligent 3-Tier Search Algorithm**:
  1. Exact Artist Match → Shows artist profile + top songs + albums
  2. Exact Song Match → Shows song + artist card + related tracks
  3. Token-based Multi-match → Partial matches for both artists and songs
- **Search History**: Saves and displays recent searches with thumbnails
- **Smart Search Suggestions**: Auto-complete with artist/song images
- **Random Song Recommendations**: Home page displays 20 random tracks

### 4. **Artist Features**
- **Artist Profile Pages**:
  - Hero section with gradient background
  - Artist stats (followers, popularity, genres)
  - Popular tracks (top 10)
  - Albums grid
  - Similar artists section
- **Follow/Unfollow System**:
  - Context-based follow state management
  - Real-time follow status updates
  - Following page with artist grid
  - Unfollow from Following page
  - Follow count and history

### 5. **Song Interactions**
- **Like/Unlike Songs**: Heart icon to favorite tracks
- **Liked Songs Page**: Dedicated page for all liked songs
- **Remove from Liked**: Unlike songs from liked collection
- **Comments System**:
  - Add comments on songs
  - Edit own comments
  - Delete own comments
  - View all song comments

### 6. **Playlist Management**
- **Create Playlists**: Custom playlist creation with name/description
- **Add Songs to Playlists**: Add any song to any playlist
- **Remove Songs from Playlists**: Clean up playlist content
- **Delete Playlists**: Remove entire playlists
- **Playlist Details Page**: View all songs in a playlist
- **Dynamic Playlist Covers**: Uses first song's album art

### 7. **Social Features**
- **Following Artists**: Build your artist collection
- **Following Page**: Grid view of all followed artists with stats
- **Artist Follower Count**: See how many users follow each artist
- **Follow Status Sync**: Real-time updates across the app

### 8. **UI/UX Enhancements**
- **Killer Login/Signup Page**:
  - Tab-based switcher (Login/Signup)
  - Animated background with gradient orbs
  - Show/hide password toggles
  - Loading states and error handling
  - Google OAuth integration

- **Modern Navigation**:
  - Fixed navbar with search, profile dropdown
  - Fixed sidebar with navigation links
  - Breadcrumb-style routing

- **Search Experience**:
  - Enhanced search bar with focus effects
  - Search history dropdown with images
  - Clear search functionality
  - Search keyword management

- **Professional Footer**:
  - 4-column layout (Brand, Company, Support, Social)
  - Newsletter subscription form
  - Social media links with hover effects
  - Gradient accent lines

### 9. **Performance Optimizations**
- **Context-based State Management**: Global state for music, user, search, and follow
- **Local Storage Caching**: Reduced API calls with localStorage
- **Token Expiry Handling**: Auto-refresh and validation
- **Lazy Loading**: Component-based code splitting
- **Efficient Queries**: Django select_related() for optimized DB queries

## 📊 Database Schema

### Models Implemented

**1. CustomUser (Auth Model)**
```python
- username: str
- email: str (unique)
- password: hashed
- is_google_user: bool
- google_id: str (unique, nullable)
- profile_picture: URL
- given_name: str
- family_name: str
- locale: str
```

**2. Artist**
```python
- artist_id: str (Spotify ID, unique)
- name: str
- genres: JSONField
- followers: int
- popularity: int (0-100)
- picture_url: URL
```

**3. Song**
```python
- song_id: str (Spotify ID, primary key)
- title: str
- artist: ForeignKey(Artist)
- duration: int (milliseconds)
- uri: str (Spotify URI)
- explicit: bool
- popularity: int
- cover_url: URL
- album_name: str
```

**4. Like**
```python
- user: ForeignKey(CustomUser)
- song: ForeignKey(Song)
- timestamp: datetime
- unique_together: (user, song)
```

**5. Comment**
```python
- user: ForeignKey(CustomUser)
- song: ForeignKey(Song)
- content: TextField (max 500 chars)
- timestamp: datetime
```

**6. Playlist**
```python
- user: ForeignKey(CustomUser)
- name: str
- description: TextField
- created_at: datetime
```

**7. PlaylistSong**
```python
- playlist: ForeignKey(Playlist)
- song: ForeignKey(Song)
- added_at: datetime
- unique_together: (playlist, song)
```

**8. SearchHistory**
```python
- user: ForeignKey(CustomUser)
- keyword: str
- is_exact_artist: bool
- is_exact_song: bool
- song: ForeignKey(Song, nullable)
- artist: ForeignKey(Artist, nullable)
- timestamp: datetime
- unique_together: (user, keyword)
```

**9. Follow**
```python
- user: ForeignKey(CustomUser)
- artist: ForeignKey(Artist)
- followed_at: datetime
- unique_together: (user, artist)
```

## 🔌 API Endpoints

### Authentication
- `POST /api/google-login/` - Google OAuth login
- `POST /api/auth/signup/` - User registration
- `POST /api/auth/login/` - Email/password login
- `GET /api/profile/` - Get user profile (authenticated)

### Songs & Artists
- `GET /api/random-songs/` - Get 20 random songs
- `GET /api/song-details/<song_id>/` - Song details with artist info
- `GET /api/artist/<artist_id>/` - Artist info with random songs
- `GET /api/songs/artist/<artist_id>/` - All songs by artist (sorted by popularity)
- `GET /api/search/?q=query` - Combined search (exact + multi-match)

### Interactions
- `POST /api/songs/<song_id>/like/` - Toggle like (authenticated)
- `GET /api/songs/<song_id>/is-liked/` - Check if user liked song
- `GET /api/songs/<song_id>/comments/` - Get all comments
- `POST /api/songs/<song_id>/comments/add/` - Add comment (authenticated)
- `PUT /api/comments/<comment_id>/edit/` - Edit comment (authenticated)
- `DELETE /api/comments/<comment_id>/delete/` - Delete comment (authenticated)
- `GET /api/liked-songs/` - Get user's liked songs (authenticated)

### Playlists
- `GET /api/playlists/` - User's playlists (authenticated)
- `POST /api/playlists/create/` - Create playlist (authenticated)
- `GET /api/playlists/<playlist_id>/` - Playlist details with songs
- `POST /api/playlists/<playlist_id>/add/` - Add song to playlist
- `DELETE /api/playlists/<playlist_id>/remove/<song_id>/` - Remove song
- `DELETE /api/playlists/<playlist_id>/delete/` - Delete playlist

### Search History
- `GET /api/search-history/` - Get user's search history (authenticated)
- `POST /api/save-search-keyword/` - Save search keyword
- `DELETE /api/delete-search-keyword/<pk>/` - Delete specific keyword
- `DELETE /api/clear-search-history/` - Clear all history

### Follow System
- `POST /api/artist/<artist_id>/follow/` - Toggle follow/unfollow (authenticated)
- `GET /api/artist/<artist_id>/is-following/` - Check follow status (authenticated)
- `GET /api/following-artists/` - Get all followed artists (authenticated)

## 🎨 UI Components

### Pages
1. **Login** - Tab-based login/signup with Google OAuth
2. **Home** - Random song recommendations grid
3. **Search Results** - Intelligent search display with categories
4. **Song Details** - Song info, comments, related tracks, player
5. **Artist Detail** - Artist profile with follow button, tracks, albums
6. **Liked Songs** - User's favorite songs with unlike functionality
7. **My Playlists** - User's playlist collection
8. **Playlist Details** - Songs in playlist with play all
9. **Following** - Grid of followed artists with stats

### Components
- **Navbar** - Search bar, user dropdown
- **Sidebar** - Navigation menu (fixed)
- **Footer** - Links, social media, newsletter
- **SpotifyPlayer** - Web Playback SDK integration
- **SongPlayerSidebar** - Now playing card with controls
- **SearchDisplay** - Smart search results renderer
- **TrackList** - Reusable track list component
- **CommentsSection** - Comment CRUD interface
- **AddToPlaylist** - Dropdown to add songs to playlists

### Context Providers
1. **SpotifyAuthContext** - Spotify OAuth token management
2. **UserContext** - User authentication state
3. **MusicContext** - Currently playing song and player
4. **SearchContext** - Search query synchronization
5. **FollowContext** - Follow status and artist following list

## 🔐 Security Features

- JWT token-based authentication
- Token expiry validation (5 min access, 7 days refresh)
- Protected API routes with authentication checks
- CORS configuration for frontend-backend communication
- Password hashing with Django's built-in system
- Google OAuth token verification
- Unique constraints on user actions (like, follow, etc.)

## 🎵 Spotify Integration

### Requirements
- Spotify Premium account (for Web Playback SDK)
- Spotify Client ID and Secret (in `.env`)
- OAuth redirect handling for authorization

### Features Used
- Web Playback SDK for in-browser playback
- Device management and activation
- Track playback control (play, pause, skip)
- Fetch track metadata via REST API
- Artist and album information retrieval

## 📁 Project Structure

```
MRS/
├── mini-music/                      # React Frontend
│   ├── src/
│   │   ├── assets/                  # Images, logos
│   │   ├── components/              # Reusable UI components
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── SpotifyPlayer.jsx
│   │   │   ├── SearchDisplay.jsx
│   │   │   └── ...
│   │   ├── context/                 # Context providers
│   │   │   ├── SpotifyAuthContext.jsx
│   │   │   ├── UserContext.jsx
│   │   │   ├── MusicContext.jsx
│   │   │   ├── SearchContext.jsx
│   │   │   └── FollowContext.jsx
│   │   ├── pages/                   # Route pages
│   │   │   ├── Login.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── SearchResults.jsx
│   │   │   ├── SongDetails.jsx
│   │   │   ├── ArtistDetail.jsx
│   │   │   ├── LikedSongs.jsx
│   │   │   ├── MyPlaylists.jsx
│   │   │   ├── PlayListDetails.jsx
│   │   │   └── Following.jsx
│   │   ├── App.jsx                  # Main app with routing
│   │   └── main.jsx                 # Entry point
│   ├── package.json
│   └── vite.config.js
│
├── spotify_project/                 # Django Backend
│   ├── spotify_app/
│   │   ├── models/
│   │   │   ├── auth_model.py        # CustomUser
│   │   │   ├── songs_model.py       # Song, Artist, Like, Comment
│   │   │   └── user_model.py        # Playlist, Follow, SearchHistory
│   │   ├── serializers/
│   │   │   ├── artist_serializer.py
│   │   │   ├── song_serializer.py
│   │   │   ├── playlist_serializer.py
│   │   │   ├── song_interactions.py
│   │   │   └── user_serializer.py
│   │   ├── views/
│   │   │   ├── auth_views.py        # Login, signup, Google OAuth
│   │   │   ├── songs_views.py       # Song/artist queries, search
│   │   │   ├── song_interactions.py # Likes, comments
│   │   │   └── user_views.py        # Profile, playlists, follow
│   │   ├── management/
│   │   │   └── commands/
│   │   │       └── fetch_songs.py   # Spotify API data fetcher
│   │   ├── admin.py
│   │   └── urls.py
│   ├── spotify_project/
│   │   ├── settings.py
│   │   └── urls.py
│   ├── db.sqlite3
│   └── manage.py
│
└── PROJECT_DOCUMENTATION.md         # This file
```

## 🚀 Setup Instructions

### Backend Setup
1. Navigate to `spotify_project/`
2. Create virtual environment: `python -m venv venv`
3. Activate: `venv\Scripts\activate` (Windows) or `source venv/bin/activate` (Mac/Linux)
4. Install dependencies: `pip install -r requirements.txt`
5. Create `.env` file with:
   ```
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   SPOTIFY_CLIENT_ID=your_spotify_client_id
   SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
   ```
6. Run migrations: `python manage.py migrate`
7. Fetch song data: `python manage.py fetch_songs`
8. Create superuser: `python manage.py createsuperuser`
9. Run server: `python manage.py runserver`

### Frontend Setup
1. Navigate to `mini-music/`
2. Install dependencies: `npm install`
3. Create `.env` file with:
   ```
   VITE_GOOGLE_CLIENT_ID=your_google_client_id
   VITE_SPOTIFY_CLIENT_ID=your_spotify_client_id
   ```
4. Run dev server: `npm run dev`
5. Access at `http://localhost:5174`

### Prerequisites
- Python 3.8+
- Node.js 16+
- Spotify Premium account
- Google OAuth credentials
- Spotify Developer credentials

## 🎨 Design Philosophy

### Color Scheme
- **Primary**: Green (#22c55e) - Spotify-inspired
- **Secondary**: Blue (#3b82f6) - Artist elements
- **Accent**: Purple (#a855f7) - Albums
- **Background**: Black (#000000) with gradients
- **Surface**: Dark gray (#121212)
- **Text**: White with gray variants

### Typography
- Font: System fonts (optimized for each OS)
- Headings: Bold to Black weights (font-bold to font-black)
- Large text sizes for impact (text-4xl to text-8xl)
- Gradient text for brand elements

### Animations
- Smooth transitions (300ms duration)
- Hover effects on all interactive elements
- Scale transformations (hover:scale-105)
- Fade-in animations for page loads
- Slide-down for dropdowns
- Pulse effects for active states

### Layout
- Fixed navbar (64px height)
- Fixed sidebar (256px width)
- Responsive grid layouts
- Max-width containers (1800px)
- Proper spacing and padding
- Mobile-first responsive design

## 🔄 State Management Strategy

### Context API Usage
- **SpotifyAuthContext**: Manages Spotify OAuth token and expiry
- **UserContext**: User profile, authentication status, logout
- **MusicContext**: Currently playing song, player instance, device ID
- **SearchContext**: Search query synchronization between components
- **FollowContext**: Following artists list, follow status cache

### Local Storage
- `authToken`: JWT access token
- `refreshToken`: JWT refresh token
- `loginMethod`: "google" or "normal"
- `googleUser`: Google user data (if OAuth)
- `spotify_token`: Spotify OAuth token
- `token_expiry`: Token expiration timestamp

## 📈 Future Enhancements (Not Implemented Yet)

1. **Recommendation Engine**: ML-based song recommendations
2. **Real-time Chat**: User messaging system
3. **Social Feed**: Activity feed for followed artists
4. **Offline Mode**: Download songs for offline listening
5. **Lyrics Display**: Synchronized lyrics while playing
6. **Artist Analytics**: Dashboard for artists (if expanded)
7. **Mobile App**: React Native mobile version
8. **Push Notifications**: New release notifications
9. **Advanced Search**: Filters by genre, year, mood
10. **Queue Management**: Custom playback queue

## 🐛 Known Issues

1. **Spotify Premium Required**: Web Playback SDK only works with Premium accounts
2. **Token Refresh**: Manual refresh needed after long inactivity
3. **Search History**: Limited to 10 most recent searches
4. **Album Playback**: Albums don't have dedicated play functionality yet

## 📝 Notes

- This project is for educational purposes
- Spotify API integration requires proper credentials
- All music data is fetched from Spotify's API
- User data is stored locally in SQLite (switch to PostgreSQL for production)
- Frontend runs on port 5174, Backend on port 8000

## 👥 Credits

- **Spotify Web API**: Music data and playback
- **Google OAuth**: Authentication service
- **Lucide React**: Icon library
- **Tailwind CSS**: Utility-first CSS framework
- **Django REST Framework**: Backend API framework

---

**Project Status**: ✅ Fully Functional MVP
**Last Updated**: 2025-11-02
**Version**: 1.0.0
