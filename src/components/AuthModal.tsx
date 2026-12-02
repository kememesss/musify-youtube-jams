import React, { useEffect } from "react";
import { Music, UserRound, Youtube } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useAuth } from "../contexts/AuthContext";
import { preloadGoogleSignIn } from "@/lib/auth/google";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const Option: React.FC<{
  icon: React.ReactNode;
  title: string;
  detail: string;
  onClick: () => void;
  disabled?: boolean;
  disabledReason?: string;
  linked?: boolean;
}> = ({ icon, title, detail, onClick, disabled, disabledReason, linked }) => (
  <button
    onClick={onClick}
    disabled={disabled || linked}
    className="flex w-full items-start gap-3 rounded-lg border border-musify-light/30 p-3 text-left transition-colors hover:bg-musify-light/20 disabled:cursor-not-allowed disabled:opacity-60"
  >
    <span className="mt-0.5 text-musify-purple">{icon}</span>
    <span className="min-w-0">
      <span className="block text-sm font-medium">
        {title}
        {linked && <span className="ml-2 text-xs text-green-400">Linked</span>}
      </span>
      <span className="block text-xs text-gray-400">{disabled ? disabledReason : detail}</span>
    </span>
  </button>
);

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { linkYouTube, linkSpotify, continueAsGuest, configured, accounts } = useAuth();

  useEffect(() => {
    if (isOpen) preloadGoogleSignIn();
  }, [isOpen]);

  const run = (fn: () => void | Promise<void>) => async () => {
    onClose();
    await fn();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[440px] bg-musify-darker text-white border-musify-light">
        <DialogHeader>
          <DialogTitle>Start listening</DialogTitle>
          <DialogDescription className="text-gray-400">
            Link YouTube, Spotify, or both. What you get depends on your plan with each service.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Option
            icon={<Youtube className="h-5 w-5" />}
            title="Continue with YouTube"
            detail="Your playlists and liked videos. YouTube shows its own ads unless you have YouTube Premium and are signed in to YouTube in this browser."
            onClick={run(linkYouTube)}
            disabled={!configured.youtube}
            disabledReason="Not set up: add VITE_GOOGLE_CLIENT_ID to .env.local."
            linked={Boolean(accounts.youtube)}
          />
          <Option
            icon={<Music className="h-5 w-5" />}
            title="Continue with Spotify"
            detail="Search plus your playlists and saved tracks. Premium plays full tracks with no ads. Free plays in Spotify's own player with Spotify's limits and ads."
            onClick={run(linkSpotify)}
            disabled={!configured.spotify}
            disabledReason="Not set up: add VITE_SPOTIFY_CLIENT_ID to .env.local."
            linked={Boolean(accounts.spotify)}
          />
        </div>

        <div className="mt-2 border-t border-musify-light/30 pt-4">
          <Button
            variant="outline"
            onClick={run(continueAsGuest)}
            className="w-full border-musify-light/30 hover:bg-musify-light/20"
          >
            <UserRound className="mr-2 h-4 w-4" /> Continue as guest
          </Button>
          <p className="mt-2 text-center text-xs text-gray-400">
            Guests hear full songs through YouTube's player (with YouTube's ads), or a Spotify preview when a song isn't on YouTube. Likes are saved in this browser.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AuthModal;
