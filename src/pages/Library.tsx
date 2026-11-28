import React, { useState } from "react";
import MainLayout from "../layouts/MainLayout";
import SongListSection from "../components/SongListSection";
import PlaylistBrowser from "../components/PlaylistBrowser";
import AuthModal from "../components/AuthModal";
import { usePlayer } from "../contexts/PlayerContext";
import { useAuth } from "../contexts/AuthContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useLikedOnPlatform } from "@/hooks/useCatalog";
import { Platform } from "@/types/accounts";

const LinkPrompt: React.FC<{ platform: Platform; onLink: () => void; configured: boolean }> = ({
  platform,
  onLink,
  configured,
}) => (
  <div className="rounded-lg border border-musify-light/20 bg-musify-darker p-6 text-center">
    <h2 className="mb-2 text-lg font-medium">
      Link {platform === "youtube" ? "YouTube" : "Spotify"} to see your library
    </h2>
    <p className="mb-4 text-sm text-gray-400">
      {platform === "youtube"
        ? "Your playlists and liked videos will appear here."
        : "Your playlists and saved tracks will appear here. With Premium, they play as full tracks."}
    </p>
    <Button disabled={!configured} onClick={onLink} className="bg-musify-purple hover:bg-musify-purple-dark">
      {configured ? `Link ${platform === "youtube" ? "YouTube" : "Spotify"}` : "Not configured"}
    </Button>
  </div>
);

const PlatformLibrary: React.FC<{ platform: Platform }> = ({ platform }) => {
  const liked = useLikedOnPlatform(platform);
  return (
    <>
      <SongListSection
        title={platform === "youtube" ? "Liked videos" : "Saved tracks"}
        songs={liked.data}
        isLoading={liked.isLoading}
        error={liked.error}
        limit={20}
      />
      <h2 className="mb-4 text-xl font-medium">Playlists</h2>
      <PlaylistBrowser platform={platform} />
    </>
  );
};

const Library = () => {
  const { likedSongs } = usePlayer();
  const { accounts, configured, linkYouTube, linkSpotify, isAuthenticated, isVisitor } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);

  return (
    <MainLayout>
      <h1 className="mb-6 text-2xl font-bold">Your Library</h1>

      {!isAuthenticated && !isVisitor && (
        <div className="mb-6 rounded-lg border border-musify-light/20 bg-musify-darker p-4 text-sm">
          <span className="text-gray-300">Link YouTube or Spotify, or continue as a guest. </span>
          <button className="text-musify-purple underline" onClick={() => setAuthOpen(true)}>
            Get started
          </button>
        </div>
      )}

      <Tabs defaultValue={accounts.spotify ? "spotify" : accounts.youtube ? "youtube" : "liked"}>
        <TabsList className="mb-6">
          <TabsTrigger value="liked">Liked in Musify</TabsTrigger>
          <TabsTrigger value="youtube">YouTube</TabsTrigger>
          <TabsTrigger value="spotify">Spotify</TabsTrigger>
        </TabsList>

        <TabsContent value="liked">
          <SongListSection
            title={`Liked Songs (${likedSongs.length})`}
            songs={likedSongs}
            emptyText="No liked songs yet. Tap the heart on any song. Likes are saved in this browser."
          />
        </TabsContent>

        <TabsContent value="youtube">
          {accounts.youtube ? (
            <PlatformLibrary platform="youtube" />
          ) : (
            <LinkPrompt platform="youtube" configured={configured.youtube} onLink={() => void linkYouTube()} />
          )}
        </TabsContent>

        <TabsContent value="spotify">
          {accounts.spotify ? (
            <PlatformLibrary platform="spotify" />
          ) : (
            <LinkPrompt platform="spotify" configured={configured.spotify} onLink={() => void linkSpotify()} />
          )}
        </TabsContent>
      </Tabs>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </MainLayout>
  );
};

export default Library;
