import React from 'react';
import { useMetronome, TimeSignature } from '../hooks/useMetronome';

export const Metronome: React.FC = () => {
  const { 
    isPlaying, 
    toggle, 
    bpm, 
    setBpm, 
    signature, 
    setSignature, 
    currentBeat,
    volume,
    setVolume
  } = useMetronome();

  const handleBpmChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = Number(e.target.value);
    // Clamp values for safety
    if (val > 300) val = 300;
    if (val < 10) val = 10;
    setBpm(val);
  };

  const presets: TimeSignature[] = [
    { count: 4, value: 4 },
    { count: 3, value: 4 },
    { count: 2, value: 4 },
    { count: 6, value: 8 },
  ];

  return (
    <div className="w-full bg-black text-white rounded-sm shadow-lg flex flex-col border border-gray-800 overflow-hidden">
      
      {/* 1. Visualizer Section (Fixed height to prevent layout shift) */}
      <div className="w-full bg-gray-900/50 p-6 flex flex-col items-center justify-center min-h-[140px] border-b border-gray-800">
        <div className="flex gap-2 flex-wrap justify-center max-w-full">
          {Array.from({ length: signature.count }).map((_, i) => (
            <div 
              key={i}
              className={`
                w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-75
                ${currentBeat === i 
                    ? 'bg-white text-black scale-110 shadow-[0_0_15px_rgba(255,255,255,0.5)]' 
                    : 'bg-gray-800 text-gray-500 scale-100'}
              `}
            >
              {i + 1}
            </div>
          ))}
        </div>
        <div className="text-[10px] uppercase tracking-widest text-gray-500 mt-4">
            {signature.count}/{signature.value} Meter
        </div>
      </div>

      {/* 2. Controls Section */}
      <div className="w-full p-6 flex flex-col gap-6">
        
        {/* Play/Stop & BPM Input */}
        <div className="flex items-center justify-between gap-4">
            <button 
                onClick={toggle}
                className={`
                    w-14 h-14 flex-shrink-0 rounded-full flex items-center justify-center border transition-all
                    ${isPlaying ? 'bg-white text-black border-white hover:bg-gray-200' : 'bg-transparent text-white border-white hover:bg-gray-900'}
                `}
                aria-label={isPlaying ? "Stop Metronome" : "Start Metronome"}
            >
                {isPlaying ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="none"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M5 3l14 9-14 9V3z"/></svg>
                )}
            </button>

            <div className="flex flex-col items-end flex-grow">
                <div className="flex items-baseline gap-1">
                    <input 
                        type="number"
                        value={bpm}
                        onChange={handleBpmChange}
                        className="w-20 text-3xl font-black bg-transparent text-right border-b border-gray-700 focus:border-white focus:outline-none transition-colors tabular-nums leading-none"
                    />
                </div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-gray-400 mt-1">BPM</div>
            </div>
        </div>

        {/* BPM Slider */}
        <div className="w-full">
            <input 
                type="range" 
                min="40" 
                max="240" 
                value={bpm} 
                onChange={(e) => setBpm(Number(e.target.value))}
                className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-white"
            />
        </div>

        {/* Meter Selector */}
        <div className="flex flex-wrap gap-2 justify-center">
            {presets.map(p => (
                <button
                    key={`${p.count}/${p.value}`}
                    onClick={() => setSignature(p)}
                    className={`
                        px-3 py-1 text-xs font-mono border rounded-full transition-colors
                        ${signature.count === p.count && signature.value === p.value
                            ? 'bg-white text-black border-white'
                            : 'bg-transparent text-gray-400 border-gray-700 hover:border-gray-500'}
                    `}
                >
                    {p.count}/{p.value}
                </button>
            ))}
        </div>

        {/* Volume Control */}
        <div className="flex items-center gap-3 pt-4 border-t border-gray-800">
             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
             </svg>
             <input 
                type="range" 
                min="-60" 
                max="0" 
                value={volume} 
                onChange={(e) => setVolume(Number(e.target.value))}
                className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-gray-500 hover:accent-white"
            />
        </div>

      </div>
    </div>
  );
};