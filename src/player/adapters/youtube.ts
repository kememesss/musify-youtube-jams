import { loadScriptWithGlobalCallback } from "../loadScript";
import { AdapterFactory } from "../types";

// YT.PlayerState values (compared numerically so we don't depend on the global at runtime)
const ENDED = 0;
const PLAYING = 1;
const PAUSED = 2;

export function loadYouTubeApi(): Promise<void> {
  return loadScriptWithGlobalCallback<void>(
    "https://www.youtube.com/iframe_api",
    "onYouTubeIframeAPIReady",
    () => (window.YT?.Player ? { value: undefined } : null),
  );
}

export function getYouTubeErrorMessage(code: number): string {
  switch (code) {
    case 2:
      return "Invalid video ID.";
    case 5:
      return "This video can't be played in the HTML5 player.";
    case 100:
      return "Video not found (removed or private).";
    case 101:
    case 150:
      return "The owner doesn't allow this video to be played outside YouTube.";
    default:
      return `Unknown YouTube error (code ${code}).`;
  }
}

/**
 * YouTube IFrame player. Per YouTube API policy the player stays visible
 * (the dock renders it at ≥200×200) and ads are served by YouTube itself.
 * One YT.Player is reused across tracks via loadVideoById/cueVideoById.
 */
export const createYouTubeAdapter: AdapterFactory = (container, cb, deps) => {
  let player: YT.Player | null = null;
  let destroyed = false;
  let readyResolve: () => void;
  const ready = new Promise<void>((r) => (readyResolve = r));

  const host = document.createElement("div");
  host.className = "h-full w-full";
  const mount = document.createElement("div");
  host.appendChild(mount);
  container.appendChild(host);

  loadYouTubeApi()
    .then(() => {
      if (destroyed || !window.YT) return;
      player = new window.YT.Player(mount, {
        height: "100%",
        width: "100%",
        playerVars: {
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          playsinline: 1,
          rel: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: (e) => {
            e.target.setVolume(deps.initialVolume);
            readyResolve();
          },
          onStateChange: (e) => {
            if (e.data === ENDED) cb.onEnded();
            else if (e.data === PLAYING) {
              cb.onReady();
              cb.onPlayStateChange?.(true);
            } else if (e.data === PAUSED) cb.onPlayStateChange?.(false);
          },
          onError: (e) => cb.onError(getYouTubeErrorMessage(e.data)),
        },
      });
    })
    .catch(() => cb.onError("YouTube player failed to load. Check your connection or ad blocker."));

  const whenReady = (fn: (p: YT.Player) => void) => {
    ready.then(() => {
      if (!destroyed && player) fn(player);
    });
  };

  return {
    kind: "youtube",
    async load(song, autoplay) {
      if (!song.youtubeId) {
        cb.onError("This song has no YouTube video ID.");
        return;
      }
      whenReady((p) => (autoplay ? p.loadVideoById(song.youtubeId!) : p.cueVideoById(song.youtubeId!)));
    },
    play: () => whenReady((p) => p.playVideo()),
    pause: () => whenReady((p) => p.pauseVideo()),
    seek: (s) => whenReady((p) => p.seekTo(s, true)),
    setVolume: (v) => whenReady((p) => p.setVolume(v)),
    getState() {
      if (!player || typeof player.getCurrentTime !== "function") return { position: 0, duration: 0 };
      return { position: player.getCurrentTime() || 0, duration: player.getDuration() || 0 };
    },
    destroy() {
      destroyed = true;
      try {
        player?.destroy();
      } catch {
        /* already gone */
      }
      host.remove();
    },
  };
};
