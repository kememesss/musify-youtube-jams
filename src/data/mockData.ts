
import { Artist, Song } from "../types/music";

// Mock Artists Data
export const mockArtists: Artist[] = [
  {
    id: "artist1",
    name: "The Weekend",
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
    artistName: "The Weekend",
    albumArt: "https://i.scdn.co/image/ab67616d0000b273e6f407c7f3a0ec98845e4431",
    youtubeId: "4NRXx6U8ABQ", // The Weeknd - Blinding Lights
    source: "youtube",
    duration: "3:22"
  },
  {
    id: "song2",
    title: "Save Your Tears",
    artistId: "artist1",
    artistName: "The Weekend",
    albumArt: "https://i.scdn.co/image/ab67616d0000b273e6f407c7f3a0ec98845e4431",
    youtubeId: "XXYlFuWEuKI", // The Weeknd - Save Your Tears
    source: "youtube",
    duration: "3:35"
  },
  {
    id: "song3",
    title: "Don't Start Now",
    artistId: "artist2",
    artistName: "Dua Lipa",
    albumArt: "https://i.scdn.co/image/ab67616d0000b273bd26ede1ae69327010d49946",
    youtubeId: "oygrmJFKYZY", // Dua Lipa - Don't Start Now
    source: "youtube", 
    duration: "3:03"
  },
  {
    id: "song4",
    title: "Levitating",
    artistId: "artist2",
    artistName: "Dua Lipa",
    albumArt: "https://i.scdn.co/image/ab67616d0000b273bd26ede1ae69327010d49946",
    youtubeId: "TUVcZfQe-Kw", // Dua Lipa - Levitating
    source: "youtube",
    duration: "3:23"
  },
  {
    id: "song5",
    title: "Circles",
    artistId: "artist3",
    artistName: "Post Malone",
    albumArt: "https://i.scdn.co/image/ab67616d0000b2739478c87599550dd73bfa7e02",
    youtubeId: "wXhTHyIgQ_U", // Post Malone - Circles
    source: "youtube",
    duration: "3:35"
  },
  {
    id: "song6",
    title: "Sunflower",
    artistId: "artist3",
    artistName: "Post Malone",
    albumArt: "https://i.scdn.co/image/ab67616d0000b273e2e352d89826aef6dbd5ff8f",
    youtubeId: "ApXoWvfEYVU", // Post Malone, Swae Lee - Sunflower
    source: "youtube",
    duration: "2:38"
  },
  {
    id: "song7",
    title: "Anti-Hero",
    artistId: "artist4",
    artistName: "Taylor Swift",
    albumArt: "https://i.scdn.co/image/ab67616d0000b273bb54dde68cd23e2a268ae0f5",
    youtubeId: "b1kbLwvqugk", // Taylor Swift - Anti-Hero
    source: "youtube",
    duration: "3:20"
  },
  {
    id: "song8",
    title: "Cruel Summer",
    artistId: "artist4",
    artistName: "Taylor Swift",
    albumArt: "https://i.scdn.co/image/ab67616d0000b273e787cffec20aa2a396a61647",
    youtubeId: "ic8j13piAhQ", // Taylor Swift - Cruel Summer
    source: "youtube",
    duration: "2:58"
  },
  {
    id: "song9",
    title: "HUMBLE.",
    artistId: "artist5",
    artistName: "Kendrick Lamar",
    albumArt: "https://i.scdn.co/image/ab67616d0000b273f5ba9bcbe66ae71395f4ab57",
    youtubeId: "tvTRZJ-4EyI", // Kendrick Lamar - HUMBLE.
    source: "youtube",
    duration: "2:57"
  },
  {
    id: "song10",
    title: "LOYALTY. ft. Rihanna",
    artistId: "artist5",
    artistName: "Kendrick Lamar",
    albumArt: "https://i.scdn.co/image/ab67616d0000b273f5ba9bcbe66ae71395f4ab57",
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
    albumArt: "https://i.scdn.co/image/ab67616d0000b273b46f74097655d7f353caab14",
    youtubeId: "H5v3kku4y6Q", // Harry Styles - As It Was
    source: "youtube",
    duration: "2:47"
  },
  {
    id: "rec2",
    title: "Easy On Me",
    artistId: "recArtist2",
    artistName: "Adele",
    albumArt: "https://i.scdn.co/image/ab67616d0000b273a7e1965e6693e9ac44aba9e8",
    youtubeId: "U3ASj1L6_sY", // Adele - Easy On Me
    source: "youtube",
    duration: "3:44"
  },
  {
    id: "rec3",
    title: "Heat Waves",
    artistId: "recArtist3",
    artistName: "Glass Animals",
    albumArt: "https://i.scdn.co/image/ab67616d0000b273d42a27db3286b58553da5549",
    youtubeId: "mRD0-GxqHVo", // Glass Animals - Heat Waves
    source: "youtube",
    duration: "3:58"
  },
  {
    id: "rec4",
    title: "Bad Habits",
    artistId: "recArtist4",
    artistName: "Ed Sheeran",
    albumArt: "https://i.scdn.co/image/ab67616d0000b273a9473937e8f0a8e54fab45ce",
    youtubeId: "orJSJGHjBLI", // Ed Sheeran - Bad Habits
    source: "youtube",
    duration: "3:51"
  },
  {
    id: "rec5",
    title: "STAY",
    artistId: "recArtist5",
    artistName: "The Kid LAROI, Justin Bieber",
    albumArt: "https://i.scdn.co/image/ab67616d0000b273229d54d32609196521e05e5e",
    youtubeId: "kTJczUoc26U", // The Kid LAROI, Justin Bieber - STAY
    source: "youtube",
    duration: "2:21"
  },
  {
    id: "rec6",
    title: "Good 4 U",
    artistId: "recArtist6",
    artistName: "Olivia Rodrigo",
    albumArt: "https://i.scdn.co/image/ab67616d0000b273a91c10fe9472d9bd89802570",
    youtubeId: "gNi_6U5Pm_o", // Olivia Rodrigo - good 4 u
    source: "youtube",
    duration: "2:58"
  }
];
