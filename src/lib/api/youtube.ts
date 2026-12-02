/**
 * YouTube Data API v3. Quota: 10,000 units/day by default.
 * search.list = 100 units, everything else used here = 1 unit.
 */
import { Song } from "@/types/music";
import { ApiError, Playlist, TokenGetter } from "./common";

const BASE = "https://www.googleapis.com/youtube/v3/";
export const youtubeApiKey = import.meta.env.VITE_YOUTUBE_API_KEY ?? "";

interface Thumbs {
  default?: { url: string };
  medium?: { url: string };
  high?: { url: string };
}
interface VideoResource {
  id: string;
  snippet: { title: string; channelId: string; channelTitle: string; thumbnails: Thumbs };
  contentDetails?: { duration: string };
  status?: { embeddable?: boolean };
}

async function ytFetch<T>(
  path: string,
  params: Record<string, string>,
  getToken?: TokenGetter,
): Promise<T> {
  const run = async (forceRefresh: boolean) => {
    const token = getToken ? await getToken({ forceRefresh }) : null;
    const query = new URLSearchParams(params);
    if (!token) {
      if (!youtubeApiKey) {
        throw new ApiError("Link YouTube or set VITE_YOUTUBE_API_KEY to use YouTube search.", 0, "youtube");
      }
      query.set("key", youtubeApiKey);
    }
    return fetch(`${BASE}${path}?${query}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
  };

  let res = await run(false);
  if (res.status === 401 && getToken) res = await run(true);
  const json = await res.json();
  if (!res.ok) {
    const reason = json?.error?.errors?.[0]?.reason;
    const message =
      reason === "quotaExceeded"
        ? "YouTube's daily API quota is used up. Try again tomorrow."
        : json?.error?.message || `YouTube API error (${res.status})`;
    throw new ApiError(message, res.status, "youtube");
  }
  return json as T;
}

/** For "mine" endpoints: never fall back to the API key. */
const authed =
  (getToken: TokenGetter): TokenGetter =>
  async (opts) => {
    const token = await getToken(opts);
    if (!token) throw new ApiError("Link YouTube to see your library.", 401, "youtube");
    return token;
  };

/** ISO-8601 duration (PT3M22S) → "3:22" */
export function parseIsoDuration(iso?: string): string | undefined {
  const m = iso?.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return undefined;
  const [h, min, s] = [Number(m[1] || 0), Number(m[2] || 0), Number(m[3] || 0)];
  const ss = String(s).padStart(2, "0");
  return h ? `${h}:${String(min).padStart(2, "0")}:${ss}` : `${min}:${ss}`;
}

function toSong(v: VideoResource): Song {
  const t = v.snippet.thumbnails;
  return {
    id: `yt:${v.id}`,
    title: v.snippet.title,
    artistId: `yt-channel:${v.snippet.channelId}`,
    artistName: v.snippet.channelTitle.replace(/ - Topic$/, ""),
    albumArt: t.high?.url || t.medium?.url || t.default?.url || "/placeholder.svg",
    youtubeId: v.id,
    source: "youtube",
    duration: parseIsoDuration(v.contentDetails?.duration),
  };
}

async function videosByIds(ids: string[], getToken?: TokenGetter): Promise<Song[]> {
  if (!ids.length) return [];
  const res = await ytFetch<{ items: VideoResource[] }>(
    "videos",
    { part: "snippet,contentDetails,status", id: ids.join(","), maxResults: "50" },
    getToken,
  );
  return res.items.filter((v) => v.status?.embeddable !== false).map(toSong);
}

export async function searchYouTube(q: string, getToken?: TokenGetter): Promise<Song[]> {
  const res = await ytFetch<{ items: { id: { videoId: string } }[] }>(
    "search",
    {
      part: "snippet",
      type: "video",
      videoCategoryId: "10", // Music
      videoEmbeddable: "true",
      maxResults: "20",
      q,
    },
    getToken,
  );
  return videosByIds(res.items.map((i) => i.id.videoId), getToken);
}

/**
 * Best embeddable YouTube video for a free-text query such as "Artist - Title".
 * Costs one search (100 quota units), so callers should cache the answer.
 */
export async function findYouTubeVideoId(q: string, getToken?: TokenGetter): Promise<string | null> {
  const res = await ytFetch<{ items: { id: { videoId: string } }[] }>(
    "search",
    {
      part: "snippet",
      type: "video",
      videoCategoryId: "10", // Music
      videoEmbeddable: "true",
      videoSyndicated: "true",
      maxResults: "1",
      q,
    },
    getToken,
  );
  return res.items[0]?.id.videoId ?? null;
}

export async function getYouTubeChannelName(getToken: TokenGetter): Promise<{ id: string; name: string; imageUrl?: string }> {
  const res = await ytFetch<{ items?: { id: string; snippet: { title: string; thumbnails: Thumbs } }[] }>(
    "channels",
    { part: "snippet", mine: "true" },
    authed(getToken),
  );
  const c = res.items?.[0];
  return c
    ? { id: c.id, name: c.snippet.title, imageUrl: c.snippet.thumbnails.default?.url }
    : { id: "me", name: "YouTube user" };
}

export async function getYouTubeLikedVideos(getToken: TokenGetter): Promise<Song[]> {
  const res = await ytFetch<{ items: VideoResource[] }>(
    "videos",
    { part: "snippet,contentDetails,status", myRating: "like", maxResults: "50" },
    authed(getToken),
  );
  return res.items.filter((v) => v.status?.embeddable !== false).map(toSong);
}

export async function getYouTubePlaylists(getToken: TokenGetter): Promise<Playlist[]> {
  const res = await ytFetch<{
    items: { id: string; snippet: { title: string; thumbnails: Thumbs }; contentDetails: { itemCount: number } }[];
  }>("playlists", { part: "snippet,contentDetails", mine: "true", maxResults: "50" }, authed(getToken));
  return res.items.map((p) => ({
    id: p.id,
    platform: "youtube",
    name: p.snippet.title,
    imageUrl: p.snippet.thumbnails.medium?.url || p.snippet.thumbnails.default?.url,
    trackCount: p.contentDetails.itemCount,
  }));
}

export async function getYouTubePlaylistTracks(playlistId: string, getToken: TokenGetter): Promise<Song[]> {
  const res = await ytFetch<{ items: { contentDetails: { videoId: string } }[] }>(
    "playlistItems",
    { part: "contentDetails", playlistId, maxResults: "50" },
    authed(getToken),
  );
  return videosByIds(res.items.map((i) => i.contentDetails.videoId), getToken);
}
