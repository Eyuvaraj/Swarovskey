import React, { useEffect } from 'react';
import { Piano88 } from './Piano88';
import { useMidiInput } from '../hooks/useMidiInput';
import { ActivityWaveform } from './ActivityWaveform';
import { useAudio } from '../hooks/useAudio';

interface FreePlayProps {
  deviceId: string | null;
  inputs: MIDIInput[];
  validRange?: { start: number; end: number };
  onBack: () => void;
}

export const FreePlay: React.FC<FreePlayProps> = ({ deviceId, inputs, validRange, onBack }) => {
  const activeNotes = useMidiInput(deviceId, inputs);
  const { startAudio, playNote, stopNote, isReady } = useAudio();

  // Handle Audio Triggering
  // We compare current activeNotes to previous state to trigger NoteOn/NoteOff
  // However, useMidiInput returns a fresh object every update.
  // We can just iterate activeNotes to trigger attacks, but handling release is trickier
  // without tracking previous state.
  // For simplicity in this milestone, we will use a dedicated effect to sync Audio with Inputs.
  // But actually, Piano88 is visual. The Sound should be event driven.
  // Ideally useMidiInput should expose events or we intercept them.
  // Let's modify useMidiInput logic locally or just accept that "ActiveNotes" state 
  // isn't ideal for "Triggers".
  
  // Strategy: We will mount the audio engine. The user MUST click to start it.
  
  // We need a ref to track which notes are currently sounding to release them.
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
    <div className="flex flex-col gap-6 animate-in fade-in duration-300">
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

      {/* Visualizer Area */}
      <div className="bg-white border border-gray-100 rounded-sm p-8 shadow-sm flex flex-col items-center">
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
    </div>
  );
};