import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="w-full bg-black text-white py-6 px-8 flex items-center justify-between sticky top-0 z-50 border-b border-gray-800 shadow-sm">
      <div className="flex items-center gap-2">
        {/* Simple stylized icon or just text */}
        <div className="w-3 h-3 bg-white rounded-full"></div>
        <h1 className="text-2xl font-bold tracking-[0.2em] uppercase">
          swarovskey
        </h1>
      </div>
      <nav className="hidden md:flex gap-6 text-sm font-light text-gray-300">
        <span className="hover:text-white cursor-pointer transition-colors">Tutor</span>
        <span className="hover:text-white cursor-pointer transition-colors">Settings</span>
        <span className="hover:text-white cursor-pointer transition-colors">About</span>
      </nav>
    </header>
  );
};