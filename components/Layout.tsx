import React, { ReactNode } from 'react';
import { Header } from './Header';

interface LayoutProps {
  children: ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-white text-black flex flex-col font-sans selection:bg-black selection:text-white">
      <Header />
      <main className="flex-grow flex flex-col relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
      <footer className="w-full py-6 text-center text-xs text-gray-400 uppercase tracking-widest border-t border-gray-100 mt-auto">
        &copy; {new Date().getFullYear()} Swarovskey Music Technology
      </footer>
    </div>
  );
};