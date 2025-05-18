
import React from "react";
import MainLayout from "../layouts/MainLayout";
import SongCard from "../components/SongCard";
import YTPlayer from "../components/YTPlayer";
import { usePlayer } from "../contexts/PlayerContext";
import { useAuth } from "../contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Play, Shuffle } from "lucide-react";
import AuthModal from "@/components/AuthModal";

const LikedSongs = () => {
  const { likedSongs, playSong } = usePlayer();
  const { isAuthenticated, isVisitor } = useAuth();
  const [showAuthModal, setShowAuthModal] = React.useState(false);

  const handlePlayAll = () => {
    if (likedSongs.length > 0) {
      playSong(likedSongs[0]);
    }
  };

  const handleShufflePlay = () => {
    if (likedSongs.length > 0) {
      const randomIndex = Math.floor(Math.random() * likedSongs.length);
      playSong(likedSongs[randomIndex]);
    }
  };

  if (!isAuthenticated && !isVisitor) {
    return (
      <MainLayout>
        <div className="bg-musify-darker border border-musify-light/20 rounded-lg p-6 text-center">
          <h2 className="text-xl font-medium mb-2">Sign in to view your liked songs</h2>
          <p className="text-gray-400 mb-4">
            Create an account or log in to save your favorite songs and access your library.
          </p>
          <Button 
            onClick={() => setShowAuthModal(true)}
            className="bg-musify-purple hover:bg-musify-purple-dark"
          >
            Sign in
          </Button>
        </div>
        <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
      </MainLayout>
    );
  }

  if (isVisitor) {
    return (
      <MainLayout>
        <div className="bg-musify-darker border border-musify-light/20 rounded-lg p-6 text-center">
          <h2 className="text-xl font-medium mb-2">Create an account to save liked songs</h2>
          <p className="text-gray-400 mb-4">
            You're currently browsing as a visitor. Create an account to like songs and build your collection.
          </p>
          <Button 
            onClick={() => setShowAuthModal(true)}
            className="bg-musify-purple hover:bg-musify-purple-dark"
          >
            Create Account
          </Button>
        </div>
        <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="mb-8">
        <div className="bg-gradient-to-r from-musify-purple/30 to-musify-light/10 p-6 rounded-lg mb-6">
          <h1 className="text-3xl font-bold mb-2">Liked Songs</h1>
          <p className="text-gray-400">{likedSongs.length} songs</p>

          {likedSongs.length > 0 && (
            <div className="mt-4 flex gap-2">
              <Button 
                onClick={handlePlayAll}
                className="bg-musify-purple hover:bg-musify-purple-dark"
              >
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
          <>
            <YTPlayer />

            <div className="mt-6 flex flex-col gap-2">
              {likedSongs.map(song => (
                <SongCard key={song.id} song={song} variant="list" />
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-16">
            <p className="text-gray-400 mb-2">No liked songs yet</p>
            <p className="text-sm text-gray-500">
              Start adding songs to your favorites by clicking the heart icon on any song
            </p>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default LikedSongs;
