/**
 * Spotify Web Playback SDK — full-track playback in the browser.
 * Spotify only allows this for Premium accounts; Free accounts get `account_error`.
 */
import { spotifyPlay } from "@/lib/api/spotify";
import { loadScriptWithGlobalCallback } from "../loadScript";
import { AdapterFactory } from "../types";

function loadSdk() {
  return loadScriptWithGlobalCallback<void>(
    "https://sdk.scdn.co/spotify-player.js",
    "onSpotifyWebPlaybackSDKReady",
    () => (window.Spotify?.Player ? { value: undefined } : null),
  );
}

export const createSpotifySdkAdapter: AdapterFactory = (container, cb, deps) => {
  let player: Spotify.Player | null = null;
  let deviceId: string | null = null;
  let destroyed = false;
  let currentUri: string | null = null;
  let pendingUri: string | null = null; // loaded but not started (autoplay=false)
  let started = false;
  let endedFired = false;
  let state = { position: 0, duration: 0, paused: true, at: Date.now() };

  const cover = document.createElement("img");
  cover.className = "h-full w-full object-cover";
  cover.alt = "";
  container.appendChild(cover);

  const getToken = deps.getSpotifyToken;

  const ready = (async () => {
    await loadSdk();
    if (destroyed || !window.Spotify) throw new Error("destroyed");
    const p = new window.Spotify.Player({
      name: "Musify",
      volume: deps.initialVolume / 100,
      getOAuthToken: (done) => {
        getToken().then((t) => t && done(t));
      },
    });
    player = p;

    const id = await new Promise<string>((resolve, reject) => {
      p.addListener("ready", ({ device_id }) => resolve(device_id));
      p.addListener("not_ready", () => cb.onError("Spotify player went offline."));
      p.addListener("initialization_error", ({ message }) => reject(new Error(message)));
      p.addListener("authentication_error", ({ message }) => reject(new Error(`Spotify login expired: ${message}`)));
      p.addListener("account_error", () =>
        reject(new Error("Full Spotify playback needs Spotify Premium.")),
      );
      p.addListener("playback_error", ({ message }) => cb.onError(message));
      p.addListener("player_state_changed", (s) => {
        if (!s) return;
        const isCurrent = s.track_window.current_track?.uri === currentUri;
        state = { position: s.position / 1000, duration: s.duration / 1000, paused: s.paused, at: Date.now() };
        if (isCurrent && !s.paused && !started) {
          started = true;
          cb.onReady();
        }
        if (isCurrent) cb.onPlayStateChange?.(!s.paused);
        // The SDK has no "ended" event: a finished track shows up paused at 0
        // with the track moved into previous_tracks.
        const finished =
          started &&
          s.paused &&
          s.position === 0 &&
          (s.track_window.previous_tracks.some((t) => t.uri === currentUri) || isCurrent);
        if (finished && !endedFired) {
          endedFired = true;
          cb.onEnded();
        }
      });
      p.connect().then((ok) => !ok && reject(new Error("Couldn't connect to Spotify.")));
    });
    deviceId = id;
  })();

  ready.catch((err: Error) => {
    if (err.message !== "destroyed") cb.onError(err.message);
  });

  const start = async (uri: string) => {
    await ready;
    if (destroyed || !deviceId) return;
    started = false;
    endedFired = false;
    pendingUri = null;
    try {
      await spotifyPlay(getToken, deviceId, uri);
    } catch (err) {
      cb.onError((err as Error).message);
    }
  };

  return {
    kind: "spotify-sdk",
    async load(song, autoplay) {
      if (!song.spotifyUri) {
        cb.onError("This song has no Spotify URI.");
        return;
      }
      cover.src = song.albumArt;
      currentUri = song.spotifyUri;
      state = { position: 0, duration: 0, paused: true, at: Date.now() };
      if (autoplay) {
        player?.activateElement();
        await start(song.spotifyUri);
      } else {
        pendingUri = song.spotifyUri;
      }
    },
    play() {
      player?.activateElement();
      if (pendingUri) void start(pendingUri);
      else if (endedFired && currentUri) void start(currentUri); // replay / loop
      else void ready.then(() => player?.resume());
    },
    pause: () => void ready.then(() => player?.pause()),
    seek: (s) => void ready.then(() => player?.seek(Math.round(s * 1000))),
    setVolume: (v) => void ready.then(() => player?.setVolume(v / 100)),
    getState() {
      const elapsed = state.paused ? 0 : (Date.now() - state.at) / 1000;
      return { position: Math.min(state.position + elapsed, state.duration || Infinity), duration: state.duration };
    },
    destroy() {
      destroyed = true;
      player?.disconnect();
      cover.remove();
    },
  };
};
