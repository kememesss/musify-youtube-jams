export type Platform = "youtube" | "spotify";

/**
 * The platform's own plan.
 * - spotify: detected from GET /v1/me `product`.
 * - youtube: the API can't report YouTube Premium, so it is always "unknown".
 *   YouTube itself decides whether to show ads in the embedded player.
 */
export type PlatformTier = "free" | "premium" | "unknown";

export interface LinkedAccount {
  platform: Platform;
  tier: PlatformTier;
  accessToken: string;
  refreshToken?: string;
  /** epoch ms */
  expiresAt: number;
  profile: {
    id: string;
    displayName: string;
    imageUrl?: string;
  };
}

export type LinkedAccounts = Partial<Record<Platform, LinkedAccount>>;
