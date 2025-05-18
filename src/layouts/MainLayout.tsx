
import React from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PlayerControls from "../components/PlayerControls";

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-6">
        {children}
      </main>
      <div className="sticky bottom-0 left-0 right-0 z-50 p-2 bg-musify-dark/90 backdrop-blur-md">
        <PlayerControls />
      </div>
      <Footer />
    </div>
  );
};

export default MainLayout;
