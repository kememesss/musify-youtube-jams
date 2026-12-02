# Musify

Play music from **YouTube** and **Spotify** in one app. Link either account, or listen as a guest.
Built with React 18, TypeScript, Vite, Tailwind and shadcn/ui. Everything runs in the browser (no backend).

## What each user gets

Ad-free listening is decided by each platform's own plan. Musify adds no ads of its own.

| Mode | Library | Playback | Ads |
|---|---|---|---|
| Guest | Curated picks, YouTube search (needs API key) | YouTube embed. Spotify picks are looked up on YouTube and played in full there (needs API key; one cached search per song); otherwise Spotify 30-second previews | YouTube's own |
| YouTube linked | + your playlists and liked videos | YouTube embed | YouTube decides (none for Premium users signed in to YouTube in the browser) |
| Spotify Free | + Spotify search, playlists, saved tracks | Spotify's embed player | Spotify's own limits and ads |
| Spotify Premium | same as Free | Full tracks via the Web Playback SDK | none |

The YouTube API can't report YouTube Premium, so a linked YouTube account shows as "Linked".
YouTube's policy requires the player to stay visible (at least 200×200), so the player dock is always on screen while a song is loaded.

## Setup

1. **Google Cloud** (YouTube):
   - Enable **YouTube Data API v3**.
   - Create an **API key** restricted to HTTP referrers and the YouTube Data API.
   - Create an **OAuth client ID** (Web) with authorized JavaScript origins `http://127.0.0.1:8080` and your production URL.
   - While the OAuth consent screen is in *Testing*, add your Google account as a test user.
2. **Spotify Developer Dashboard**:
   - Create an app and enable *Web API* and *Web Playback SDK*.
   - Add the redirect URI `http://127.0.0.1:8080/callback/spotify` (Spotify rejects `localhost`).
   - In Development Mode, add each listener under *User Management*.
3. Copy `.env.example` to `.env.local` and fill in the three values.
4. Run `npm i` and `npm run dev`, then open **http://127.0.0.1:8080** (not `localhost`, so the Spotify redirect matches).

## Limits to know

- **YouTube quota**: 10,000 units a day by default, and each search costs 100. Results are cached for 30 minutes and searches only run when you press Enter.
- **YouTube sessions** last about 1 hour. Musify tries a silent refresh; if the browser blocks it, link YouTube again. Long-lived sessions need a backend.
- **Spotify Development Mode** allows only a short allow-list of users until Spotify approves an extended quota.
- **Likes** are saved in this browser (localStorage). They don't sync across devices.

## Code map

- `src/player/`: playback engine with one adapter per source (`youtube`, `spotifySdk`, `spotifyEmbed`, `soundcloud`, `mp3`)
- `src/components/NowPlayingDock.tsx`: the single, always-mounted player surface
- `src/contexts/AuthContext.tsx`: linked accounts, tiers and token refresh
- `src/lib/auth/`: Spotify PKCE and Google Identity Services
- `src/lib/api/`: YouTube Data API and Spotify Web API clients
- `src/hooks/useCatalog.ts`: TanStack Query hooks for search and libraries

---

## Lovable project

## Project info

**URL**: https://lovable.dev/projects/4912fb0a-4f33-4743-a0d9-50f691f94f45

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/4912fb0a-4f33-4743-a0d9-50f691f94f45) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/4912fb0a-4f33-4743-a0d9-50f691f94f45) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)
