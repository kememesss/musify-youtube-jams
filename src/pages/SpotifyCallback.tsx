import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";

/** Spotify redirects here after the consent screen (PKCE flow). */
const SpotifyCallback = () => {
  const { completeSpotifyLogin } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return; // the code is single-use
    handled.current = true;

    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const denied = params.get("error");
    if (denied || !code) {
      setError(denied === "access_denied" ? "You cancelled the Spotify login." : "Spotify didn't return a login code.");
      return;
    }
    completeSpotifyLogin(code, params.get("state"))
      .then(() => navigate("/library", { replace: true }))
      .catch((err: Error) => setError(err.message));
  }, [completeSpotifyLogin, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="max-w-sm text-center">
        {error ? (
          <>
            <h1 className="mb-2 text-xl font-bold">Couldn't link Spotify</h1>
            <p className="mb-4 text-sm text-gray-400">{error}</p>
            <Button onClick={() => navigate("/", { replace: true })} className="bg-musify-purple">
              Back to Musify
            </Button>
          </>
        ) : (
          <p className="text-gray-300">Linking your Spotify account…</p>
        )}
      </div>
    </div>
  );
};

export default SpotifyCallback;
