
import React, { useState, useEffect } from "react";
import MainLayout from "../layouts/MainLayout";
import SongCard from "../components/SongCard";
import { usePlayer } from "../contexts/PlayerContext";
import { useAuth } from "../contexts/AuthContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import YTPlayer from "../components/YTPlayer";

const Library = () => {
  const { likedSongs } = usePlayer();
  const { isAuthenticated, isVisitor } = useAuth();
  const [showAuthPrompt, setShowAuthPrompt] = useState(!isAuthenticated && !isVisitor);

  useEffect(() => {
    setShowAuthPrompt(!isAuthenticated && !isVisitor);
  }, [isAuthenticated, isVisitor]);

  return (
    <MainLayout>
      <h1 className="text-2xl font-bold mb-6">Your Library</h1>

      {showAuthPrompt ? (
        <div className="bg-musify-darker border border-musify-light/20 rounded-lg p-6 text-center">
          <h2 className="text-xl font-medium mb-2">Sign in to view your library</h2>
          <p className="text-gray-400 mb-4">
            Create an account or log in to save your favorite songs and access your library.
          </p>
          <div className="flex justify-center gap-4">
            <a
              href="/"
              className="bg-musify-purple hover:bg-musify-purple-dark text-white py-2 px-6 rounded-full transition"
            >
              Sign in
            </a>
          </div>
        </div>
      ) : (
        <Tabs defaultValue="liked">
          <TabsList className="mb-6">
            <TabsTrigger value="liked">Liked Songs</TabsTrigger>
            <TabsTrigger value="recent">Recently Played</TabsTrigger>
          </TabsList>

          <TabsContent value="liked">
            {likedSongs.length > 0 ? (
              <div className="grid grid-cols-1 gap-4">
                <div className="bg-gradient-to-r from-musify-purple/30 to-musify-light/10 p-6 rounded-lg mb-6">
                  <h2 className="text-xl font-bold mb-1">Liked Songs</h2>
                  <p className="text-gray-400">{likedSongs.length} songs</p>
                </div>

                <YTPlayer />

                <div className="mt-6 flex flex-col gap-2">
                  {likedSongs.map(song => (
                    <SongCard key={song.id} song={song} variant="list" />
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-10">
                <p className="text-gray-400 mb-2">No liked songs yet</p>
                <p className="text-sm text-gray-500">
                  Start adding songs to your favorites by clicking the heart icon
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="recent">
            <div className="text-center py-10">
              <p className="text-gray-400">Your recently played songs will appear here</p>
            </div>
          </TabsContent>
        </Tabs>
      )}
    </MainLayout>
  );
};

export default Library;
