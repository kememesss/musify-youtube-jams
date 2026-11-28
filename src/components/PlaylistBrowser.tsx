import React, { useState } from "react";
import { ArrowLeft, Play } from "lucide-react";
import { Platform } from "@/types/accounts";
import { usePlaylists, usePlaylistTracks } from "@/hooks/useCatalog";
import { usePlayer } from "@/contexts/PlayerContext";
import { Button } from "@/components/ui/button";
import SongListSection from "./SongListSection";

const PlaylistBrowser: React.FC<{ platform: Platform }> = ({ platform }) => {
  const playlists = usePlaylists(platform);
  const [openId, setOpenId] = useState<string | null>(null);
  const tracks = usePlaylistTracks(platform, openId);
  const { playSong } = usePlayer();
  const open = playlists.data?.find((p) => p.id === openId);

  if (open) {
    return (
      <div>
        <div className="mb-4 flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => setOpenId(null)}>
            <ArrowLeft className="mr-1 h-4 w-4" /> Playlists
          </Button>
          <h3 className="truncate text-lg font-medium">{open.name}</h3>
          {tracks.data?.length ? (
            <Button
              size="sm"
              className="bg-musify-purple hover:bg-musify-purple-dark"
              onClick={() => playSong(tracks.data[0], tracks.data)}
            >
              <Play className="mr-1 h-4 w-4" /> Play all
            </Button>
          ) : null}
        </div>
        <SongListSection
          title=""
          songs={tracks.data}
          isLoading={tracks.isLoading}
          error={tracks.error}
          emptyText="No playable tracks in this playlist."
        />
      </div>
    );
  }

  if (playlists.isLoading) return <p className="text-sm text-gray-400">Loading playlists…</p>;
  if (playlists.error) return <p className="text-sm text-red-400">{(playlists.error as Error).message}</p>;
  if (!playlists.data?.length) return <p className="text-sm text-gray-400">No playlists yet.</p>;

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {playlists.data.map((p) => (
        <button
          key={p.id}
          onClick={() => setOpenId(p.id)}
          className="overflow-hidden rounded-md bg-musify-darker text-left transition-colors hover:bg-musify-light/20"
        >
          <div className="aspect-square bg-musify-light/20">
            {p.imageUrl && <img src={p.imageUrl} alt="" className="h-full w-full object-cover" />}
          </div>
          <div className="p-3">
            <p className="line-clamp-1 text-sm font-medium">{p.name}</p>
            {p.trackCount !== undefined && <p className="text-xs text-gray-400">{p.trackCount} tracks</p>}
          </div>
        </button>
      ))}
    </div>
  );
};

export default PlaylistBrowser;
