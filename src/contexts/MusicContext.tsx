
import React, { createContext, useContext, useState, useCallback } from "react";
import { Artist, Song } from "../types/music";
import { mockArtists, mockSongs, recommendedSongs } from "../data/mockData";

interface MusicContextType {
  artists: Artist[];
  songs: Song[];
  searchResults: {
    artists: Artist[];
    songs: Song[];
  };
  recommendedSongs: Song[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  getArtistById: (id: string) => Artist | undefined;
  getArtistSongs: (artistId: string) => Song[];
  getSongsByQuery: (query: string) => Song[];
  getArtistsByQuery: (query: string) => Artist[];
}

const initialState = {
  artists: [],
  songs: [],
  searchResults: {
    artists: [],
    songs: []
  },
  recommendedSongs: [],
  searchQuery: "",
};

const MusicContext = createContext<MusicContextType | undefined>(undefined);

export const useMusic = () => {
  const context = useContext(MusicContext);
  if (!context) {
    throw new Error("useMusic must be used within a MusicProvider");
  }
  return context;
};

export const MusicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [artists] = useState<Artist[]>(mockArtists);
  const [songs] = useState<Song[]>(mockSongs);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState({
    artists: [] as Artist[],
    songs: [] as Song[]
  });
  const [recommended] = useState<Song[]>(recommendedSongs);

  const getArtistById = useCallback((id: string) => {
    return artists.find(artist => artist.id === id);
  }, [artists]);

  const getArtistSongs = useCallback((artistId: string) => {
    return songs.filter(song => song.artistId === artistId);
  }, [songs]);

  const getSongsByQuery = useCallback((query: string) => {
    if (!query) return [];
    const lowerQuery = query.toLowerCase();
    return songs.filter(song => 
      song.title.toLowerCase().includes(lowerQuery) || 
      song.artistName.toLowerCase().includes(lowerQuery)
    );
  }, [songs]);

  const getArtistsByQuery = useCallback((query: string) => {
    if (!query) return [];
    const lowerQuery = query.toLowerCase();
    return artists.filter(artist => 
      artist.name.toLowerCase().includes(lowerQuery)
    );
  }, [artists]);

  // Update search results when query changes
  React.useEffect(() => {
    if (searchQuery) {
      setSearchResults({
        artists: getArtistsByQuery(searchQuery),
        songs: getSongsByQuery(searchQuery)
      });
    } else {
      setSearchResults({ artists: [], songs: [] });
    }
  }, [searchQuery, getArtistsByQuery, getSongsByQuery]);

  return (
    <MusicContext.Provider
      value={{
        artists,
        songs,
        searchResults,
        recommendedSongs: recommended,
        searchQuery,
        setSearchQuery,
        getArtistById,
        getArtistSongs,
        getSongsByQuery,
        getArtistsByQuery
      }}
    >
      {children}
    </MusicContext.Provider>
  );
};
