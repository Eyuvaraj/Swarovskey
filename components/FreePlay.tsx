import React from 'react';
import { Piano88 } from './Piano88';
import { useMidiInput } from '../hooks/useMidiInput';
import { ActivityWaveform } from './ActivityWaveform';

interface FreePlayProps {
  deviceId: string | null;
  inputs: MIDIInput[];
  validRange?: { start: number; end: number };
  onBack: () => void;
}

export const FreePlay: React.FC<FreePlayProps> = ({ deviceId, inputs, validRange, onBack }) => {
  const activeNotes = useMidiInput(deviceId, inputs);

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
        <div className="text-xs text-gray-400 font-mono">
            {deviceId ? 'MIDI ACTIVE' : 'NO DEVICE'}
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
            Play your MIDI keyboard. Keys will highlight in cyan. Darker colors indicate higher velocity.
         </p>
      </div>
    </div>
  );
};
