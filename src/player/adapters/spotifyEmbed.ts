/**
 * Spotify Embed iFrame API — used for Spotify Free accounts and guests.
 * Spotify decides what the listener gets (30-second previews when not signed
 * in to Spotify in this browser; its own limits and ads for Free accounts).
 * The embed has no volume API, so volume is controlled in the embed itself.
 */
import { loadScriptWithGlobalCallback } from "../loadScript";
import { AdapterFactory } from "../types";

let apiPromise: Promise<SpotifyEmbedIFrameAPI> | null = null;
function loadEmbedApi() {
  apiPromise ??= loadScriptWithGlobalCallback<SpotifyEmbedIFrameAPI>(
    "https://open.spotify.com/embed/iframe-api/v1",
    "onSpotifyIframeApiReady",
    () => null,
  );
  apiPromise.catch(() => (apiPromise = null));
  return apiPromise;
}

export const createSpotifyEmbedAdapter: AdapterFactory = (container, cb) => {
  let controllerPromise: Promise<SpotifyEmbedController> | null = null;
  let controller: SpotifyEmbedController | null = null;
  let destroyed = false;
  let position = 0;
  let duration = 0;
  let started = false;
  let endedFired = false;

  const resetTrackState = () => {
    position = 0;
    duration = 0;
    started = false;
    endedFired = false;
  };

  const createController = (uri: string, autoplay: boolean) =>
    loadEmbedApi().then(
      (api) =>
        new Promise<SpotifyEmbedController>((resolve) => {
          const mount = document.createElement("div");
          container.appendChild(mount); // replaced by the iframe
          api.createController(mount, { uri, width: "100%", height: "100%" }, (c) => {
            controller = c;
            c.addListener("ready", () => {
              if (autoplay && !destroyed) c.play();
            });
            c.addListener("playback_update", ({ data }) => {
              position = data.position / 1000;
              duration = data.duration / 1000;
              if (!data.isPaused && !started) {
                started = true;
                cb.onReady();
              }
              if (!data.isBuffering) cb.onPlayStateChange?.(!data.isPaused);
              if (started && !endedFired && data.duration > 0 && data.position >= data.duration - 300) {
                endedFired = true;
                cb.onEnded();
              }
            });
            resolve(c);
          });
        }),
    );

  return {
    kind: "spotify-embed",
    async load(song, autoplay) {
      if (!song.spotifyUri) {
        cb.onError("This song has no Spotify URI.");
        return;
      }
      resetTrackState();
      if (!controllerPromise) {
        controllerPromise = createController(song.spotifyUri, autoplay);
        controllerPromise.catch(() => {
          controllerPromise = null;
          cb.onError("Spotify embed failed to load.");
        });
        return;
      }
      const c = await controllerPromise;
      if (destroyed) return;
      c.loadUri(song.spotifyUri);
      if (autoplay) c.play();
    },
    play() {
      void controllerPromise?.then((c) => {
        if (endedFired) {
          resetTrackState(); // replay / loop
          c.seek(0);
          c.play();
        } else if (started) c.resume();
        else c.play();
      });
    },
    pause() {
      void controllerPromise?.then((c) => c.pause());
    },
    seek: (s) => void controllerPromise?.then((c) => c.seek(s)),
    setVolume: () => {
      /* not supported by the embed */
    },
    getState: () => ({ position, duration }),
    destroy() {
      destroyed = true;
      try {
        controller?.destroy();
      } catch {
        /* iframe already gone */
      }
      container.replaceChildren();
    },
  };
};
