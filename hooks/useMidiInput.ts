import { useState, useEffect } from 'react';

export const useMidiInput = (deviceId: string | null, inputs: MIDIInput[]) => {
  const [activeNotes, setActiveNotes] = useState<Record<number, number>>({});

  useEffect(() => {
    if (!deviceId) return;

    const input = inputs.find(i => i.id === deviceId);
    if (!input) return;

    const handleMidiMessage = (event: MIDIMessageEvent) => {
      const [status, note, velocity] = event.data;
      const command = status & 0xf0;

      // Note On (144) with velocity > 0
      if (command === 144 && velocity > 0) {
        setActiveNotes(prev => ({ ...prev, [note]: velocity }));
      }
      // Note Off (128) or Note On with 0 velocity (Running Status / Alternative Off)
      else if (command === 128 || (command === 144 && velocity === 0)) {
        setActiveNotes(prev => {
          // Optimization: If note isn't active, don't trigger update
          if (prev[note] === undefined) return prev;
          
          const next = { ...prev };
          delete next[note];
          return next;
        });
      }
    };

    input.addEventListener('midimessage', handleMidiMessage);
    
    // Cleanup
    return () => {
      input.removeEventListener('midimessage', handleMidiMessage);
      setActiveNotes({});
    };
  }, [deviceId, inputs]);

  return activeNotes;
};
