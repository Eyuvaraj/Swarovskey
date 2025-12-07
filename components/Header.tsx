import React from 'react';
import { useSound } from '../contexts/SoundContext';

export const Header: React.FC = () => {
  const { playSound, toggleMute, isMuted } = useSound();

  const handleNavClick = () => {
    playSound('nav');
  };

  return (
    <header className="w-full bg-black text-white py-4 px-6 md:px-8 flex items-center justify-between sticky top-0 z-50 border-b border-gray-800 shadow-md">
      <div className="flex items-center gap-3">
        {/* Logo Icon */}
        <div className="w-4 h-4 border border-white rotate-45 flex items-center justify-center">
          <div className="w-2 h-2 bg-white"></div>
        </div>
        <h1 className="text-xl md:text-2xl font-bold tracking-[0.25em] uppercase select-none">
          swarovskey
        </h1>
      </div>
      
      <nav className="hidden md:flex gap-8 text-xs md:text-sm font-medium tracking-widest text-gray-400">
        <span onClick={handleNavClick} className="hover:text-white cursor-pointer transition-colors duration-200">HOME</span>
        <span onClick={handleNavClick} className="hover:text-white cursor-pointer transition-colors duration-200">LEARN</span>
        <span onClick={handleNavClick} className="hover:text-white cursor-pointer transition-colors duration-200">LESSONS</span>
        <span onClick={handleNavClick} className="hover:text-white cursor-pointer transition-colors duration-200">PRACTICE</span>
        <span onClick={handleNavClick} className="hover:text-white cursor-pointer transition-colors duration-200">PLAY</span>
      </nav>

      <div className="flex items-center gap-4">
        <button 
          onClick={toggleMute}
          className={`text-gray-400 hover:text-white transition-colors ${isMuted ? 'opacity-50' : 'opacity-100'}`}
          aria-label={isMuted ? "Unmute" : "Mute"}
          title={isMuted ? "Unmute" : "Mute"}
        >
          {isMuted ? (
             <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>
          ) : (
             <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>
          )}
        </button>

        <button 
          className="text-gray-400 hover:text-white transition-colors" 
          aria-label="Settings"
          onClick={() => playSound('click')}
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.74v-.47a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.39a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path>
                <circle cx="12" cy="12" r="3"></circle>
            </svg>
        </button>
      </div>
    </header>
  );
};