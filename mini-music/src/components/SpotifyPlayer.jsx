import { useEffect } from "react";
import { useMusic } from "../context/MusicContext";

const SpotifyPlayer = () => {
  const { spotifyToken: token, setPlayer, setDeviceId } = useMusic();

  useEffect(() => {
    if (!token) {
      console.warn("⚠️ Token missing, cannot initialize Spotify SDK.");
      return;
    }

    const initializePlayer = () => {
      if (!window.Spotify) {
        console.warn("⚠️ Spotify SDK not loaded yet, retrying...");
        setTimeout(initializePlayer, 100);
        return;
      }

      const player = new window.Spotify.Player({
        name: "My Player",
        getOAuthToken: cb => cb(token),
        volume: 0.5,
      });

      setPlayer(player);

      player.addListener("ready", ({ device_id }) => {
        console.log("✅ Player ready with ID:", device_id);
        console.log("✅ Player connected to Spotify!");
        setDeviceId(device_id);
      });

      player.addListener("not_ready", ({ device_id }) => {
        console.warn("🚫 Player not ready:", device_id);
      });

      player.addListener("player_state_changed", state => {
        if (!state) return;
        console.log("🎧 Player state:", state);
      });

      player.addListener("initialization_error", ({ message }) => {
        console.error("❌ Initialization error:", message);
      });

      player.addListener("authentication_error", ({ message }) => {
        console.error("❌ Authentication error:", message);
        console.error("💡 Your access token may be invalid. Try logging out and back in.");
      });

      player.addListener("account_error", ({ message }) => {
        console.error("❌ Account error:", message);
        console.error("💡 This usually means you need Spotify Premium!");
        console.error("💡 Check https://www.spotify.com/account/ to verify your subscription");
      });

      player.addListener("playback_error", ({ message }) => {
        console.error("❌ Playback error:", message);
      });

      player.connect().then(success => {
        if (success) {
          console.log("✅ Player connection successful!");
        } else {
          console.error("❌ Player connection failed!");
          console.error("💡 Make sure you have Spotify Premium");
        }
      });
    };

    // Wait for SDK to load, then initialize
    if (window.Spotify) {
      initializePlayer();
    } else {
      window.onSpotifyWebPlaybackSDKReady = initializePlayer;
    }

    // Cleanup function
    return () => {
      if (window.player) {
        window.player.disconnect();
      }
    };

  }, [token, setPlayer, setDeviceId]);

  return null;
};

export default SpotifyPlayer;
