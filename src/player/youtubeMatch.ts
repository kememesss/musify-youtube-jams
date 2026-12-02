/**
 * Finds the YouTube video for a track that came from another catalogue, so
 * listeners who haven't linked Spotify hear the full song in YouTube's player
 * instead of a 30-second preview. Each lookup is a YouTube search (100 quota
 * units), so answers are kept in localStorage.
 */
import { Song } from "@/types/music";
import { TokenGetter } from "@/lib/api/common";
import { findYouTubeVideoId } from "@/lib/api/youtube";

const STORAGE_KEY = "musify_yt_matches_v1";
const MAX_STORED = 500;

/** song id → video id, or null when no usable video was found this session. */
const matches = new Map<string, string | null>();
const inflight = new Map<string, Promise<string | null>>();

try {
  const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Record<string, unknown>;
  for (const [id, videoId] of Object.entries(stored)) {
    if (typeof videoId === "string") matches.set(id, videoId);
  }
} catch {
  /* storage unavailable or corrupt: start empty */
}

function persist() {
  const found = [...matches].filter((e): e is [string, string] => typeof e[1] === "string").slice(-MAX_STORED);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(found)));
  } catch {
    /* storage unavailable: matches last for this session only */
  }
}

/** A video id, null if the lookup failed, or undefined if it hasn't been tried yet. */
export function peekYouTubeMatch(song: Song): string | null | undefined {
  return matches.get(song.id);
}

/** Never rejects: a failed lookup (no API key, quota used up, no result) resolves to null. */
export function resolveYouTubeMatch(song: Song, getToken?: TokenGetter): Promise<string | null> {
  const known = matches.get(song.id);
  if (known !== undefined) return Promise.resolve(known);
  const running = inflight.get(song.id);
  if (running) return running;

  const p = findYouTubeVideoId(`${song.artistName} - ${song.title}`, getToken)
    .catch(() => null)
    .then((videoId) => {
      matches.set(song.id, videoId);
      inflight.delete(song.id);
      if (videoId) persist();
      return videoId;
    });
  inflight.set(song.id, p);
  return p;
}

/** The matched video turned out to be unplayable; stop using it. */
export function rejectYouTubeMatch(songId: string) {
  matches.set(songId, null);
  persist();
}
