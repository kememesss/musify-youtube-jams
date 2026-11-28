
import { Artist, Song } from "../types/music";

// Mock Artists Data
export const mockArtists: Artist[] = [
  {
    id: "artist1",
    name: "The Weeknd",
    image: "https://i.scdn.co/image/ab6761610000e5eb214f3cf1cbe7139c1e26ffbb",
    bio: "Abel Makkonen Tesfaye, known professionally as the Weeknd, is a Canadian singer, songwriter, and actor. Known for his sonic versatility and dark lyricism, his music explores escapism, romance, and melancholia, and is often inspired by personal experiences."
  },
  {
    id: "artist2",
    name: "Dua Lipa",
    image: "https://i.scdn.co/image/ab6761610000e5eb54cec7a32186d572be260226",
    bio: "Dua Lipa is an English and Albanian singer and songwriter. After working as a model, she signed with Warner Bros. Records in 2014 and released her eponymous debut album in 2017."
  },
  {
    id: "artist3",
    name: "Post Malone",
    image: "https://i.scdn.co/image/ab6761610000e5eba9b303560720a4a1eb56a22b",
    bio: "Austin Richard Post, known professionally as Post Malone, is an American rapper, singer, and songwriter. Known for his introspective songwriting and laconic vocal style, Post has gained acclaim for blending genres and subgenres of hip hop, pop, R&B, and trap."
  },
  {
    id: "artist4",
    name: "Taylor Swift",
    image: "https://i.scdn.co/image/ab6761610000e5eb6a224073987b930f99adc8fb",
    bio: "Taylor Alison Swift is an American singer-songwriter. Her versatile discography spans genres, and her songwriting—often inspired by her personal life—has received critical praise and wide media coverage."
  },
  {
    id: "artist5",
    name: "Kendrick Lamar",
    image: "https://i.scdn.co/image/ab6761610000e5eb5550be1ac2f8c38bf9778350",
    bio: "Kendrick Lamar Duckworth is an American rapper and songwriter. Known for his storytelling, consciousness, and social criticism in his lyrics, Lamar has achieved both critical and commercial success."
  }
];

// Mock Songs Data
export const mockSongs: Song[] = [
  {
    id: "song1",
    title: "Blinding Lights",
    artistId: "artist1",
    artistName: "The Weeknd",
    albumArt: "https://i.ytimg.com/vi/4NRXx6U8ABQ/hqdefault.jpg",
    youtubeId: "4NRXx6U8ABQ", // The Weeknd - Blinding Lights
    source: "youtube",
    duration: "3:22"
  },
  {
    id: "song2",
    title: "Save Your Tears",
    artistId: "artist1",
    artistName: "The Weeknd",
    albumArt: "https://i.ytimg.com/vi/XXYlFuWEuKI/hqdefault.jpg",
    youtubeId: "XXYlFuWEuKI", // The Weeknd - Save Your Tears
    source: "youtube",
    duration: "3:35"
  },
  {
    id: "song3",
    title: "Don't Start Now",
    artistId: "artist2",
    artistName: "Dua Lipa",
    albumArt: "https://i.ytimg.com/vi/oygrmJFKYZY/hqdefault.jpg",
    youtubeId: "oygrmJFKYZY", // Dua Lipa - Don't Start Now
    source: "youtube", 
    duration: "3:03"
  },
  {
    id: "song4",
    title: "Levitating",
    artistId: "artist2",
    artistName: "Dua Lipa",
    albumArt: "https://i.ytimg.com/vi/TUVcZfQe-Kw/hqdefault.jpg",
    youtubeId: "TUVcZfQe-Kw", // Dua Lipa - Levitating
    source: "youtube",
    duration: "3:23"
  },
  {
    id: "song5",
    title: "Circles",
    artistId: "artist3",
    artistName: "Post Malone",
    albumArt: "https://i.ytimg.com/vi/wXhTHyIgQ_U/hqdefault.jpg",
    youtubeId: "wXhTHyIgQ_U", // Post Malone - Circles
    source: "youtube",
    duration: "3:35"
  },
  {
    id: "song6",
    title: "Sunflower",
    artistId: "artist3",
    artistName: "Post Malone",
    albumArt: "https://i.ytimg.com/vi/ApXoWvfEYVU/hqdefault.jpg",
    youtubeId: "ApXoWvfEYVU", // Post Malone, Swae Lee - Sunflower
    source: "youtube",
    duration: "2:38"
  },
  {
    id: "song7",
    title: "Anti-Hero",
    artistId: "artist4",
    artistName: "Taylor Swift",
    albumArt: "https://i.ytimg.com/vi/b1kbLwvqugk/hqdefault.jpg",
    youtubeId: "b1kbLwvqugk", // Taylor Swift - Anti-Hero
    source: "youtube",
    duration: "3:20"
  },
  {
    id: "song8",
    title: "Cruel Summer",
    artistId: "artist4",
    artistName: "Taylor Swift",
    albumArt: "https://i.ytimg.com/vi/ic8j13piAhQ/hqdefault.jpg",
    youtubeId: "ic8j13piAhQ", // Taylor Swift - Cruel Summer
    source: "youtube",
    duration: "2:58"
  },
  {
    id: "song9",
    title: "HUMBLE.",
    artistId: "artist5",
    artistName: "Kendrick Lamar",
    albumArt: "https://i.ytimg.com/vi/tvTRZJ-4EyI/hqdefault.jpg",
    youtubeId: "tvTRZJ-4EyI", // Kendrick Lamar - HUMBLE.
    source: "youtube",
    duration: "2:57"
  },
  {
    id: "song10",
    title: "LOYALTY. ft. Rihanna",
    artistId: "artist5",
    artistName: "Kendrick Lamar",
    albumArt: "https://i.ytimg.com/vi/Dlh-dzB2U4Y/hqdefault.jpg",
    youtubeId: "Dlh-dzB2U4Y", // Kendrick Lamar - LOYALTY. ft. Rihanna
    source: "youtube",
    duration: "3:47"
  }
];

// Mock Recommended Songs
export const recommendedSongs: Song[] = [
  {
    id: "rec1",
    title: "As It Was",
    artistId: "recArtist1",
    artistName: "Harry Styles",
    albumArt: "https://i.ytimg.com/vi/H5v3kku4y6Q/hqdefault.jpg",
    youtubeId: "H5v3kku4y6Q", // Harry Styles - As It Was
    source: "youtube",
    duration: "2:47"
  },
  {
    id: "rec2",
    title: "Easy On Me",
    artistId: "recArtist2",
    artistName: "Adele",
    albumArt: "https://i.ytimg.com/vi/U3ASj1L6_sY/hqdefault.jpg",
    youtubeId: "U3ASj1L6_sY", // Adele - Easy On Me
    source: "youtube",
    duration: "3:44"
  },
  {
    id: "rec3",
    title: "Heat Waves",
    artistId: "recArtist3",
    artistName: "Glass Animals",
    albumArt: "https://i.ytimg.com/vi/mRD0-GxqHVo/hqdefault.jpg",
    youtubeId: "mRD0-GxqHVo", // Glass Animals - Heat Waves
    source: "youtube",
    duration: "3:58"
  },
  {
    id: "rec4",
    title: "Bad Habits",
    artistId: "recArtist4",
    artistName: "Ed Sheeran",
    albumArt: "https://i.ytimg.com/vi/orJSJGHjBLI/hqdefault.jpg",
    youtubeId: "orJSJGHjBLI", // Ed Sheeran - Bad Habits
    source: "youtube",
    duration: "3:51"
  },
  {
    id: "rec5",
    title: "STAY",
    artistId: "recArtist5",
    artistName: "The Kid LAROI, Justin Bieber",
    albumArt: "https://i.ytimg.com/vi/kTJczUoc26U/hqdefault.jpg",
    youtubeId: "kTJczUoc26U", // The Kid LAROI, Justin Bieber - STAY
    source: "youtube",
    duration: "2:21"
  },
  {
    id: "rec6",
    title: "Good 4 U",
    artistId: "recArtist6",
    artistName: "Olivia Rodrigo",
    albumArt: "https://i.ytimg.com/vi/gNi_6U5Pm_o/hqdefault.jpg",
    youtubeId: "gNi_6U5Pm_o", // Olivia Rodrigo - good 4 u
    source: "youtube",
    duration: "2:58"
  }
];

// Curated Spotify tracks (IDs verified via open.spotify.com/oembed).
// Guests and Spotify Free play these in Spotify's embed; Premium plays full tracks.
const spotifyPick = (id: string, title: string, artistName: string, art: string, duration: string): Song => ({
  id: `sp:${id}`,
  title,
  artistId: `sp-artist:${artistName}`,
  artistName,
  albumArt: `https://image-cdn-ak.spotifycdn.com/image/${art}`,
  spotifyId: id,
  spotifyUri: `spotify:track:${id}`,
  source: "spotify",
  duration,
});

export const spotifyPicks: Song[] = [
  spotifyPick("0VjIjW4GlUZAMYd2vXMi3b", "Blinding Lights", "The Weeknd", "ab67616d00001e028863bc11d2aa12b54f5aeb36", "3:20"),
  spotifyPick("39LLxExYz6ewLAcYrzQQyP", "Levitating", "Dua Lipa", "ab67616d00001e02c88bae7846e62a8ba59ee0bd", "3:23"),
  spotifyPick("4Dvkj6JhhA12EX05fT7y2e", "As It Was", "Harry Styles", "ab67616d00001e0282ce362511fb3d9dda6578ee", "2:47"),
  spotifyPick("0V3wPSX9ygBnCm8psDIegu", "Anti-Hero", "Taylor Swift", "ab67616d00001e02bb54dde68cd23e2a268ae0f5", "3:20"),
  spotifyPick("02MWAaffLxlfxAUY7c5dvx", "Heat Waves", "Glass Animals", "ab67616d00001e029e495fb707973f3390850eea", "3:58"),
];
