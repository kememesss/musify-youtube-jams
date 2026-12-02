
import React, { useState, useEffect } from "react";
import MainLayout from "../layouts/MainLayout";
import SongCard from "../components/SongCard";
import ArtistCard from "../components/ArtistCard";
import { useAuth } from "../contexts/AuthContext";
import { useMusic } from "../contexts/MusicContext";
import { usePlayer } from "../contexts/PlayerContext";
import { Button } from "@/components/ui/button";
import { Artist } from "@/types/music";
import AuthModal from "@/components/AuthModal";
import SongListSection from "@/components/SongListSection";
import { useLikedOnPlatform } from "@/hooks/useCatalog";
import { spotifyPicks } from "@/data/mockData";

const Index = () => {
  const { isAuthenticated, isVisitor, accounts } = useAuth();
  const ytLiked = useLikedOnPlatform("youtube");
  const spSaved = useLikedOnPlatform("spotify");
  const { recommendedSongs, artists } = useMusic();
  const { likedSongs } = usePlayer();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [featuredArtists, setFeaturedArtists] = useState<Artist[]>([]);

  useEffect(() => {
    // Get a random selection of artists to feature
    if (artists.length > 0) {
      const shuffled = [...artists].sort(() => 0.5 - Math.random());
      setFeaturedArtists(shuffled.slice(0, 5));
    }
  }, [artists]);

  return (
    <MainLayout>
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-b from-musify-purple/30 to-musify-dark rounded-xl p-8 mb-8">
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-4xl font-bold mb-3">Welcome to Musify</h1>
          <p className="text-lg text-gray-200 mb-6">
            Play music from YouTube and Spotify in one place. Link your accounts or listen as a guest.
          </p>
          {!isAuthenticated && !isVisitor && (
            <Button 
              onClick={() => setShowAuthModal(true)}
              className="bg-musify-purple hover:bg-musify-purple-dark text-white py-2 px-6 rounded-full"
            >
              Get Started
            </Button>
          )}
        </div>
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-20">
          <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <path
              fill="#8B5CF6"
              d="M47.5,-57.2C59.5,-45.8,66.2,-28.6,68.3,-11.1C70.4,6.4,67.8,24.1,58.4,38C49,51.9,32.9,62,15.5,66.7C-1.9,71.5,-20.6,71,-38.7,64C-56.8,57,-74.3,43.5,-81.9,25.5C-89.4,7.5,-87,-15,-75.8,-31.2C-64.5,-47.4,-44.5,-57.3,-26.8,-65.8C-9.1,-74.3,6.3,-81.4,22.7,-77.9C39,-74.4,56.3,-60.2,63.8,-45.5Z"
              transform="translate(100 100)"
            />
          </svg>
        </div>
      </div>

      {/* Recently Played or Featured Section */}
      <section className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Popular Songs</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {recommendedSongs.map(song => (
            <SongCard key={song.id} song={song} list={recommendedSongs} />
          ))}
        </div>
      </section>

      <SongListSection
        title={
          accounts.spotify?.tier === "premium"
            ? "From Spotify"
            : accounts.spotify
              ? "From Spotify (plays in Spotify's player)"
              : "From Spotify (full songs play from YouTube when available, otherwise a Spotify preview)"
        }
        variant="grid"
        songs={spotifyPicks}
      />

      {accounts.youtube && (
        <SongListSection
          title="Your YouTube likes"
          variant="grid"
          limit={6}
          songs={ytLiked.data}
          isLoading={ytLiked.isLoading}
          error={ytLiked.error}
        />
      )}
      {accounts.spotify && (
        <SongListSection
          title={`Your Spotify saved tracks${accounts.spotify.tier === "premium" ? "" : " (Spotify Free)"}`}
          variant="grid"
          limit={6}
          songs={spSaved.data}
          isLoading={spSaved.isLoading}
          error={spSaved.error}
        />
      )}

      {/* Featured Artists */}
      <section className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Popular Artists</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {featuredArtists.map(artist => (
            <ArtistCard key={artist.id} artist={artist} />
          ))}
        </div>
      </section>

      {/* Musify likes are stored locally, so guests see them too */}
      {likedSongs.length > 0 && (
        <section className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Your Liked Songs</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {likedSongs.slice(0, 6).map(song => (
              <SongCard key={song.id} song={song} list={likedSongs} />
            ))}
          </div>
        </section>
      )}

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </MainLayout>
  );
};

export default Index;
