import React from "react";
import MainLayout from "../layouts/MainLayout";
import SongCard from "../components/SongCard";
import { usePlayer } from "../contexts/PlayerContext";
import { Button } from "@/components/ui/button";
import { Play, Shuffle } from "lucide-react";

/** Musify likes are stored in this browser, so guests and linked users both have them. */
const LikedSongs = () => {
  const { likedSongs, playSong, isShuffle, toggleShuffle } = usePlayer();

  const handlePlayAll = () => {
    if (likedSongs.length) playSong(likedSongs[0], likedSongs);
  };

  const handleShufflePlay = () => {
    if (!likedSongs.length) return;
    if (!isShuffle) toggleShuffle();
    playSong(likedSongs[Math.floor(Math.random() * likedSongs.length)], likedSongs);
  };

  return (
    <MainLayout>
      <div className="mb-8">
        <div className="mb-6 rounded-lg bg-gradient-to-r from-musify-purple/30 to-musify-light/10 p-6">
          <h1 className="mb-2 text-3xl font-bold">Liked Songs</h1>
          <p className="text-gray-400">{likedSongs.length} songs · saved in this browser</p>

          {likedSongs.length > 0 && (
            <div className="mt-4 flex gap-2">
              <Button onClick={handlePlayAll} className="bg-musify-purple hover:bg-musify-purple-dark">
                <Play className="mr-2 h-4 w-4" /> Play All
              </Button>
              <Button
                onClick={handleShufflePlay}
                variant="outline"
                className="border-musify-light/30 hover:bg-musify-light/20"
              >
                <Shuffle className="mr-2 h-4 w-4" /> Shuffle
              </Button>
            </div>
          )}
        </div>

        {likedSongs.length > 0 ? (
          <div className="mt-6 flex flex-col gap-2">
            {likedSongs.map((song) => (
              <SongCard key={song.id} song={song} variant="list" list={likedSongs} />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center">
            <p className="mb-2 text-gray-400">No liked songs yet</p>
            <p className="text-sm text-gray-500">Click the heart icon on any song to add it here.</p>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default LikedSongs;
