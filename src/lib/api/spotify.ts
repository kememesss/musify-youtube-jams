/** Spotify Web API. Every call needs a user token (no client-credentials without a backend). */
import { Song } from "@/types/music";
import { ApiError, formatMs, Playlist, sleep, TokenGetter } from "./common";

const BASE = "https://api.spotify.com/v1";

interface SpotifyImage {
  url: string;
}
interface SpotifyTrack {
  id: string;
  uri: string;
  name: string;
  duration_ms: number;
  is_playable?: boolean;
  artists: { id: string; name: string }[];
  album: { images: SpotifyImage[] };
}
export interface SpotifyMe {
  id: string;
  display_name: string | null;
  product?: "premium" | "free" | "open";
  images?: SpotifyImage[];
}

async function spFetch<T>(getToken: TokenGetter, path: string, init: RequestInit = {}): Promise<T> {
  const run = async (forceRefresh: boolean) => {
    const token = await getToken({ forceRefresh });
    if (!token) throw new ApiError("Link your Spotify account first.", 401, "spotify");
    return fetch(`${BASE}${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...init.headers },
    });
  };

  let res = await run(false);
  if (res.status === 401) res = await run(true);
  if (res.status === 429) {
    const wait = Number(res.headers.get("Retry-After") || 1);
    await sleep(Math.min(wait, 10) * 1000);
    res = await run(false);
  }
  if (res.status === 204) return undefined as T;

  const text = await res.text();
  const json = text ? JSON.parse(text) : undefined;
  if (!res.ok) {
    const message =
      res.status === 403
        ? json?.error?.message ||
          "Spotify refused this request. In Development Mode your account must be added under the app's User Management."
        : json?.error?.message || `Spotify API error (${res.status})`;
    throw new ApiError(message, res.status, "spotify");
  }
  return json as T;
}

function toSong(t: SpotifyTrack): Song {
  return {
    id: `sp:${t.id}`,
    title: t.name,
    artistId: `sp-artist:${t.artists[0]?.id ?? "unknown"}`,
    artistName: t.artists.map((a) => a.name).join(", "),
    albumArt: t.album.images[0]?.url || "/placeholder.svg",
    spotifyId: t.id,
    spotifyUri: t.uri,
    source: "spotify",
    duration: formatMs(t.duration_ms),
  };
}

const playable = (t: SpotifyTrack | null | undefined): t is SpotifyTrack =>
  Boolean(t && t.id && t.is_playable !== false);

export const getSpotifyMe = (getToken: TokenGetter) => spFetch<SpotifyMe>(getToken, "/me");

export async function searchSpotify(q: string, getToken: TokenGetter): Promise<Song[]> {
  const params = new URLSearchParams({ q, type: "track", limit: "20", market: "from_token" });
  const res = await spFetch<{ tracks: { items: SpotifyTrack[] } }>(getToken, `/search?${params}`);
  return res.tracks.items.filter(playable).map(toSong);
}

export async function getSpotifySavedTracks(getToken: TokenGetter): Promise<Song[]> {
  const res = await spFetch<{ items: { track: SpotifyTrack }[] }>(getToken, "/me/tracks?limit=50&market=from_token");
  return res.items.map((i) => i.track).filter(playable).map(toSong);
}

export async function getSpotifyPlaylists(getToken: TokenGetter): Promise<Playlist[]> {
  const res = await spFetch<{
    items: ({ id: string; name: string; images: SpotifyImage[] | null; tracks?: { total: number } } | null)[];
  }>(getToken, "/me/playlists?limit=50");
  return res.items
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .map((p) => ({
      id: p.id,
      platform: "spotify",
      name: p.name,
      imageUrl: p.images?.[0]?.url,
      trackCount: p.tracks?.total,
    }));
}

export async function getSpotifyPlaylistTracks(playlistId: string, getToken: TokenGetter): Promise<Song[]> {
  const res = await spFetch<{ items: { track: SpotifyTrack | null }[] }>(
    getToken,
    `/playlists/${encodeURIComponent(playlistId)}/tracks?limit=100&market=from_token`,
  );
  return res.items.map((i) => i.track).filter(playable).map(toSong);
}

/** Premium only: start a track on the Web Playback SDK device. */
export function spotifyPlay(getToken: TokenGetter, deviceId: string, uri: string) {
  return spFetch<void>(getToken, `/me/player/play?device_id=${encodeURIComponent(deviceId)}`, {
    method: "PUT",
    body: JSON.stringify({ uris: [uri] }),
  });
}
