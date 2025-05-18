
import React, { useEffect } from "react";
import MainLayout from "../layouts/MainLayout";
import { useMusic } from "../contexts/MusicContext";
import SongCard from "../components/SongCard";
import ArtistCard from "../components/ArtistCard";
import { Artist, Song } from "../types/music";
import YTPlayer from "../components/YTPlayer";

const Search = () => {
  const { searchQuery, searchResults, recommendedSongs, artists } = useMusic();
  
  return (
    <MainLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-6">
          {searchQuery ? `Results for "${searchQuery}"` : "Search for music"}
        </h1>
        
        {searchQuery ? (
          <>
            {/* Search Results */}
            {searchResults.artists.length > 0 && (
              <section className="mb-8">
                <h2 className="text-xl font-medium mb-4">Artists</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                  {searchResults.artists.map((artist: Artist) => (
                    <ArtistCard key={artist.id} artist={artist} size="medium" />
                  ))}
                </div>
              </section>
            )}
            
            {searchResults.songs.length > 0 && (
              <section className="mb-8">
                <h2 className="text-xl font-medium mb-4">Songs</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {searchResults.songs.map((song: Song) => (
                    <SongCard key={song.id} song={song} variant="list" />
                  ))}
                </div>
              </section>
            )}
            
            {searchResults.artists.length === 0 && searchResults.songs.length === 0 && (
              <div className="text-center py-10">
                <p className="text-gray-400 mb-4">No results found for "{searchQuery}"</p>
                <p className="text-sm text-gray-500">Try searching for another artist or song</p>
              </div>
            )}
          </>
        ) : (
          <>
            {/* If no search query, show suggestions */}
            <section className="mb-8">
              <h2 className="text-xl font-medium mb-4">Featured Artists</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {artists.slice(0, 6).map((artist) => (
                  <ArtistCard key={artist.id} artist={artist} size="medium" />
                ))}
              </div>
            </section>
            
            <section className="mb-8">
              <h2 className="text-xl font-medium mb-4">Featured Songs</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {recommendedSongs.map((song) => (
                  <SongCard key={song.id} song={song} />
                ))}
              </div>
            </section>
          </>
        )}
      </div>

      {/* YouTube player (visible when a song is searched for) */}
      {searchResults.songs.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xl font-medium mb-4">Preview</h2>
          <YTPlayer />
        </section>
      )}
    </MainLayout>
  );
};

export default Search;
