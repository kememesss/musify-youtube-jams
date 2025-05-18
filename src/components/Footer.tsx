
import React from "react";

const Footer: React.FC = () => {
  return (
    <footer className="bg-musify-darker border-t border-musify-light/20 py-6 mt-auto">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex flex-col">
            <h3 className="text-lg font-semibold mb-3 flex items-center">
              <svg
                className="w-5 h-5 mr-2 text-musify-purple"
                fill="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 14.5c-2.49 0-4.5-2.01-4.5-4.5S9.51 7.5 12 7.5s4.5 2.01 4.5 4.5-2.01 4.5-4.5 4.5zm0-5.5c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z" />
              </svg>
              Musify
            </h3>
            <p className="text-sm text-gray-400">
              Stream music from YouTube with a clean and modern interface. Discover new artists and songs.
            </p>
          </div>

          <div className="flex flex-col">
            <h4 className="text-sm font-semibold uppercase text-gray-400 mb-3">Links</h4>
            <div className="flex flex-col space-y-2">
              <a href="/" className="text-sm hover:text-musify-purple transition-colors">Home</a>
              <a href="/search" className="text-sm hover:text-musify-purple transition-colors">Search</a>
              <a href="/library" className="text-sm hover:text-musify-purple transition-colors">Library</a>
            </div>
          </div>

          <div className="flex flex-col">
            <h4 className="text-sm font-semibold uppercase text-gray-400 mb-3">Legal</h4>
            <div className="flex flex-col space-y-2">
              <a href="#" className="text-sm hover:text-musify-purple transition-colors">Privacy Policy</a>
              <a href="#" className="text-sm hover:text-musify-purple transition-colors">Terms of Service</a>
              <a href="#" className="text-sm hover:text-musify-purple transition-colors">YouTube API Services</a>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-4 border-t border-musify-light/20 flex flex-col md:flex-row justify-between items-center">
          <p className="text-xs text-gray-400">
            &copy; {new Date().getFullYear()} Musify. All rights reserved.
          </p>
          <p className="text-xs text-gray-400 mt-2 md:mt-0">
            This application uses YouTube as a source for music streaming.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
