import React, { useState, useEffect, useRef } from 'react';
import { Piano88 } from './Piano88';
import { useSound } from '../contexts/SoundContext';

interface MidiWizardProps {
  inputs: MIDIInput[];
  onComplete: (device: MIDIInput, range: { min: number; max: number }) => void;
  onCancel: () => void;
}

type WizardStep = 'SELECT' | 'CALIBRATE_LOW' | 'CALIBRATE_HIGH' | 'CONFIRM';

export const MidiWizard: React.FC<MidiWizardProps> = ({ inputs, onComplete, onCancel }) => {
  const [step, setStep] = useState<WizardStep>('SELECT');
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [detectedNote, setDetectedNote] = useState<number | null>(null);
  
  // Calibration Data
  const [lowNote, setLowNote] = useState<number | null>(null);
  const [highNote, setHighNote] = useState<number | null>(null);
  
  const selectedInputRef = useRef<MIDIInput | null>(null);
  const { playSound } = useSound();

  // Helper to handle incoming MIDI messages during calibration
  const handleMidiMessage = (event: MIDIMessageEvent) => {
    const [status, note, velocity] = event.data;
    const command = status & 0xf0;

    // Note On (144) with velocity > 0
    if (command === 144 && velocity > 0) {
      setDetectedNote(note);
    }
  };

  // Attach listener when device is selected
  useEffect(() => {
    if (selectedDeviceId) {
      const input = inputs.find(i => i.id === selectedDeviceId);
      if (input) {
        selectedInputRef.current = input;
        input.addEventListener('midimessage', handleMidiMessage);
      }
    }
    
    return () => {
      if (selectedInputRef.current) {
        selectedInputRef.current.removeEventListener('midimessage', handleMidiMessage);
      }
    };
  }, [selectedDeviceId, inputs]);

  // Handle Note Capture based on current step
  useEffect(() => {
    if (detectedNote === null) return;

    if (step === 'CALIBRATE_LOW') {
      setLowNote(detectedNote);
      playSound('click'); // Feedback
      // Auto-advance after short delay to let user see feedback
      setTimeout(() => {
          setDetectedNote(null);
          setStep('CALIBRATE_HIGH');
      }, 500);
    } else if (step === 'CALIBRATE_HIGH') {
      // Ensure high note is actually higher
      if (lowNote !== null && detectedNote < lowNote) {
        alert("Highest note cannot be lower than lowest note!");
        setDetectedNote(null);
        return;
      }
      setHighNote(detectedNote);
      playSound('click'); // Feedback
      setTimeout(() => {
          setDetectedNote(null);
          setStep('CONFIRM');
          // Play Hero sound only when we reach the CONFIRM step
          playSound('success');
      }, 500);
    }
  }, [detectedNote, step, lowNote, playSound]);

  const handleDeviceSelect = (id: string) => {
    setSelectedDeviceId(id);
    playSound('click');
    setStep('CALIBRATE_LOW');
  };

  const handleFinish = () => {
    if (selectedInputRef.current && lowNote !== null && highNote !== null) {
      playSound('click');
      onComplete(selectedInputRef.current, { min: lowNote, max: highNote });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white p-8 max-w-2xl w-full shadow-2xl border border-gray-200">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold uppercase tracking-widest">MIDI Setup</h2>
          <button onClick={onCancel} className="text-gray-400 hover:text-black">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        {/* Wizard Content */}
        <div className="min-h-[300px]">
          
          {/* STEP 1: SELECT DEVICE */}
          {step === 'SELECT' && (
            <div className="flex flex-col gap-4">
              <p className="text-gray-600 mb-4">Select your MIDI keyboard from the list below.</p>
              {inputs.length === 0 ? (
                <div className="p-4 bg-gray-50 text-gray-500 text-center border border-dashed border-gray-300">
                  No MIDI devices detected. Connect a device and try again.
                </div>
              ) : (
                <div className="grid gap-2">
                  {inputs.map(input => (
                    <button
                      key={input.id}
                      onClick={() => handleDeviceSelect(input.id)}
                      className="text-left p-4 border border-gray-200 hover:bg-black hover:text-white transition-all font-medium flex justify-between items-center group"
                    >
                      <span>{input.name}</span>
                      <span className="text-xs uppercase tracking-wider opacity-50 group-hover:opacity-100">{input.manufacturer}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* STEP 2: CALIBRATE LOW */}
          {step === 'CALIBRATE_LOW' && (
            <div className="flex flex-col items-center gap-6 text-center animate-in slide-in-from-right-4 duration-300">
              <div>
                <h3 className="text-xl font-bold mb-2">Identify Range</h3>
                <p className="text-gray-600">Please press the <strong className="text-black">LOWEST</strong> key on your keyboard.</p>
              </div>
              <div className="w-full">
                <Piano88 
                    activeKeys={detectedNote ? { [detectedNote]: 'active' } : {}} 
                    showNoteNames={true}
                />
              </div>
            </div>
          )}

          {/* STEP 3: CALIBRATE HIGH */}
          {step === 'CALIBRATE_HIGH' && (
            <div className="flex flex-col items-center gap-6 text-center animate-in slide-in-from-right-4 duration-300">
              <div>
                <h3 className="text-xl font-bold mb-2">Identify Range</h3>
                <p className="text-gray-600">Great. Now press the <strong className="text-black">HIGHEST</strong> key on your keyboard.</p>
              </div>
              <div className="w-full">
                 <Piano88 
                    activeKeys={detectedNote ? { [detectedNote]: 'active' } : (lowNote ? {[lowNote]: 'guide'} : {})} 
                    showNoteNames={true}
                />
              </div>
            </div>
          )}

          {/* STEP 4: CONFIRM */}
          {step === 'CONFIRM' && (
             <div className="flex flex-col items-center gap-6 text-center animate-in zoom-in-95 duration-300">
             <div>
               <h3 className="text-xl font-bold mb-2">Setup Complete</h3>
               <p className="text-gray-600">Your device has been configured.</p>
             </div>
             
             <div className="w-full p-4 bg-gray-50 border border-gray-200 text-left">
                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <span className="block text-gray-400 text-xs uppercase tracking-widest">Device</span>
                        <span className="font-bold">{selectedInputRef.current?.name}</span>
                    </div>
                    <div>
                        <span className="block text-gray-400 text-xs uppercase tracking-widest">Range</span>
                        <span className="font-bold">{lowNote} - {highNote} ({(highNote! - lowNote!) + 1} Keys)</span>
                    </div>
                </div>
             </div>

             <div className="w-full">
                <Piano88 
                   activeKeys={{ [lowNote!]: 'guide', [highNote!]: 'guide' }} 
                   validRange={{ start: lowNote!, end: highNote! }}
                   showNoteNames={true}
               />
             </div>

             <button 
                onClick={handleFinish}
                className="mt-4 px-8 py-3 bg-black text-white font-bold uppercase tracking-widest hover:bg-gray-800 transition-colors"
             >
                Start Playing
             </button>
           </div>
          )}

        </div>
      </div>
    </div>
  );
};