# Saṅgeet - Music Recommender System (MRS)

## Project Overview
Full-stack music streaming and recommendation web application that integrates with Spotify's API. Users can discover music, follow artists, create playlists, and receive personalized recommendations using advanced AI/ML algorithms.

## Tech Stack

### Frontend
- **React 19.0.0** with **Vite 6.2.0**
- **React Router DOM 7.4.0** for navigation
- **Tailwind CSS** for styling
- **Axios** for API calls
- **Context API** for state management
- **React Hot Toast** for notifications

### Backend
- **Django 5.1** with **Django REST Framework**
- **SQLite** database
- **Django Simple JWT** for authentication
- **Spotify Web API** integration
- **Spotipy** library

## Key Features Implemented

### User Features
1. **Authentication System**
   - Email/Password signup & login
   - Google OAuth 2.0 integration
   - JWT-based authentication
   - Profile completion modal with genre/artist selection
   - Profile settings with image upload

2. **Music Discovery**
   - Spotify player integration
   - Song details with lyrics, comments, recommendations
   - Artist detail pages with top tracks
   - Search functionality
   - Like songs and follow artists

3. **Personalization**
   - My Playlists (create, edit, delete)
   - Liked Songs collection
   - Following page with insights

4. **Recommendation Algorithms** (5 types in `recommendations.py`)
   - **Collaborative Filtering** - User-based similarity
   - **Content-Based Filtering** - Genre matching
   - **Hybrid Approach** - Combines both methods
   - **Smart Adaptive Algorithm** - Adjusts based on data availability
   - **Home Page Personalization** - Recommended artists (content + collaborative) and tracks (from followed + similar users' artists)
   - **Following Insights** - Similar users who follow same artists

### Admin Features
1. **Admin Dashboard** (`/admin` route)
   - Beautiful admin login page (superuser/staff only)
   - Sliding sidebar navigation
   - Dashboard with statistics cards:
     - Total users, artists, songs, likes
     - Comments, follows, playlists
     - New users/likes this week
   - Top 5 artists and top 5 songs
   - Data tables for users, artists, songs with search functionality

2. **Admin API Endpoints**
   - `/api/admin/login/` - Admin authentication
   - `/api/admin/dashboard-stats/` - Statistics
   - `/api/admin/users/` - User management
   - `/api/admin/artists/` - Artist management
   - `/api/admin/songs/` - Song management
   - `/api/admin/interactions/` - Recent activity

## Project Structure

```
MRS/
├── mini-music/                 # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/         # Admin components
│   │   │   │   ├── AdminSidebar.jsx
│   │   │   │   └── AdminNavbar.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── SpotifyPlayer.jsx
│   │   │   ├── ProfileCompletionModal.jsx
│   │   │   └── GenreArtistSelectionModal.jsx
│   │   ├── context/
│   │   │   ├── SpotifyAuthContext.jsx
│   │   │   ├── MusicContext.jsx
│   │   │   ├── UserContext.jsx
│   │   │   ├── SearchContext.jsx
│   │   │   └── FollowContext.jsx
│   │   ├── pages/
│   │   │   ├── admin/         # Admin pages
│   │   │   │   ├── AdminLogin.jsx
│   │   │   │   ├── AdminDashboard.jsx
│   │   │   │   ├── UsersTable.jsx
│   │   │   │   ├── ArtistsTable.jsx
│   │   │   │   └── SongsTable.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── ArtistDetail.jsx
│   │   │   ├── SongDetails.jsx
│   │   │   ├── MyPlaylists.jsx
│   │   │   ├── LikedSongs.jsx
│   │   │   ├── Following.jsx
│   │   │   ├── PlayListDetails.jsx
│   │   │   ├── SearchResults.jsx
│   │   │   └── ProfileSettings.jsx
│   │   └── App.jsx
│   └── package.json
│
└── spotify_project/            # Django backend
    ├── spotify_app/
    │   ├── models/
    │   │   ├── auth_model.py   # CustomUser
    │   │   ├── songs_model.py  # Artist, Song, Like, Comment
    │   │   └── user_model.py   # Playlist, Follow
    │   ├── views/
    │   │   ├── admin_views.py  # Admin endpoints
    │   │   ├── auth_views.py   # Authentication
    │   │   ├── songs_views.py  # Songs, artists, likes
    │   │   ├── recommendations.py  # 5 recommendation algorithms
    │   │   └── user_views.py   # User profile, playlists
    │   └── urls.py
    ├── spotify_project/
    │   ├── settings.py
    │   └── urls.py
    └── manage.py
```

## How to Run

### Backend (Django)
```bash
cd spotify_project
python manage.py runserver
# Server runs on http://localhost:8000
```

### Frontend (React)
```bash
cd mini-music
npm run dev
# Server runs on http://localhost:5175
```

### Create Admin User (First Time)
```bash
cd spotify_project
python manage.py createsuperuser
# Enter username, email, password when prompted
```

## Authentication Flow

1. **Spotify Auth** - Required first (redirects to Spotify OAuth)
2. **User Auth** - Email/Password or Google OAuth
3. **Onboarding** - Genre selection → Artist selection (on first signup)
4. **Profile Completion** - Optional: add bio, first/last name, profile picture

## Recent Changes (Latest Session)

### Admin Dashboard System
- Created complete admin backend with 6 API endpoints
- Built admin frontend with login, dashboard, and data tables
- Implemented sliding sidebar with smooth transitions
- Added authentication checks (staff/superuser only)
- Fixed import errors in admin_views.py

### Previous Fixes
- Fixed profile navigation issue (onClick → onMouseDown)
- Fixed ProfileCompletionModal black screen (React hooks violation)
- Implemented live search in GenreArtistSelectionModal with debouncing
- Fixed modal flickering with fixed height container
- Enhanced recommendation algorithms (smart hybrid approach)
- Modified track recommendations (followed artists + similar users)
- Beautified login page with gradient animations
- Simplified Following page UI

## URLs & Routes

### User Routes
- `/` - Home page (requires login)
- `/login` - Login/Signup page
- `/profile` - Profile settings
- `/artist/:id` - Artist detail
- `/song-details/:id` - Song details
- `/liked` - Liked songs
- `/playlists` - My playlists
- `/playlist/:id` - Playlist details
- `/following` - Following artists & insights
- `/search` - Search results

### Admin Routes
- `/admin` - Admin login
- `/admin/dashboard` - Dashboard overview
- `/admin/dashboard/users` - Users table
- `/admin/dashboard/artists` - Artists table
- `/admin/dashboard/songs` - Songs table

## API Endpoints

### Authentication
- `POST /api/signup/` - User registration
- `POST /api/login/` - User login
- `POST /api/google/` - Google OAuth login

### Songs & Artists
- `GET /api/songs/` - Get all songs
- `GET /api/artists/` - Get all artists
- `GET /api/song/<id>/` - Song details
- `GET /api/artist/<id>/` - Artist details
- `POST /api/song/<id>/like/` - Like/unlike song
- `POST /api/artist/<id>/follow/` - Follow/unfollow artist

### Recommendations
- `GET /api/recommended-artists/` - Personalized artists
- `GET /api/recommended-tracks/` - Personalized tracks
- `GET /api/following-insights/` - Similar users

### User
- `GET /api/user/profile/` - Get user profile
- `PUT /api/user/profile/update/` - Update profile
- `GET /api/user/playlists/` - Get playlists
- `POST /api/user/playlists/create/` - Create playlist
- `GET /api/liked-songs/` - Get liked songs

### Admin
- `POST /api/admin/login/` - Admin login
- `GET /api/admin/dashboard-stats/` - Dashboard statistics
- `GET /api/admin/users/` - All users
- `GET /api/admin/artists/` - All artists
- `GET /api/admin/songs/` - All songs
- `GET /api/admin/interactions/` - Recent interactions

## Database Models

### CustomUser (auth_model.py)
- Email, username, password
- Profile picture, bio, date of birth
- First name, last name
- Google OAuth fields
- Preferred genres (JSONField)

### Artist (songs_model.py)
- Spotify artist_id, name, picture_url
- Genres, popularity, followers

### Song (songs_model.py)
- Spotify song_id, title, cover_url
- Artist (ForeignKey), duration, popularity
- Preview URL

### Like (songs_model.py)
- User → Song relationship with timestamp

### Comment (songs_model.py)
- User → Song relationship with content & timestamp

### Playlist (user_model.py)
- User → Songs (ManyToMany)
- Name, description, cover image

### Follow (user_model.py)
- User → Artist relationship with timestamp

## Environment Variables Needed

Create `.env` file in `spotify_project/`:
```
SPOTIFY_CLIENT_ID=your_client_id
SPOTIFY_CLIENT_SECRET=your_client_secret
SPOTIFY_REDIRECT_URI=http://localhost:5173/callback
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
SECRET_KEY=your_django_secret_key
```

## Known Issues & Notes

1. **Similar Artists Feature** - Requires multiple users with overlapping follows to display recommendations
2. **Spotify Premium** - Some playback features require Spotify Premium
3. **Admin Creation** - Must use Django shell `createsuperuser` command
4. **Port Configuration** - Frontend runs on 5175 (5174 was in use)

## Next Steps / Potential Enhancements

1. Add Interactions table to admin dashboard
2. Add edit/delete functionality to admin tables
3. Implement pagination for large datasets
4. Add charts/visualizations to admin dashboard
5. Add export functionality for admin data
6. Implement playlist sharing between users
7. Add notification system for new followers/likes
8. Implement real-time chat or social features
9. Add more recommendation algorithms (trending, mood-based)
10. Mobile responsive optimization

## Important Files to Remember

- **Recommendation Logic**: `spotify_project/spotify_app/views/recommendations.py`
- **Main Routes**: `mini-music/src/App.jsx`
- **Admin Views**: `spotify_project/spotify_app/views/admin_views.py`
- **API URLs**: `spotify_project/spotify_app/urls.py`
- **Database**: `spotify_project/db.sqlite3`

## Status: FULLY OPERATIONAL ✅

Both frontend and backend servers are running successfully. All features are implemented and tested. Admin dashboard is ready for use after creating a superuser.

---

**Last Updated**: November 3, 2025
**Version**: 1.0
**Development Status**: Production Ready
