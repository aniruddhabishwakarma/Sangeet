import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import SongInfoSection from '../components/SongInfoSection';
import TrackList from '../components/TrackList';
import CommentsSection from '../components/CommentsSection';
import SongPlayerSidebar from '../components/SongPlayerSidebar';
import axios from 'axios';
import { useMusic } from '../context/MusicContext';

const SongDetails = () => {
  const { id } = useParams();
  const {
    selectedSong,
    setSelectedSong,
    spotifyToken: token,
    player,
    deviceId,
    setDeviceId,
    lastPlayedUri,
    setLastPlayedUri,
  } = useMusic();

  const [songDetails, setSongDetails] = useState(null);
  const [tracklist, setTracklist] = useState([]);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const res = await fetch(`http://localhost:8000/api/song-details/${id}/`);
        const data = await res.json();
        setSongDetails(data);
        setSelectedSong(data);
      } catch (err) {
        console.error("❌ Error fetching song details:", err);
      }
    };

    fetchDetails();
  }, [id]);

  useEffect(() => {
    const artistId = songDetails?.artist?.id;
    if (!artistId) return;

    const fetchTracks = async () => {
      try {
        const res = await axios.get(`http://localhost:8000/api/songs/artist/${artistId}/`);
        setTracklist(res.data);
      } catch (err) {
        console.error("❌ Error fetching artist tracks:", err);
      }
    };

    fetchTracks();
  }, [songDetails]);

  useEffect(() => {
    const autoPlaySelected = async () => {
      if (!songDetails?.uri || !player || !deviceId || lastPlayedUri === songDetails.uri) return;

      try {
        // Find device by name (ID can change on reconnect)
        const devicesResponse = await fetch('https://api.spotify.com/v1/me/player/devices', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const devicesData = await devicesResponse.json();
        const ourDevice = devicesData.devices.find(d => d.name === "My Player");

        if (!ourDevice) return;

        const actualDeviceId = ourDevice.id;
        if (actualDeviceId !== deviceId) {
          setDeviceId(actualDeviceId);
        }

        if (!ourDevice.is_active) {
          // Activate device
          await fetch('https://api.spotify.com/v1/me/player', {
            method: 'PUT',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ device_ids: [actualDeviceId], play: true })
          });

          await new Promise(resolve => setTimeout(resolve, 1500));
        }

        // Play the song
        const playResponse = await fetch(`https://api.spotify.com/v1/me/player/play?device_id=${actualDeviceId}`, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            uris: [songDetails.uri],
            position_ms: 0
          })
        });

        if (playResponse.ok || playResponse.status === 204) {
          console.log("✅ Song playing:", songDetails.title);
          setLastPlayedUri(songDetails.uri);
        }
      } catch (err) {
        console.error("❌ Error autoplaying song:", err);
      }
    };

    autoPlaySelected();
  }, [songDetails?.uri, player, deviceId, token, lastPlayedUri, songDetails?.title]);

  const playSelectedTrack = async (track) => {
    if (!track || !player || !deviceId) return;

    try {
      // Find device by name
      const devicesResponse = await fetch('https://api.spotify.com/v1/me/player/devices', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const devicesData = await devicesResponse.json();
      const ourDevice = devicesData.devices.find(d => d.name === "My Player");

      if (!ourDevice) return;

      const actualDeviceId = ourDevice.id;
      if (actualDeviceId !== deviceId) {
        setDeviceId(actualDeviceId);
      }

      if (!ourDevice.is_active) {
        // Activate device
        await fetch('https://api.spotify.com/v1/me/player', {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ device_ids: [actualDeviceId], play: true })
        });

        await new Promise(resolve => setTimeout(resolve, 1500));
      }

      // Play track
      const playResponse = await fetch(`https://api.spotify.com/v1/me/player/play?device_id=${actualDeviceId}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          uris: [track.uri],
          position_ms: 0
        }),
      });

      if (playResponse.ok || playResponse.status === 204) {
        const res = await fetch(`http://localhost:8000/api/song-details/${track.song_id}/`);
        const data = await res.json();
        setSongDetails(data);
        setSelectedSong(track);
        setLastPlayedUri(track.uri);
        console.log("✅ Track playing:", track.song_name || track.title);
      }
    } catch (err) {
      console.error("❌ Error playing selected track:", err);
    }
  };

  const handleNext = () => {
    if (!tracklist.length || !songDetails) return;
    const currentIndex = tracklist.findIndex(t => t.song_id === songDetails.song_id);
    const nextIndex = (currentIndex + 1) % tracklist.length;
    const nextTrack = tracklist[nextIndex];
    playSelectedTrack(nextTrack);
  };

  if (!songDetails) return <div className="text-white text-center mt-20">Loading song details...</div>;

  return (
    <div className="px-6 pt-2 min-h-screen bg-[#121212] text-white">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-10">
          <SongInfoSection song={songDetails} />
          <TrackList
            song={songDetails}
            tracklist={tracklist}
            setTracklist={setTracklist}
            onTrackClick={playSelectedTrack}
          />
          <CommentsSection songId={songDetails.song_id} />
        </div>
        <div className="lg:col-span-1">
          <SongPlayerSidebar
            song={songDetails}
            token={token}
            player={player}
            deviceId={deviceId}
            onNext={handleNext}
          />
        </div>
      </div>
    </div>
  );
};

export default SongDetails;
