
import React, { useState, useEffect, useRef } from 'react';
import { generateSightReadingXML, KEY_SIGNATURES } from '../utils/MusicXMLGenerator';
import { ScoreDisplay } from '../components/ScoreDisplay';
import { Piano88 } from '../components/Piano88';
import { useMidiInput } from '../hooks/useMidiInput';
import { useGrandStaffGame } from '../hooks/useGrandStaffGame';
import { OpenSheetMusicDisplay } from 'opensheetmusicdisplay';
import { noteNameToMidi, midiToNoteName } from '../utils/noteHelpers';

interface GrandStaffIntroProps {
  deviceId: string | null;
  inputs: MIDIInput[];
  onBack: () => void;
}

export const GrandStaffIntro: React.FC<GrandStaffIntroProps> = ({ deviceId, inputs, onBack }) => {
  // Config State
  const [selectedKey, setSelectedKey] = useState('C Major');
  
  // Range State (Text Inputs)
  const [minNoteText, setMinNoteText] = useState('C3');
  const [maxNoteText, setMaxNoteText] = useState('C5');
  const [parsedRange, setParsedRange] = useState({ min: 48, max: 72 });
  const [rangeError, setRangeError] = useState<string | null>(null);

  const [bars, setBars] = useState(8);
  const [sessionId, setSessionId] = useState(0); // Used to force-remount ScoreDisplay
  
  // Game State
  const [xml, setXml] = useState<string>('');
  const [osmdInstance, setOsmdInstance] = useState<OpenSheetMusicDisplay | null>(null);
  const [waitingForOsmd, setWaitingForOsmd] = useState(false);
  
  const activeNotes = useMidiInput(deviceId, inputs);
  
  const { 
    status, 
    startGame, 
    stopGame,
    resetGame,
    stats 
  } = useGrandStaffGame(osmdInstance, activeNotes, bars);

  // Parse Range Inputs
  useEffect(() => {
    const min = noteNameToMidi(minNoteText);
    const max = noteNameToMidi(maxNoteText);

    if (min === null || max === null) {
        setRangeError("Invalid note format. Use C3, F#4, etc.");
        return;
    }
    if (min >= max) {
        setRangeError("Start note must be lower than End note.");
        return;
    }
    // Safety Limits
    if (min < 21 || max > 108) {
        setRangeError("Range outside standard piano (A0-C8).");
        return;
    }

    setRangeError(null);
    setParsedRange({ min, max });
  }, [minNoteText, maxNoteText]);


  const handleStartSession = () => {
    if (rangeError) return;
    
    // 0. Reset Game Immediately to Close Modals
    resetGame();
    
    // 1. Generate XML
    const newXml = generateSightReadingXML({
        keySignatureName: selectedKey,
        minNote: parsedRange.min,
        maxNote: parsedRange.max,
        bars: bars
    });
    
    // 2. Set State to trigger render
    setXml(newXml);
    setWaitingForOsmd(true);
    setSessionId(prev => prev + 1); // Force new ScoreDisplay
  };

  const handleScoreLoad = (osmd: OpenSheetMusicDisplay) => {
      setOsmdInstance(osmd);
      osmd.cursor.CursorOptions.color = "#3b82f6"; // Blue cursor
      osmd.cursor.CursorOptions.alpha = 0.5;

      // 3. Start Game once OSMD is ready
      if (waitingForOsmd) {
          // Small timeout to ensure OSMD render is stable
          setTimeout(() => {
              startGame();
              setWaitingForOsmd(false);
          }, 100);
      }
  };

  // Calculate Result Metrics
  const accuracy = stats.correct + stats.wrong > 0 
    ? Math.round((stats.correct / (stats.correct + stats.wrong)) * 100) 
    : 0;
  
  const durationSec = stats.endTime > 0 
    ? ((stats.endTime - stats.startTime) / 1000).toFixed(1)
    : 0;

  return (
    <div className="flex flex-col h-full gap-6 animate-in fade-in duration-300 pb-12">
      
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
                {status === 'PLAYING' ? (
                    <button onClick={stopGame} className="px-6 py-2 border border-red-500 text-red-500 font-bold uppercase tracking-widest hover:bg-red-50">
                        Stop Session
                    </button>
                ) : (
                    <button 
                        onClick={handleStartSession} 
                        disabled={!!rangeError || waitingForOsmd}
                        className="px-6 py-2 bg-black text-white font-bold uppercase tracking-widest hover:bg-gray-800 disabled:opacity-50"
                    >
                        {xml ? 'Restart Session' : 'Start Session'}
                    </button>
                )}
            </div>
        </div>

        {/* Config Panel */}
        <div className={`grid grid-cols-1 md:grid-cols-4 gap-6 p-4 bg-gray-50 rounded-sm ${status === 'PLAYING' ? 'opacity-50 pointer-events-none' : ''}`}>
            {/* Key Sig */}
            <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase tracking-widest text-gray-400">Key Signature</label>
                <select 
                    value={selectedKey} 
                    onChange={(e) => setSelectedKey(e.target.value)}
                    className="bg-white border border-gray-200 p-2 text-sm font-medium focus:outline-none focus:border-black"
                >
                    {KEY_SIGNATURES.map(k => (
                        <option key={k.name} value={k.name}>{k.name}</option>
                    ))}
                </select>
            </div>
            
            {/* Duration */}
            <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase tracking-widest text-gray-400">Length: {bars} Bars</label>
                <input 
                    type="range" min="4" max="32" step="4"
                    value={bars}
                    onChange={(e) => setBars(Number(e.target.value))}
                    className="accent-black"
                />
            </div>

            {/* Range Text Inputs */}
            <div className="flex flex-col gap-1 md:col-span-2">
                <label className="text-[10px] uppercase tracking-widest text-gray-400">Note Range (Start - End)</label>
                <div className="flex gap-2 items-center">
                    <input 
                        type="text" 
                        value={minNoteText}
                        onChange={(e) => setMinNoteText(e.target.value)}
                        className="w-20 bg-white border border-gray-200 p-2 text-sm font-bold text-center uppercase"
                        placeholder="C3"
                    />
                    <span className="text-gray-400">-</span>
                    <input 
                        type="text" 
                        value={maxNoteText}
                        onChange={(e) => setMaxNoteText(e.target.value)}
                        className="w-20 bg-white border border-gray-200 p-2 text-sm font-bold text-center uppercase"
                        placeholder="C5"
                    />
                    {rangeError && (
                        <span className="text-xs text-red-500 ml-2">{rangeError}</span>
                    )}
                </div>
            </div>
        </div>
      </div>

      {/* GAME BOARD */}
      <div className="flex-grow flex flex-col gap-6 relative">
          
          {/* Sheet Music Area */}
          <div className="flex-grow bg-white border border-gray-200 shadow-sm p-4 overflow-hidden flex flex-col items-center justify-center min-h-[300px]">
             {!xml ? (
                 <div className="text-center">
                    <div className="text-gray-300 mb-4">
                        <svg className="w-16 h-16 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" /></svg>
                    </div>
                    <p className="text-gray-500 font-medium">Configure settings above and click Start Session.</p>
                 </div>
             ) : (
                 <ScoreDisplay key={sessionId} musicXml={xml} onLoad={handleScoreLoad} />
             )}
          </div>

          {/* Virtual Piano Overlay (FreePlay Style) */}
          <div className="bg-white border border-gray-100 rounded-sm p-8 shadow-sm flex flex-col items-center w-full">
              <Piano88 
                  playedNotes={activeNotes} 
                  startNote={parsedRange.min - 5} 
                  endNote={parsedRange.max + 5}
                  validRange={{ start: parsedRange.min, end: parsedRange.max }}
                  showNoteNames
                  showOctaveNumbers
              />
          </div>

          {/* Results Overlay */}
          {status === 'FINISHED' && (
              <div className="absolute inset-0 bg-white/95 flex items-center justify-center z-20 backdrop-blur-sm animate-in fade-in">
                  <div className="bg-white p-12 shadow-2xl border border-black text-center max-w-lg w-full">
                      <h3 className="text-3xl font-bold uppercase mb-8 tracking-widest">Session Report</h3>
                      
                      <div className="grid grid-cols-2 gap-8 mb-8">
                          <div>
                              <div className="text-4xl font-black text-green-600 mb-1">{accuracy}%</div>
                              <div className="text-xs text-gray-400 uppercase tracking-widest">Accuracy</div>
                          </div>
                          <div>
                              <div className="text-4xl font-black text-black mb-1">{durationSec}s</div>
                              <div className="text-xs text-gray-400 uppercase tracking-widest">Time</div>
                          </div>
                          <div>
                              <div className="text-xl font-bold text-gray-800">{stats.correct}</div>
                              <div className="text-xs text-gray-400 uppercase tracking-widest">Correct Notes</div>
                          </div>
                           <div>
                              <div className="text-xl font-bold text-red-500">{stats.wrong}</div>
                              <div className="text-xs text-gray-400 uppercase tracking-widest">Misses</div>
                          </div>
                      </div>

                      <button onClick={handleStartSession} className="w-full px-8 py-4 bg-black text-white font-bold uppercase tracking-widest hover:bg-gray-800 transition-colors">
                          Start New Session
                      </button>
                  </div>
              </div>
          )}
      </div>
    </div>
  );
};
