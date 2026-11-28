const pending = new Map<string, Promise<void>>();

/** Inject a <script> once; repeated calls share the same promise. */
export function loadScript(src: string): Promise<void> {
  const existing = pending.get(src);
  if (existing) return existing;

  const p = new Promise<void>((resolve, reject) => {
    const tag = document.createElement("script");
    tag.src = src;
    tag.async = true;
    tag.onload = () => resolve();
    tag.onerror = () => {
      pending.delete(src); // allow a retry later
      reject(new Error(`Failed to load ${src}`));
    };
    document.head.appendChild(tag);
  });
  pending.set(src, p);
  return p;
}

/**
 * Some SDKs signal readiness through a global callback rather than onload.
 * Resolves with whatever the callback receives.
 */
export function loadScriptWithGlobalCallback<T = void>(
  src: string,
  callbackName: "onYouTubeIframeAPIReady" | "onSpotifyWebPlaybackSDKReady" | "onSpotifyIframeApiReady",
  /** Return `{ value }` if the SDK is already initialised, otherwise null. */
  isAlreadyReady: () => { value: T } | null,
): Promise<T> {
  const key = `${src}#${callbackName}`;
  const existing = pending.get(key) as Promise<T> | undefined;
  if (existing) return existing;

  const p = new Promise<T>((resolve, reject) => {
    const ready = isAlreadyReady();
    if (ready) {
      resolve(ready.value);
      return;
    }
    const w = window as unknown as Record<string, unknown>;
    const previous = w[callbackName] as ((arg: T) => void) | undefined;
    w[callbackName] = (arg: T) => {
      previous?.(arg);
      resolve(arg);
    };
    loadScript(src).catch((err) => {
      pending.delete(key);
      reject(err);
    });
  });
  pending.set(key, p as Promise<void>);
  return p;
}
