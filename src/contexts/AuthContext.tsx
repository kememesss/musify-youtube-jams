import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "@/components/ui/sonner";
import { LinkedAccount, LinkedAccounts, Platform, PlatformTier } from "@/types/accounts";
import { TokenGetter } from "@/lib/api/common";
import { getSpotifyMe } from "@/lib/api/spotify";
import { getYouTubeChannelName, youtubeApiKey } from "@/lib/api/youtube";
import {
  exchangeSpotifyCode,
  isSpotifyConfigured,
  refreshSpotifyToken,
  startSpotifyLogin,
} from "@/lib/auth/spotify";
import { isGoogleConfigured, requestGoogleToken, revokeGoogleToken } from "@/lib/auth/google";

const STORAGE_KEY = "musify_accounts_v1";
const REFRESH_MARGIN_MS = 60_000;

interface StoredAuth {
  accounts: LinkedAccounts;
  guest: boolean;
}

interface AuthContextType {
  accounts: LinkedAccounts;
  /** At least one platform is linked. */
  isAuthenticated: boolean;
  /** Chose "Continue as guest" and has nothing linked. */
  isVisitor: boolean;
  spotifyTier: PlatformTier | null;
  configured: { youtube: boolean; spotify: boolean; youtubeSearch: boolean };
  linkYouTube: () => Promise<void>;
  linkSpotify: () => Promise<void>;
  completeSpotifyLogin: (code: string, state: string | null) => Promise<void>;
  unlink: (platform: Platform) => void;
  continueAsGuest: () => void;
  logout: () => void;
  /** Stable per-platform token getters (auto-refresh), safe to pass to API helpers. */
  tokenGetters: Record<Platform, TokenGetter>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};

function loadStored(): StoredAuth {
  try {
    localStorage.removeItem("musify_auth"); // old mock-auth key
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as StoredAuth;
  } catch {
    /* corrupted or blocked storage */
  }
  return { accounts: {}, guest: false };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [stored, setStored] = useState<StoredAuth>(loadStored);
  const accountsRef = useRef(stored.accounts);
  accountsRef.current = stored.accounts;
  const refreshing = useRef<Partial<Record<Platform, Promise<string | null>>>>({});

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    } catch {
      /* storage unavailable */
    }
  }, [stored]);

  const setAccount = useCallback((platform: Platform, account: LinkedAccount | undefined) => {
    setStored((prev) => {
      const accounts = { ...prev.accounts };
      if (account) accounts[platform] = account;
      else delete accounts[platform];
      return { accounts, guest: account ? false : prev.guest };
    });
  }, []);

  const refresh = useCallback(
    async (platform: Platform): Promise<string | null> => {
      const account = accountsRef.current[platform];
      if (!account) return null;
      try {
        if (platform === "spotify") {
          if (!account.refreshToken) throw new Error("no refresh token");
          const t = await refreshSpotifyToken(account.refreshToken);
          const next = { ...account, ...t };
          accountsRef.current = { ...accountsRef.current, spotify: next };
          setAccount("spotify", next);
          return t.accessToken;
        }
        const t = await requestGoogleToken(false);
        const next = { ...account, ...t };
        accountsRef.current = { ...accountsRef.current, youtube: next };
        setAccount("youtube", next);
        return t.accessToken;
      } catch {
        toast.error(
          platform === "spotify"
            ? "Your Spotify session expired. Please link Spotify again."
            : "Your YouTube session expired. Please link YouTube again.",
        );
        accountsRef.current = { ...accountsRef.current, [platform]: undefined };
        setAccount(platform, undefined);
        return null;
      }
    },
    [setAccount],
  );

  const getToken = useCallback(
    async (platform: Platform, opts?: { forceRefresh?: boolean }): Promise<string | null> => {
      const account = accountsRef.current[platform];
      if (!account) return null;
      const fresh = account.expiresAt - REFRESH_MARGIN_MS > Date.now();
      if (fresh && !opts?.forceRefresh) return account.accessToken;
      // Dedupe concurrent refreshes.
      refreshing.current[platform] ??= refresh(platform).finally(() => {
        delete refreshing.current[platform];
      });
      return refreshing.current[platform]!;
    },
    [refresh],
  );

  const tokenGetters = useMemo<Record<Platform, TokenGetter>>(
    () => ({
      youtube: (o) => getToken("youtube", o),
      spotify: (o) => getToken("spotify", o),
    }),
    [getToken],
  );

  // Re-check the Spotify plan on load — the user may have upgraded or downgraded.
  const spotifyLinked = Boolean(stored.accounts.spotify);
  useEffect(() => {
    if (!spotifyLinked) return;
    getSpotifyMe(tokenGetters.spotify)
      .then((me) => {
        const current = accountsRef.current.spotify;
        const tier: PlatformTier = me.product === "premium" ? "premium" : "free";
        if (current && current.tier !== tier) setAccount("spotify", { ...current, tier });
      })
      .catch(() => {
        /* offline or token problem — surfaced on next real request */
      });
  }, [spotifyLinked, tokenGetters, setAccount]);

  const linkYouTube = useCallback(async () => {
    try {
      const t = await requestGoogleToken(true);
      const channel = await getYouTubeChannelName(async () => t.accessToken);
      setAccount("youtube", {
        platform: "youtube",
        tier: "unknown",
        accessToken: t.accessToken,
        expiresAt: t.expiresAt,
        profile: { id: channel.id, displayName: channel.name, imageUrl: channel.imageUrl },
      });
      toast.success(`YouTube linked as ${channel.name}`);
    } catch (err) {
      toast.error((err as Error).message || "Couldn't link YouTube.");
    }
  }, [setAccount]);

  const linkSpotify = useCallback(async () => {
    try {
      await startSpotifyLogin(); // navigates away
    } catch (err) {
      toast.error((err as Error).message);
    }
  }, []);

  const completeSpotifyLogin = useCallback(
    async (code: string, state: string | null) => {
      const t = await exchangeSpotifyCode(code, state);
      const me = await getSpotifyMe(async () => t.accessToken);
      const tier: PlatformTier = me.product === "premium" ? "premium" : "free";
      setAccount("spotify", {
        platform: "spotify",
        tier,
        ...t,
        profile: { id: me.id, displayName: me.display_name || me.id, imageUrl: me.images?.[0]?.url },
      });
      toast.success(`Spotify linked (${tier === "premium" ? "Premium" : "Free"})`);
    },
    [setAccount],
  );

  const unlink = useCallback(
    (platform: Platform) => {
      const account = accountsRef.current[platform];
      if (platform === "youtube" && account) revokeGoogleToken(account.accessToken);
      setAccount(platform, undefined);
      toast.info(`${platform === "youtube" ? "YouTube" : "Spotify"} unlinked`);
    },
    [setAccount],
  );

  const continueAsGuest = useCallback(() => {
    setStored((prev) => ({ ...prev, guest: true }));
    toast.info("Listening as a guest");
  }, []);

  const logout = useCallback(() => {
    const yt = accountsRef.current.youtube;
    if (yt) revokeGoogleToken(yt.accessToken);
    setStored({ accounts: {}, guest: false });
    toast.info("All accounts unlinked");
  }, []);

  const isAuthenticated = Object.keys(stored.accounts).length > 0;

  return (
    <AuthContext.Provider
      value={{
        accounts: stored.accounts,
        isAuthenticated,
        isVisitor: stored.guest && !isAuthenticated,
        spotifyTier: stored.accounts.spotify?.tier ?? null,
        configured: {
          youtube: isGoogleConfigured,
          spotify: isSpotifyConfigured,
          youtubeSearch: Boolean(youtubeApiKey) || Boolean(stored.accounts.youtube),
        },
        linkYouTube,
        linkSpotify,
        completeSpotifyLogin,
        unlink,
        continueAsGuest,
        logout,
        tokenGetters,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
