import React from "react";
import MainLayout from "../layouts/MainLayout";
import { useMusic } from "../contexts/MusicContext";
import { useAuth } from "../contexts/AuthContext";
import ArtistCard from "../components/ArtistCard";
import SongCard from "../components/SongCard";
import SongListSection from "../components/SongListSection";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSpotifySearch, useYouTubeSearch } from "@/hooks/useCatalog";

const Search = () => {
  const { searchQuery, searchResults, recommendedSongs, artists } = useMusic();
  const { accounts, configured, linkSpotify, linkYouTube } = useAuth();
  // Queries run on submit (SearchBar sets searchQuery), not per keystroke — saves YouTube quota.
  const youtube = useYouTubeSearch(searchQuery);
  const spotify = useSpotifySearch(searchQuery);

  const youtubeNotice = !configured.youtubeSearch ? (
    configured.youtube ? (
      <button className="underline" onClick={() => void linkYouTube()}>
        Link YouTube to search YouTube
      </button>
    ) : (
      "YouTube search isn't set up (add VITE_YOUTUBE_API_KEY)."
    )
  ) : undefined;

  const spotifyNotice = !accounts.spotify ? (
    configured.spotify ? (
      <button className="underline" onClick={() => void linkSpotify()}>
        Link Spotify to search Spotify
      </button>
    ) : (
      "Spotify isn't set up (add VITE_SPOTIFY_CLIENT_ID)."
    )
  ) : undefined;

  if (!searchQuery) {
    return (
      <MainLayout>
        <h1 className="mb-6 text-2xl font-bold">Search for music</h1>
        <section className="mb-8">
          <h2 className="mb-4 text-xl font-medium">Featured Artists</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {artists.slice(0, 6).map((artist) => (
              <ArtistCard key={artist.id} artist={artist} size="medium" />
            ))}
          </div>
        </section>
        <section className="mb-8">
          <h2 className="mb-4 text-xl font-medium">Featured Songs</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {recommendedSongs.map((song) => (
              <SongCard key={song.id} song={song} list={recommendedSongs} />
            ))}
          </div>
        </section>
      </MainLayout>
    );
  }

  const musify = (
    <>
      {searchResults.artists.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-4 text-xl font-medium">Artists</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {searchResults.artists.map((artist) => (
              <ArtistCard key={artist.id} artist={artist} size="medium" />
            ))}
          </div>
        </section>
      )}
      <SongListSection title="Musify picks" songs={searchResults.songs} emptyText="No curated matches." />
    </>
  );
  const yt = (
    <SongListSection
      title="YouTube"
      songs={youtube.data}
      isLoading={youtube.isLoading}
      error={youtube.error}
      notice={youtubeNotice}
      emptyText="No YouTube results."
    />
  );
  const sp = (
    <SongListSection
      title="Spotify"
      songs={spotify.data}
      isLoading={spotify.isLoading}
      error={spotify.error}
      notice={spotifyNotice}
      emptyText="No Spotify results."
    />
  );

  return (
    <MainLayout>
      <h1 className="mb-6 text-2xl font-bold">Results for "{searchQuery}"</h1>
      <Tabs defaultValue="all">
        <TabsList className="mb-6">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="youtube">YouTube</TabsTrigger>
          <TabsTrigger value="spotify">Spotify</TabsTrigger>
          <TabsTrigger value="musify">Musify picks</TabsTrigger>
        </TabsList>
        <TabsContent value="all">
          {yt}
          {sp}
          {musify}
        </TabsContent>
        <TabsContent value="youtube">{yt}</TabsContent>
        <TabsContent value="spotify">{sp}</TabsContent>
        <TabsContent value="musify">{musify}</TabsContent>
      </Tabs>
    </MainLayout>
  );
};

export default Search;
