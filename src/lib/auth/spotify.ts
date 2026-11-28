/**
 * Spotify Authorization Code flow with PKCE — runs entirely in the browser,
 * no client secret required. https://developer.spotify.com/documentation/web-api/tutorials/code-pkce-flow
 */

const AUTHORIZE_URL = "https://accounts.spotify.com/authorize";
const TOKEN_URL = "https://accounts.spotify.com/api/token";
const VERIFIER_KEY = "musify_spotify_pkce_verifier";
const STATE_KEY = "musify_spotify_pkce_state";

export const SPOTIFY_SCOPES = [
  "streaming", // Web Playback SDK (Premium)
  "user-read-email",
  "user-read-private", // needed for `product` (free/premium)
  "user-library-read",
  "playlist-read-private",
  "user-read-playback-state",
  "user-modify-playback-state",
].join(" ");

export const spotifyClientId = import.meta.env.VITE_SPOTIFY_CLIENT_ID ?? "";
export const isSpotifyConfigured = Boolean(spotifyClientId);

export function spotifyRedirectUri(): string {
  return import.meta.env.VITE_SPOTIFY_REDIRECT_URI || `${window.location.origin}/callback/spotify`;
}

export interface SpotifyTokens {
  accessToken: string;
  refreshToken?: string;
  expiresAt: number;
}

function randomString(length: number): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const values = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(values, (v) => chars[v % chars.length]).join("");
}

async function sha256Base64Url(input: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

/** Redirects the browser to Spotify's consent screen. */
export async function startSpotifyLogin(): Promise<void> {
  if (!isSpotifyConfigured) throw new Error("VITE_SPOTIFY_CLIENT_ID is not set.");
  if (!window.isSecureContext) {
    throw new Error("Spotify login needs a secure origin — open the app at http://127.0.0.1 or https.");
  }
  const verifier = randomString(64);
  const state = randomString(16);
  sessionStorage.setItem(VERIFIER_KEY, verifier);
  sessionStorage.setItem(STATE_KEY, state);

  const params = new URLSearchParams({
    client_id: spotifyClientId,
    response_type: "code",
    redirect_uri: spotifyRedirectUri(),
    scope: SPOTIFY_SCOPES,
    code_challenge_method: "S256",
    code_challenge: await sha256Base64Url(verifier),
    state,
  });
  window.location.assign(`${AUTHORIZE_URL}?${params}`);
}

async function tokenRequest(body: Record<string, string>): Promise<SpotifyTokens> {
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: spotifyClientId, ...body }),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error_description || json.error || `Spotify token error (${res.status})`);
  }
  return {
    accessToken: json.access_token,
    refreshToken: json.refresh_token,
    expiresAt: Date.now() + json.expires_in * 1000,
  };
}

/** Called on /callback/spotify with the `code` and `state` query params. */
export async function exchangeSpotifyCode(code: string, state: string | null): Promise<SpotifyTokens> {
  const expectedState = sessionStorage.getItem(STATE_KEY);
  const verifier = sessionStorage.getItem(VERIFIER_KEY);
  sessionStorage.removeItem(STATE_KEY);
  sessionStorage.removeItem(VERIFIER_KEY);
  if (!verifier || !expectedState || state !== expectedState) {
    throw new Error("Spotify login expired or was started in another tab. Please try again.");
  }
  return tokenRequest({
    grant_type: "authorization_code",
    code,
    redirect_uri: spotifyRedirectUri(),
    code_verifier: verifier,
  });
}

export async function refreshSpotifyToken(refreshToken: string): Promise<SpotifyTokens> {
  const tokens = await tokenRequest({ grant_type: "refresh_token", refresh_token: refreshToken });
  // Spotify may or may not rotate the refresh token.
  return { ...tokens, refreshToken: tokens.refreshToken ?? refreshToken };
}
