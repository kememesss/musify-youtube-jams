
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import SongCard from "../components/SongCard";
import { useMusic } from "../contexts/MusicContext";
import { Song } from "../types/music";
import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";
import { usePlayer } from "../contexts/PlayerContext";

const Artist = () => {
  const { artistId } = useParams<{ artistId: string }>();
  const { getArtistById, getArtistSongs } = useMusic();
  const { playSong } = usePlayer();
  const [artistSongs, setArtistSongs] = useState<Song[]>([]);

  const artist = artistId ? getArtistById(artistId) : undefined;
  
  useEffect(() => {
    if (artistId) {
      const songs = getArtistSongs(artistId);
      setArtistSongs(songs);
    }
  }, [artistId, getArtistSongs]);

  const handlePlayAll = () => {
    if (artistSongs.length > 0) {
      playSong(artistSongs[0], artistSongs);
    }
  };

  if (!artist) {
    return (
      <MainLayout>
        <div className="text-center py-16">
          <h2 className="text-xl font-medium mb-2">Artist not found</h2>
          <p className="text-gray-400">The artist you're looking for doesn't exist.</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      {/* Artist header */}
      <div className="flex flex-col md:flex-row gap-6 mb-8">
        <div className="shrink-0 w-40 h-40 md:w-48 md:h-48">
          <img
            src={artist.image}
            alt={artist.name}
            className="w-full h-full rounded-full object-cover border-2 border-musify-light/20"
          />
        </div>
        <div className="flex flex-col justify-end">
          <h1 className="text-4xl font-bold mb-2">{artist.name}</h1>
          {artist.bio && <p className="text-gray-300 max-w-2xl mb-4">{artist.bio}</p>}
          
          <div className="flex gap-2">
            <Button 
              onClick={handlePlayAll}
              disabled={!artistSongs.length} 
              className="flex items-center gap-2 bg-musify-purple hover:bg-musify-purple-dark"
            >
              <Play className="h-4 w-4" /> Play All
            </Button>
          </div>
        </div>
      </div>

      {/* Artist's songs */}
      <section className="mb-8">
        <h2 className="text-xl font-bold mb-4">Songs</h2>
        {artistSongs.length > 0 ? (
          <div className="flex flex-col gap-2">
            {artistSongs.map(song => (
              <SongCard key={song.id} song={song} variant="list" list={artistSongs} />
            ))}
          </div>
        ) : (
          <p className="text-gray-400">No songs found for this artist.</p>
        )}
      </section>
    </MainLayout>
  );
};

export default Artist;
