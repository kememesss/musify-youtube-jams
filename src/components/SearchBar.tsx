
import React, { useState, useEffect } from "react";
import { useMusic } from "../contexts/MusicContext";
import { useNavigate } from "react-router-dom";

const SearchBar: React.FC = () => {
  const { setSearchQuery, searchQuery } = useMusic();
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const navigate = useNavigate();

  useEffect(() => {
    setLocalQuery(searchQuery);
  }, [searchQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(localQuery);
    navigate("/search");
  };

  return (
    <form onSubmit={handleSearch} className="w-full max-w-md">
      <div className="relative">
        <input
          type="text"
          value={localQuery}
          onChange={(e) => setLocalQuery(e.target.value)}
          placeholder="Search for artists or songs..."
          className="w-full pl-10 pr-4 py-2 rounded-full bg-musify-light text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-musify-purple"
        />
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>
    </form>
  );
};

export default SearchBar;
