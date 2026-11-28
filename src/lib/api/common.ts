export type TokenGetter = (opts?: { forceRefresh?: boolean }) => Promise<string | null>;

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public platform: "youtube" | "spotify",
  ) {
    super(message);
  }
}

export interface Playlist {
  id: string;
  platform: "youtube" | "spotify";
  name: string;
  imageUrl?: string;
  trackCount?: number;
}

export function formatMs(ms: number): string {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
