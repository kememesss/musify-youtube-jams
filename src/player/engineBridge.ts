import { useSyncExternalStore } from "react";

/**
 * Progress is updated several times a second. Keeping it out of PlayerContext
 * avoids re-rendering every consumer of the player on each tick.
 */
export interface Progress {
  position: number; // seconds
  duration: number; // seconds
}

let progress: Progress = { position: 0, duration: 0 };
const listeners = new Set<() => void>();

export function setProgress(next: Progress) {
  if (
    Math.abs(next.position - progress.position) < 0.25 &&
    next.duration === progress.duration
  ) {
    return;
  }
  progress = next;
  listeners.forEach((l) => l());
}

export function resetProgress(duration = 0) {
  progress = { position: 0, duration };
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

const getSnapshot = () => progress;

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, getSnapshot);
}

/** The mounted PlaybackEngine registers its seek implementation here. */
let seekImpl: ((seconds: number) => void) | null = null;

export function registerSeek(fn: ((seconds: number) => void) | null) {
  seekImpl = fn;
}

export function seekTo(seconds: number) {
  seekImpl?.(seconds);
  setProgress({ ...progress, position: seconds });
}

export function formatTime(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "0:00";
  const s = Math.floor(totalSeconds);
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}
