import { useState, useEffect, useRef } from 'react';

export interface MIDIConnectionState {
  isSupported: boolean;
  access: MIDIAccess | null;
  inputs: MIDIInput[];
  outputs: MIDIOutput[];
  error: string | null;
}

export const useMIDI = () => {
  const [connection, setConnection] = useState<MIDIConnectionState>({
    isSupported: false,
    access: null,
    inputs: [],
    outputs: [],
    error: null,
  });

  const accessRef = useRef<MIDIAccess | null>(null);

  useEffect(() => {
    // 1. Browser Support Check
    if (!navigator.requestMIDIAccess) {
      setConnection(prev => ({ ...prev, isSupported: false, error: 'Web MIDI API is not supported in this browser.' }));
      return;
    }

    const onStateChange = () => {
      if (!accessRef.current) return;
      
      // Convert Iterators to Arrays
      const inputs = Array.from(accessRef.current.inputs.values());
      const outputs = Array.from(accessRef.current.outputs.values());

      setConnection(prev => ({
        ...prev,
        inputs,
        outputs
      }));
    };

    // 2. Request Access
    navigator.requestMIDIAccess()
      .then((access) => {
        accessRef.current = access;
        
        // Initial List
        const inputs = Array.from(access.inputs.values());
        const outputs = Array.from(access.outputs.values());

        setConnection({
          isSupported: true,
          access,
          inputs,
          outputs,
          error: null
        });

        // 3. Listen for connection changes (hot-plugging)
        access.onstatechange = onStateChange;
      })
      .catch((err) => {
        setConnection(prev => ({ 
          ...prev, 
          isSupported: true, 
          error: `MIDI Access Denied: ${err.message}` 
        }));
      });

    return () => {
      if (accessRef.current) {
        accessRef.current.onstatechange = null;
      }
    };
  }, []);

  return connection;
};