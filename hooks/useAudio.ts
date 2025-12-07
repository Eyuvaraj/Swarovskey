import * as Tone from 'tone';
import { useRef, useEffect, useState } from 'react';

export const useAudio = () => {
  const [isReady, setIsReady] = useState(false);
  const synthRef = useRef<Tone.PolySynth | null>(null);

  useEffect(() => {
    // Initialize Synth
    const synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: {
        type: "triangle"
      },
      envelope: {
        attack: 0.005,
        decay: 0.1,
        sustain: 0.3,
        release: 1
      }
    }).toDestination();
    
    synthRef.current = synth;

    return () => {
      synth.dispose();
    };
  }, []);

  const startAudio = async () => {
    await Tone.start();
    setIsReady(true);
    console.log("Audio Context Started");
  };

  const playNote = (midi: number, velocity: number = 0.7) => {
    if (!synthRef.current) return;
    const freq = Tone.Frequency(midi, "midi").toFrequency();
    // Velocity is 0-127, Tone expects 0-1
    synthRef.current.triggerAttack(freq, Tone.now(), velocity / 127);
  };

  const stopNote = (midi: number) => {
    if (!synthRef.current) return;
    const freq = Tone.Frequency(midi, "midi").toFrequency();
    synthRef.current.triggerRelease(freq);
  };

  return { isReady, startAudio, playNote, stopNote };
};