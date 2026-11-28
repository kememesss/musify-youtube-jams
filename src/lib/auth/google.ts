/**
 * Google Identity Services — OAuth 2.0 token model (browser only, no backend).
 * Access tokens last ~1 hour and there is no refresh token; we re-request
 * silently (prompt: "") when they expire.
 */
import { loadScript } from "@/player/loadScript";

export const YOUTUBE_SCOPE = "https://www.googleapis.com/auth/youtube.readonly";
export const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? "";
export const isGoogleConfigured = Boolean(googleClientId);

export interface GoogleToken {
  accessToken: string;
  expiresAt: number;
}

let tokenClient: GoogleTokenClient | null = null;
let pendingRequest: {
  resolve: (t: GoogleToken) => void;
  reject: (e: Error) => void;
} | null = null;

async function getTokenClient(): Promise<GoogleTokenClient> {
  if (tokenClient) return tokenClient;
  if (!isGoogleConfigured) throw new Error("VITE_GOOGLE_CLIENT_ID is not set.");
  await loadScript("https://accounts.google.com/gsi/client");
  if (!window.google) throw new Error("Google sign-in failed to load.");

  tokenClient = window.google.accounts.oauth2.initTokenClient({
    client_id: googleClientId,
    scope: YOUTUBE_SCOPE,
    callback: (resp) => {
      const req = pendingRequest;
      pendingRequest = null;
      if (!req) return;
      if (resp.error || !resp.access_token) {
        req.reject(new Error(resp.error_description || resp.error || "Google sign-in failed."));
      } else {
        req.resolve({ accessToken: resp.access_token, expiresAt: Date.now() + resp.expires_in * 1000 });
      }
    },
    error_callback: (err) => {
      const req = pendingRequest;
      pendingRequest = null;
      req?.reject(new Error(err.message || (err.type === "popup_closed" ? "Sign-in window was closed." : err.type)));
    },
  });
  return tokenClient;
}

/** Load GIS ahead of the click so the consent popup isn't blocked. */
export function preloadGoogleSignIn() {
  if (isGoogleConfigured) getTokenClient().catch(() => undefined);
}

/**
 * interactive=true shows the consent popup (must be called from a click handler).
 * interactive=false tries a silent refresh for an already-consented user.
 */
export async function requestGoogleToken(interactive: boolean): Promise<GoogleToken> {
  const client = await getTokenClient();
  if (pendingRequest) pendingRequest.reject(new Error("Superseded by a newer sign-in request."));
  return new Promise<GoogleToken>((resolve, reject) => {
    pendingRequest = { resolve, reject };
    client.requestAccessToken({ prompt: interactive ? "consent" : "" });
  });
}

export function revokeGoogleToken(accessToken: string) {
  window.google?.accounts.oauth2.revoke(accessToken);
}
