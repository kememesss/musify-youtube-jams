import React from "react";
import { Song } from "@/types/music";
import SongCard from "./SongCard";

interface Props {
  title: string;
  songs?: Song[];
  isLoading?: boolean;
  error?: unknown;
  /** Shown instead of the list (e.g. "Link Spotify to search"). */
  notice?: React.ReactNode;
  emptyText?: string;
  variant?: "grid" | "list";
  limit?: number;
}

const SongListSection: React.FC<Props> = ({
  title,
  songs,
  isLoading,
  error,
  notice,
  emptyText = "Nothing here yet.",
  variant = "list",
  limit,
}) => {
  const shown = limit ? songs?.slice(0, limit) : songs;

  let body: React.ReactNode;
  if (notice) body = <div className="text-sm text-gray-400">{notice}</div>;
  else if (isLoading) body = <p className="text-sm text-gray-400">Loading…</p>;
  else if (error) body = <p className="text-sm text-red-400">{(error as Error).message}</p>;
  else if (!shown?.length) body = <p className="text-sm text-gray-400">{emptyText}</p>;
  else if (variant === "grid")
    body = (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {shown.map((song) => (
          <SongCard key={song.id} song={song} list={songs} />
        ))}
      </div>
    );
  else
    body = (
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
        {shown.map((song) => (
          <SongCard key={song.id} song={song} list={songs} variant="list" />
        ))}
      </div>
    );

  return (
    <section className="mb-8">
      {title && <h2 className="mb-4 text-xl font-medium">{title}</h2>}
      {body}
    </section>
  );
};

export default SongListSection;
