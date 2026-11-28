import { AdapterFactory } from "../types";

export const createMp3Adapter: AdapterFactory = (container, cb, deps) => {
  const host = document.createElement("div");
  host.className = "flex h-full w-full items-center justify-center bg-musify-darker";
  const cover = document.createElement("img");
  cover.className = "max-h-full max-w-full object-contain";
  cover.alt = "";
  host.appendChild(cover);
  container.appendChild(host);

  const audio = new Audio();
  audio.preload = "auto";
  audio.volume = deps.initialVolume / 100;

  const onPlaying = () => {
    cb.onReady();
    cb.onPlayStateChange?.(true);
  };
  const onEnded = () => cb.onEnded();
  const onError = () => cb.onError("This audio file couldn't be played.");
  audio.addEventListener("playing", onPlaying);
  audio.addEventListener("ended", onEnded);
  audio.addEventListener("error", onError);

  const tryPlay = () =>
    audio.play().catch((err: DOMException) => {
      // NotAllowedError = autoplay blocked; the user just needs to press play.
      if (err.name !== "NotAllowedError" && err.name !== "AbortError") {
        cb.onError("This audio file couldn't be played.");
      } else {
        cb.onPlayStateChange?.(false);
      }
    });

  return {
    kind: "mp3",
    async load(song, autoplay) {
      if (!song.mp3Url) {
        cb.onError("This song has no audio URL.");
        return;
      }
      cover.src = song.albumArt || "";
      audio.src = song.mp3Url;
      if (autoplay) tryPlay();
    },
    play: () => void tryPlay(),
    pause: () => audio.pause(),
    seek: (s) => {
      audio.currentTime = s;
    },
    setVolume: (v) => {
      audio.volume = v / 100;
    },
    getState: () => ({ position: audio.currentTime || 0, duration: audio.duration || 0 }),
    destroy() {
      audio.pause();
      audio.removeEventListener("playing", onPlaying);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
      audio.src = "";
      host.remove();
    },
  };
};
