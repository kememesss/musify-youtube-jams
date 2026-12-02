/**
 * Fallback YouTube player for networks where https://www.youtube.com/iframe_api
 * can't be loaded. It is still YouTube's own embed (served from the
 * privacy-enhanced host), driven through the same postMessage protocol the
 * official IFrame API script uses, so no script from youtube.com is needed.
 */
export const YOUTUBE_EMBED_HOST = "https://www.youtube-nocookie.com";

export type YouTubePlayerLike = Pick<
  YT.Player,
  | "loadVideoById"
  | "cueVideoById"
  | "playVideo"
  | "pauseVideo"
  | "seekTo"
  | "setVolume"
  | "getCurrentTime"
  | "getDuration"
  | "destroy"
>;

interface PlayerMessage {
  event?: string;
  info?: unknown;
}

export function createDirectYouTubePlayer(mount: HTMLElement, options: YT.PlayerOptions): YouTubePlayerLike {
  const params = new URLSearchParams({ enablejsapi: "1" });
  for (const [k, v] of Object.entries(options.playerVars ?? {})) params.set(k, String(v));

  const iframe = document.createElement("iframe");
  iframe.src = `${YOUTUBE_EMBED_HOST}/embed/?${params}`;
  iframe.title = "YouTube player";
  iframe.width = String(options.width ?? "100%");
  iframe.height = String(options.height ?? "100%");
  iframe.style.border = "0";
  iframe.allow = "autoplay; encrypted-media; picture-in-picture";
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  mount.replaceWith(iframe);

  let currentTime = 0;
  let duration = 0;
  let subscribed = false;
  let handshake: number | undefined;

  const post = (message: Record<string, unknown>) =>
    iframe.contentWindow?.postMessage(JSON.stringify({ ...message, id: 1, channel: "widget" }), YOUTUBE_EMBED_HOST);
  const command = (func: string, ...args: unknown[]) => post({ event: "command", func, args });

  const player: YouTubePlayerLike = {
    loadVideoById: (id) => {
      currentTime = 0;
      duration = 0;
      command("loadVideoById", id);
    },
    cueVideoById: (id) => {
      currentTime = 0;
      duration = 0;
      command("cueVideoById", id);
    },
    playVideo: () => command("playVideo"),
    pauseVideo: () => command("pauseVideo"),
    seekTo: (seconds, allowSeekAhead) => command("seekTo", seconds, allowSeekAhead),
    setVolume: (volume) => command("setVolume", volume),
    getCurrentTime: () => currentTime,
    getDuration: () => duration,
    destroy: () => {
      window.clearInterval(handshake);
      window.removeEventListener("message", onMessage);
      iframe.remove();
    },
  };
  const asEvent = (data: number) => ({ target: player as YT.Player, data });

  function onMessage(e: MessageEvent) {
    if (e.source !== iframe.contentWindow || e.origin !== YOUTUBE_EMBED_HOST) return;
    let msg: PlayerMessage;
    try {
      msg = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
    } catch {
      return;
    }
    if (!msg || typeof msg !== "object") return;

    window.clearInterval(handshake);
    if (!subscribed) {
      subscribed = true;
      command("addEventListener", "onStateChange");
      command("addEventListener", "onError");
    }

    switch (msg.event) {
      case "onReady":
        options.events?.onReady?.(asEvent(0));
        break;
      case "initialDelivery":
      case "infoDelivery": {
        const info = (msg.info ?? {}) as { currentTime?: number; duration?: number };
        if (typeof info.currentTime === "number") currentTime = info.currentTime;
        if (typeof info.duration === "number") duration = info.duration;
        break;
      }
      case "onStateChange":
        if (typeof msg.info === "number") options.events?.onStateChange?.(asEvent(msg.info));
        break;
      case "onError":
        if (typeof msg.info === "number") options.events?.onError?.(asEvent(msg.info));
        break;
    }
  }

  window.addEventListener("message", onMessage);
  // The embed only starts talking once it hears "listening"; repeat until it answers.
  iframe.addEventListener("load", () => {
    window.clearInterval(handshake);
    post({ event: "listening" });
    handshake = window.setInterval(() => post({ event: "listening" }), 300);
  });

  return player;
}
