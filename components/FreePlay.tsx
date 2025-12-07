import React, { useEffect } from 'react';
import { Piano88 } from './Piano88';
import { useMidiInput } from '../hooks/useMidiInput';
import { ActivityWaveform } from './ActivityWaveform';
import { useAudio } from '../hooks/useAudio';
import { Metronome } from './Metronome';

interface FreePlayProps {
  deviceId: string | null;
  inputs: MIDIInput[];
  validRange?: { start: number; end: number };
  onBack: () => void;
}

export const FreePlay: React.FC<FreePlayProps> = ({ deviceId, inputs, validRange, onBack }) => {
  const activeNotes = useMidiInput(deviceId, inputs);
  const { startAudio, playNote, stopNote, isReady } = useAudio();
  const soundingNotes = React.useRef<Set<number>>(new Set());

  useEffect(() => {
    if (!isReady) return;

    const currentNotes = new Set(Object.keys(activeNotes).map(Number));
    
    // Detect new notes
    currentNotes.forEach(note => {
      if (!soundingNotes.current.has(note)) {
        playNote(note, activeNotes[note]);
        soundingNotes.current.add(note);
      }
    });

    // Detect released notes
    soundingNotes.current.forEach(note => {
      if (!currentNotes.has(note)) {
        stopNote(note);
        soundingNotes.current.delete(note);
      }
    });

  }, [activeNotes, isReady, playNote, stopNote]);


  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-300 pb-12">
      {/* Header Bar */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-4">
        <div className="flex items-center gap-4">
           <button 
             onClick={onBack}
             className="p-2 hover:bg-black hover:text-white border border-transparent hover:border-black rounded-full transition-all"
             aria-label="Back"
           >
             <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
           </button>
           <h2 className="text-xl font-bold uppercase tracking-widest">Free Play</h2>
        </div>
        <div className="flex items-center gap-4">
            {!isReady && (
                <button 
                    onClick={startAudio}
                    className="px-4 py-1 bg-black text-white text-xs font-bold uppercase tracking-widest hover:bg-gray-800"
                >
                    Enable Sound
                </button>
            )}
            <div className="text-xs text-gray-400 font-mono">
                {deviceId ? 'MIDI ACTIVE' : 'NO DEVICE'}
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Piano & Visualizer Area */}
        <div className="lg:col-span-2 bg-white border border-gray-100 rounded-sm p-8 shadow-sm flex flex-col items-center">
            <ActivityWaveform activeNotes={activeNotes} />
            
            <div className="w-full mt-8">
                <Piano88 
                    playedNotes={activeNotes}
                    validRange={validRange}
                    showNoteNames={true}
                    showOctaveNumbers={true}
                />
            </div>
            
            <p className="mt-8 text-xs text-gray-400 text-center max-w-md">
                {isReady 
                    ? "Audio Engine Active. Play your keyboard." 
                    : "Click 'Enable Sound' to hear your playing."}
            </p>
        </div>

        {/* Tools Side Panel */}
        <div className="lg:col-span-1 flex flex-col gap-6">
            <Metronome />
            
            {/* Future tools can go here (e.g., Recorder, Scale Helper) */}
            <div className="p-6 border border-gray-200 bg-gray-50 rounded-sm">
                <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Instructions</h3>
                <ul className="text-xs text-gray-600 space-y-2 list-disc pl-4">
                    <li>Use the Metronome to practice timing.</li>
                    <li>Adjust tempo using the slider.</li>
                    <li>Select different time signatures for complex rhythms.</li>
                </ul>
            </div>
        </div>
      </div>
    </div>
  );
};