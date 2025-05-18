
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
  const { isAuthenticated, isVisitor, user, logout } = useAuth();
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
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative h-9 w-9 rounded-full bg-musify-light/30 text-white"
                  >
                    <span className="sr-only">User menu</span>
                    {user?.username?.charAt(0).toUpperCase() || "U"}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {user?.username}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user?.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("/library")}>
                    My Library
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/liked-songs")}>
                    Liked Songs
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout}>Log out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : isVisitor ? (
              <Button
                variant="outline"
                onClick={() => setIsAuthModalOpen(true)}
                className="text-sm border-musify-purple/50 hover:bg-musify-purple/10 hover:text-musify-purple"
              >
                Sign in
              </Button>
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
