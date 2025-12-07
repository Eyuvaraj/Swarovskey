import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';

type SoundType = 'click' | 'success' | 'nav';

interface SoundContextType {
  playSound: (type: SoundType) => void;
  toggleMute: () => void;
  isMuted: boolean;
}

const SoundContext = createContext<SoundContextType | undefined>(undefined);

// Sound Assets Configuration
// In a real scenario, ensure these files exist in your public/sounds directory
const SOUND_MAP: Record<SoundType, string> = {
  click: '/sounds/click_soft.mp3',   // Primary UX: Short, subtle click
  nav: '/sounds/navigation.mp3',     // Secondary UX: Slightly distinct nav sound
  success: '/sounds/hero_success.mp3' // Hero: Setup complete fanfare
};

export const SoundProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    // Persist mute state
    const saved = localStorage.getItem('swarovskey_muted');
    return saved ? JSON.parse(saved) : false;
  });

  const [audioCache, setAudioCache] = useState<Record<string, HTMLAudioElement>>({});

  useEffect(() => {
    // Preload sounds
    const cache: Record<string, HTMLAudioElement> = {};
    Object.entries(SOUND_MAP).forEach(([key, src]) => {
      const audio = new Audio(src);
      audio.volume = 0.5; // Default volume (restrained)
      cache[key] = audio;
    });
    setAudioCache(cache);
  }, []);

  useEffect(() => {
    localStorage.setItem('swarovskey_muted', JSON.stringify(isMuted));
  }, [isMuted]);

  const toggleMute = useCallback(() => {
    setIsMuted(prev => !prev);
  }, []);

  const playSound = useCallback((type: SoundType) => {
    if (isMuted) return;

    const audio = audioCache[type];
    if (audio) {
      // Clone node to allow overlapping sounds (rapid clicks)
      // or reset current time to 0
      const clone = audio.cloneNode() as HTMLAudioElement;
      clone.volume = 0.4; // Keep UI sounds subtle
      
      // Hero sounds can be slightly louder
      if (type === 'success') clone.volume = 0.6;
      
      clone.play().catch(e => {
        // Ignore autoplay policy errors or missing file errors
        console.debug('Audio play prevented', e);
      });
    }
  }, [isMuted, audioCache]);

  return (
    <SoundContext.Provider value={{ playSound, toggleMute, isMuted }}>
      {children}
    </SoundContext.Provider>
  );
};

export const useSound = () => {
  const context = useContext(SoundContext);
  if (!context) {
    throw new Error('useSound must be used within a SoundProvider');
  }
  return context;
};