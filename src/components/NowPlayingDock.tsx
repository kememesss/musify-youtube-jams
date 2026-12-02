import React, { useRef, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePlayer } from "@/contexts/PlayerContext";
import { useAuth } from "@/contexts/AuthContext";
import { usePlaybackEngine } from "@/player/usePlaybackEngine";
import { AdapterKind } from "@/player/types";

function sourceLabel(kind: AdapterKind | null, spotifyLinked: boolean, matched: boolean): string {
  switch (kind) {
    case "youtube":
      return matched ? "Full song from YouTube" : "YouTube";
    case "spotify-sdk":
      return "Spotify Premium";
    case "spotify-embed":
      return spotifyLinked ? "Spotify Free" : "Spotify preview";
    case "soundcloud":
      return "SoundCloud";
    case "mp3":
      return "Audio";
    default:
      return "";
  }
}

/**
 * The single, app-wide player surface. Mounted once in App.tsx (outside the
 * routes) so playback survives navigation. YouTube's API policy requires the
 * player to stay visible at ≥200×200, so it is never hidden while a song is loaded.
 */
const NowPlayingDock: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { currentSong } = usePlayer();
  const { accounts } = useAuth();
  const { error, kind, resolving, matched, retry } = usePlaybackEngine(containerRef);
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={cn(
        "fixed right-4 z-40 overflow-hidden rounded-lg border border-musify-light/30 bg-musify-darker shadow-2xl",
        "bottom-44 md:bottom-28",
        expanded ? "w-[320px]" : "w-[200px]",
        !currentSong && "hidden",
      )}
      aria-label="Now playing"
    >
      <div className="flex items-center justify-between px-2 py-1 text-[11px] text-gray-300">
        <span className="truncate">
          {resolving ? "YouTube" : sourceLabel(kind, Boolean(accounts.spotify), matched)}
        </span>
        <button
          onClick={() => setExpanded((e) => !e)}
          className="rounded p-1 hover:bg-musify-light/20"
          title={expanded ? "Smaller player" : "Larger player"}
        >
          {expanded ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
        </button>
      </div>
      <div className={cn("relative", expanded ? "h-[320px]" : "h-[200px]")}>
        <div ref={containerRef} className="absolute inset-0" />
        {resolving && (
          <div className="absolute inset-0 flex items-center justify-center p-3 text-center text-xs text-gray-300">
            Finding this song on YouTube…
          </div>
        )}
        {error && (
          <div
            className={cn(
              "absolute inset-x-0 bottom-0 bg-black/80 p-2 text-center text-xs text-red-300",
              retry && "inset-y-0 flex flex-col items-center justify-center gap-2",
            )}
          >
            <span>{error}</span>
            {retry && (
              <button
                onClick={retry}
                className="rounded bg-musify-light/30 px-3 py-1 text-white hover:bg-musify-light/50"
              >
                Try again
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default NowPlayingDock;
