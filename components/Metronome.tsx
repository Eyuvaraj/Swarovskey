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
    currentBeat 
  } = useMetronome();

  const handleBpmChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBpm(Number(e.target.value));
  };

  const presets: TimeSignature[] = [
    { count: 4, value: 4 },
    { count: 3, value: 4 },
    { count: 2, value: 4 },
    { count: 6, value: 8 },
    { count: 5, value: 4 },
  ];

  return (
    <div className="w-full bg-black text-white p-6 rounded-sm shadow-lg flex flex-col md:flex-row items-center gap-8 border border-gray-800">
      
      {/* 1. Visualizer */}
      <div className="flex-1 flex flex-col items-center justify-center gap-2">
        <div className="flex gap-3">
          {Array.from({ length: signature.count }).map((_, i) => (
            <div 
              key={i}
              className={`
                w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-75
                ${currentBeat === i 
                    ? 'bg-white text-black scale-110 shadow-[0_0_15px_rgba(255,255,255,0.5)]' 
                    : 'bg-gray-800 text-gray-500 scale-100'}
              `}
            >
              {i + 1}
            </div>
          ))}
        </div>
        <div className="text-xs uppercase tracking-widest text-gray-500 mt-2">
            {signature.count}/{signature.value} Meter
        </div>
      </div>

      {/* 2. Controls */}
      <div className="flex-1 w-full flex flex-col gap-6">
        
        {/* Play/Stop & BPM Display */}
        <div className="flex items-center justify-between">
            <button 
                onClick={toggle}
                className={`
                    w-12 h-12 rounded-full flex items-center justify-center border transition-all
                    ${isPlaying ? 'bg-white text-black border-white hover:bg-gray-200' : 'bg-transparent text-white border-white hover:bg-gray-900'}
                `}
                aria-label={isPlaying ? "Stop Metronome" : "Start Metronome"}
            >
                {isPlaying ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M5 3l14 9-14 9V3z"/></svg>
                )}
            </button>

            <div className="text-right">
                <div className="text-3xl font-black tabular-nums leading-none">{bpm}</div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-gray-400">BPM</div>
            </div>
        </div>

        {/* BPM Slider */}
        <div className="w-full">
            <input 
                type="range" 
                min="40" 
                max="240" 
                value={bpm} 
                onChange={handleBpmChange}
                className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-white"
            />
        </div>

        {/* Meter Selector */}
        <div className="flex gap-2 justify-center">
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
      </div>

    </div>
  );
};