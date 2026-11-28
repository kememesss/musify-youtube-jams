
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import SearchBar from "./SearchBar";
import AuthModal from "./AuthModal";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Navbar: React.FC = () => {
  const { isAuthenticated, isVisitor, accounts, configured, linkYouTube, linkSpotify, unlink, logout } = useAuth();
  const badges = [
    accounts.youtube && "YouTube",
    accounts.spotify && (accounts.spotify.tier === "premium" ? "Spotify Premium" : "Spotify Free"),
  ].filter(Boolean) as string[];
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="bg-musify-darker border-b border-musify-light/20">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/" className="text-xl font-bold text-white flex items-center">
              <svg
                className="w-8 h-8 mr-2 text-musify-purple"
                fill="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 14.5c-2.49 0-4.5-2.01-4.5-4.5S9.51 7.5 12 7.5s4.5 2.01 4.5 4.5-2.01 4.5-4.5 4.5zm0-5.5c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z" />
              </svg>
              Musify
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              <Link
                to="/"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive("/")
                    ? "bg-musify-light/20 text-white"
                    : "text-gray-300 hover:bg-musify-light/10 hover:text-white"
                }`}
              >
                Home
              </Link>
              <Link
                to="/search"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive("/search")
                    ? "bg-musify-light/20 text-white"
                    : "text-gray-300 hover:bg-musify-light/10 hover:text-white"
                }`}
              >
                Search
              </Link>
              <Link
                to="/library"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive("/library")
                    ? "bg-musify-light/20 text-white"
                    : "text-gray-300 hover:bg-musify-light/10 hover:text-white"
                }`}
              >
                Library
              </Link>
            </nav>
          </div>

          <div className="hidden md:block">
            <SearchBar />
          </div>

          <div className="flex items-center gap-2">
            {isAuthenticated || isVisitor ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="h-9 gap-2 rounded-full bg-musify-light/30 px-3 text-xs text-white"
                  >
                    {badges.length ? badges.join(" + ") : "Guest"}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-72" align="end">
                  <DropdownMenuLabel className="font-normal">
                    <p className="text-sm font-medium">Linked accounts</p>
                    <p className="text-xs text-muted-foreground">
                      Ads come from YouTube and Spotify for free accounts. Musify doesn't add any.
                    </p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {accounts.youtube ? (
                    <DropdownMenuItem onClick={() => unlink("youtube")}>
                      <span className="flex-1 truncate">YouTube: {accounts.youtube.profile.displayName}</span>
                      <span className="text-xs text-muted-foreground">Unlink</span>
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem disabled={!configured.youtube} onClick={() => void linkYouTube()}>
                      Link YouTube
                    </DropdownMenuItem>
                  )}
                  {accounts.spotify ? (
                    <DropdownMenuItem onClick={() => unlink("spotify")}>
                      <span className="flex-1 truncate">
                        Spotify {accounts.spotify.tier === "premium" ? "Premium" : "Free"}:{" "}
                        {accounts.spotify.profile.displayName}
                      </span>
                      <span className="text-xs text-muted-foreground">Unlink</span>
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem disabled={!configured.spotify} onClick={() => void linkSpotify()}>
                      Link Spotify
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("/library")}>My Library</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/liked-songs")}>Liked Songs</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout}>
                    {isAuthenticated ? "Unlink all & sign out" : "Leave guest mode"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                onClick={() => setIsAuthModalOpen(true)}
                className="text-sm bg-musify-purple hover:bg-musify-purple-dark"
              >
                Get Started
              </Button>
            )}
          </div>
        </div>

        <div className="md:hidden mt-3">
          <SearchBar />
        </div>
      </div>

      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </header>
  );
};

export default Navbar;
