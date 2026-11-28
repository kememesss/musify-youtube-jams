import { loadScript } from "../loadScript";
import { AdapterFactory } from "../types";

export const createSoundCloudAdapter: AdapterFactory = (container, cb, deps) => {
  let widget: SoundCloudWidget | null = null;
  let iframe: HTMLIFrameElement | null = null;
  let position = 0;
  let duration = 0;
  let poll: number | undefined;
  let volume = deps.initialVolume;

  const clear = () => {
    window.clearInterval(poll);
    iframe?.remove();
    iframe = null;
    widget = null;
  };

  return {
    kind: "soundcloud",
    async load(song, autoplay) {
      if (!song.soundcloudUrl) {
        cb.onError("This song has no SoundCloud URL.");
        return;
      }
      clear();
      try {
        await loadScript("https://w.soundcloud.com/player/api.js");
      } catch {
        cb.onError("SoundCloud player failed to load.");
        return;
      }
      if (!window.SC) return;

      iframe = document.createElement("iframe");
      iframe.className = "h-full w-full";
      iframe.allow = "autoplay";
      iframe.src =
        `https://w.soundcloud.com/player/?url=${encodeURIComponent(song.soundcloudUrl)}` +
        `&auto_play=${autoplay}&hide_related=true&show_comments=false&show_user=false` +
        `&show_reposts=false&show_teaser=false&visual=true`;
      container.appendChild(iframe);

      const w = window.SC.Widget(iframe);
      widget = w;
      const { READY, FINISH, ERROR } = window.SC.Widget.Events;
      w.bind(READY, () => {
        w.setVolume(volume); // SoundCloud widget volume is 0–100
        if (autoplay) w.play();
        w.getDuration((ms) => (duration = ms / 1000));
        cb.onReady();
        poll = window.setInterval(() => w.getPosition((ms) => (position = ms / 1000)), 500);
      });
      w.bind(FINISH, () => cb.onEnded());
      w.bind(ERROR, () => cb.onError("SoundCloud couldn't play this track."));
    },
    play: () => widget?.play(),
    pause: () => widget?.pause(),
    seek: (s) => widget?.seekTo(s * 1000),
    setVolume: (v) => {
      volume = v;
      widget?.setVolume(v);
    },
    getState: () => ({ position, duration }),
    destroy: clear,
  };
};
