import { loadScriptWithGlobalCallback } from "../loadScript";
import { AdapterFactory } from "../types";
import { createDirectYouTubePlayer, YOUTUBE_EMBED_HOST, YouTubePlayerLike } from "./youtubeDirect";

// YT.PlayerState values (compared numerically so we don't depend on the global at runtime)
const ENDED = 0;
const PLAYING = 1;
const PAUSED = 2;

/** How long to wait for youtube.com's API script before using the script-free fallback. */
const API_TIMEOUT_MS = 6000;
/** How long the embed gets to report ready before the network is treated as blocking YouTube. */
const READY_TIMEOUT_MS = 12000;

export const YOUTUBE_UNREACHABLE_MESSAGE = "YouTube isn't reachable on this network.";

/** Set localStorage "musify_yt_direct" = "1" to exercise the script-free fallback. */
function forceDirect(): boolean {
  try {
    return localStorage.getItem("musify_yt_direct") === "1";
  } catch {
    return false;
  }
}

export function loadYouTubeApi(): Promise<void> {
  return loadScriptWithGlobalCallback<void>(
    "https://www.youtube.com/iframe_api",
    "onYouTubeIframeAPIReady",
    () => (window.YT?.Player ? { value: undefined } : null),
  );
}

function loadYouTubeApiWithTimeout(): Promise<void> {
  if (forceDirect()) return Promise.reject(new Error("direct mode forced"));
  return new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error("YouTube API script timed out")), API_TIMEOUT_MS);
    loadYouTubeApi()
      .then(resolve, reject)
      .finally(() => window.clearTimeout(timer));
  });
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
 * One player is reused across tracks via loadVideoById/cueVideoById.
 *
 * The embed is served from YouTube's privacy-enhanced host. If the API script
 * on youtube.com can't be loaded (some networks block that domain), the same
 * embed is driven directly instead; if the embed never reports ready either,
 * the adapter reports the network as unable to reach YouTube.
 */
export const createYouTubeAdapter: AdapterFactory = (container, cb, deps) => {
  let player: YouTubePlayerLike | null = null;
  let destroyed = false;
  let readyTimer: number | undefined;
  let readyResolve: () => void;
  const ready = new Promise<void>((r) => (readyResolve = r));

  const host = document.createElement("div");
  host.className = "h-full w-full";
  const mount = document.createElement("div");
  host.appendChild(mount);
  container.appendChild(host);

  const options: YT.PlayerOptions = {
    height: "100%",
    width: "100%",
    host: YOUTUBE_EMBED_HOST,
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
        window.clearTimeout(readyTimer);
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
  };

  loadYouTubeApiWithTimeout()
    .then(() => {
      if (destroyed) return;
      player = new window.YT!.Player(mount, options);
    })
    .catch(() => {
      if (destroyed) return;
      player = createDirectYouTubePlayer(mount, options);
    })
    .finally(() => {
      if (destroyed) return;
      readyTimer = window.setTimeout(() => {
        if (!destroyed) cb.onError(YOUTUBE_UNREACHABLE_MESSAGE, { unreachable: true });
      }, READY_TIMEOUT_MS);
    });

  const whenReady = (fn: (p: YouTubePlayerLike) => void) => {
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
      window.clearTimeout(readyTimer);
      try {
        player?.destroy();
      } catch {
        /* already gone */
      }
      host.remove();
    },
  };
};
