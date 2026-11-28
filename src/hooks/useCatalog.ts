import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { Platform } from "@/types/accounts";
import {
  getYouTubeLikedVideos,
  getYouTubePlaylists,
  getYouTubePlaylistTracks,
  searchYouTube,
  youtubeApiKey,
} from "@/lib/api/youtube";
import {
  getSpotifyPlaylists,
  getSpotifyPlaylistTracks,
  getSpotifySavedTracks,
  searchSpotify,
} from "@/lib/api/spotify";

// YouTube search costs 100 of 10,000 daily quota units — cache results generously.
const SEARCH_STALE = 30 * 60_000;
const LIBRARY_STALE = 5 * 60_000;

export function useYouTubeSearch(q: string) {
  const { accounts, tokenGetters } = useAuth();
  const linked = Boolean(accounts.youtube);
  return useQuery({
    queryKey: ["youtube", "search", q],
    queryFn: () => searchYouTube(q, linked ? tokenGetters.youtube : undefined),
    enabled: Boolean(q) && (linked || Boolean(youtubeApiKey)),
    staleTime: SEARCH_STALE,
  });
}

export function useSpotifySearch(q: string) {
  const { accounts, tokenGetters } = useAuth();
  return useQuery({
    queryKey: ["spotify", "search", q],
    queryFn: () => searchSpotify(q, tokenGetters.spotify),
    enabled: Boolean(q) && Boolean(accounts.spotify),
    staleTime: SEARCH_STALE,
  });
}

export function useLikedOnPlatform(platform: Platform) {
  const { accounts, tokenGetters } = useAuth();
  return useQuery({
    queryKey: [platform, "liked", accounts[platform]?.profile.id],
    queryFn: () =>
      platform === "youtube"
        ? getYouTubeLikedVideos(tokenGetters.youtube)
        : getSpotifySavedTracks(tokenGetters.spotify),
    enabled: Boolean(accounts[platform]),
    staleTime: LIBRARY_STALE,
  });
}

export function usePlaylists(platform: Platform) {
  const { accounts, tokenGetters } = useAuth();
  return useQuery({
    queryKey: [platform, "playlists", accounts[platform]?.profile.id],
    queryFn: () =>
      platform === "youtube" ? getYouTubePlaylists(tokenGetters.youtube) : getSpotifyPlaylists(tokenGetters.spotify),
    enabled: Boolean(accounts[platform]),
    staleTime: LIBRARY_STALE,
  });
}

export function usePlaylistTracks(platform: Platform, playlistId: string | null) {
  const { accounts, tokenGetters } = useAuth();
  return useQuery({
    queryKey: [platform, "playlist", playlistId],
    queryFn: () =>
      platform === "youtube"
        ? getYouTubePlaylistTracks(playlistId!, tokenGetters.youtube)
        : getSpotifyPlaylistTracks(playlistId!, tokenGetters.spotify),
    enabled: Boolean(playlistId) && Boolean(accounts[platform]),
    staleTime: LIBRARY_STALE,
  });
}
