
import React, { useState, useEffect, useRef } from 'react';
import { generateSightReadingXML, KEY_SIGNATURES } from '../utils/MusicXMLGenerator';
import { ScoreDisplay } from '../components/ScoreDisplay';
import { Piano88 } from '../components/Piano88';
import { useMidiInput } from '../hooks/useMidiInput';
import { useGrandStaffGame } from '../hooks/useGrandStaffGame';
import { OpenSheetMusicDisplay } from 'opensheetmusicdisplay';

interface GrandStaffIntroProps {
  deviceId: string | null;
  inputs: MIDIInput[];
  onBack: () => void;
}

export const GrandStaffIntro: React.FC<GrandStaffIntroProps> = ({ deviceId, inputs, onBack }) => {
  // Config State
  const [selectedKey, setSelectedKey] = useState('C Major');
  const [range, setRange] = useState({ min: 48, max: 72 }); // C3 to C5
  const [tempo, setTempo] = useState(60);
  const [bars, setBars] = useState(8);
  
  // Game State
  const [xml, setXml] = useState<string>('');
  const [osmdInstance, setOsmdInstance] = useState<OpenSheetMusicDisplay | null>(null);
  
  const activeNotes = useMidiInput(deviceId, inputs);
  
  const { 
    status, 
    startGame, 
    stopGame, 
    pauseGame,
    resumeGame,
    stats 
  } = useGrandStaffGame(osmdInstance, activeNotes, tempo, bars);

  // Initial XML Generation
  useEffect(() => {
    handleGenerate();
  }, []);

  const handleGenerate = () => {
    const newXml = generateSightReadingXML({
        keySignatureName: selectedKey,
        minNote: range.min,
        maxNote: range.max,
        bars: bars
    });
    setXml(newXml);
    // If playing, stop
    if (status === 'PLAYING') stopGame();
  };

  // Helper to capture OSMD instance from ScoreDisplay
  // We need to modify ScoreDisplay to expose the instance via ref or callback?
  // Current ScoreDisplay doesn't expose it. 
  // Workaround: We will update ScoreDisplay to forwardRef or accept a callback.
  // Ideally, for this milestone, we duplicate the OSMD init logic here or refactor ScoreDisplay.
  // Let's refactor ScoreDisplay in the next step or assume we pass a callback.
  // For now, I will modify ScoreDisplay to accept `onLoad`.
  
  const handleScoreLoad = (osmd: OpenSheetMusicDisplay) => {
      setOsmdInstance(osmd);
      osmd.cursor.CursorOptions.color = "#3b82f6"; // Blue cursor
      osmd.cursor.CursorOptions.alpha = 0.5;
  };

  return (
    <div className="flex flex-col h-full gap-6 animate-in fade-in duration-300">
      
      {/* HEADER & CONTROLS */}
      <div className="flex flex-col gap-4 border-b border-gray-100 pb-6">
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
                <button 
                    onClick={onBack}
                    className="p-2 hover:bg-black hover:text-white border border-transparent hover:border-black rounded-full transition-all"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
                </button>
                <h2 className="text-xl font-bold uppercase tracking-widest">Sight Reading Intro</h2>
            </div>
            
            {/* Play Controls */}
            <div className="flex items-center gap-2">
                {status === 'IDLE' || status === 'FINISHED' ? (
                    <button onClick={startGame} className="px-6 py-2 bg-black text-white font-bold uppercase tracking-widest hover:bg-gray-800">
                        Start Session
                    </button>
                ) : status === 'PLAYING' ? (
                    <button onClick={pauseGame} className="px-6 py-2 border border-black text-black font-bold uppercase tracking-widest hover:bg-gray-50">
                        Pause
                    </button>
                ) : (
                    <button onClick={resumeGame} className="px-6 py-2 bg-black text-white font-bold uppercase tracking-widest hover:bg-gray-800">
                        Resume
                    </button>
                )}
                 <button onClick={handleGenerate} className="px-4 py-2 text-xs border border-gray-200 text-gray-500 font-bold uppercase tracking-widest hover:bg-gray-50 hover:text-black ml-2">
                    Regenerate
                </button>
            </div>
        </div>

        {/* Config Panel */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 p-4 bg-gray-50 rounded-sm">
            {/* Key Sig */}
            <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase tracking-widest text-gray-400">Key Signature</label>
                <select 
                    value={selectedKey} 
                    onChange={(e) => setSelectedKey(e.target.value)}
                    className="bg-white border border-gray-200 p-2 text-sm font-medium focus:outline-none focus:border-black"
                    disabled={status === 'PLAYING'}
                >
                    {KEY_SIGNATURES.map(k => (
                        <option key={k.name} value={k.name}>{k.name}</option>
                    ))}
                </select>
            </div>
            
            {/* Tempo */}
            <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase tracking-widest text-gray-400">Tempo: {tempo} BPM</label>
                <input 
                    type="range" min="30" max="180" step="5"
                    value={tempo}
                    onChange={(e) => setTempo(Number(e.target.value))}
                    className="accent-black"
                    disabled={status === 'PLAYING'}
                />
            </div>

            {/* Range */}
            <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase tracking-widest text-gray-400">Range (C3-C5 Default)</label>
                <div className="flex gap-2">
                     <select 
                        value={range.min} 
                        onChange={(e) => setRange(p => ({...p, min: Number(e.target.value)}))}
                        className="w-full bg-white border border-gray-200 p-2 text-xs"
                     >
                         <option value={48}>C3 (Low)</option>
                         <option value={60}>C4 (Mid)</option>
                     </select>
                     <select 
                        value={range.max} 
                        onChange={(e) => setRange(p => ({...p, max: Number(e.target.value)}))}
                        className="w-full bg-white border border-gray-200 p-2 text-xs"
                     >
                         <option value={72}>C5 (High)</option>
                         <option value={84}>C6 (Very High)</option>
                     </select>
                </div>
            </div>

            {/* Duration */}
            <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase tracking-widest text-gray-400">Duration: {bars} Bars</label>
                <input 
                    type="range" min="4" max="32" step="4"
                    value={bars}
                    onChange={(e) => setBars(Number(e.target.value))}
                    className="accent-black"
                    disabled={status === 'PLAYING'}
                />
            </div>
        </div>
      </div>

      {/* GAME BOARD */}
      <div className="flex-grow flex flex-col gap-4 relative">
          
          {/* Sheet Music Area */}
          <div className="flex-grow bg-white border border-gray-200 shadow-sm p-4 overflow-hidden flex flex-col items-center justify-center min-h-[300px]">
             {xml && <ScoreDisplay musicXml={xml} onLoad={handleScoreLoad} />}
          </div>

          {/* Virtual Piano Overlay */}
          <div className="h-32 bg-gray-900 border-t-4 border-black p-2 shadow-2xl">
              <Piano88 
                  playedNotes={activeNotes} 
                  startNote={range.min - 12} 
                  endNote={range.max + 12}
                  validRange={range}
                  showNoteNames
              />
          </div>

          {/* Status Overlay */}
          {status === 'FINISHED' && (
              <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10 backdrop-blur-sm">
                  <div className="bg-white p-8 shadow-2xl border border-black text-center">
                      <h3 className="text-2xl font-bold uppercase mb-4">Session Complete</h3>
                      <button onClick={startGame} className="px-8 py-3 bg-black text-white font-bold uppercase tracking-widest hover:bg-gray-800">
                          Play Again
                      </button>
                  </div>
              </div>
          )}
      </div>
    </div>
  );
};
