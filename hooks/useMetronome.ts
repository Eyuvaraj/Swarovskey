import { useState, useEffect, useRef, useCallback } from 'react';
import * as Tone from 'tone';

export interface TimeSignature {
  count: number; // Numerator (e.g., 4)
  value: number; // Denominator (e.g., 4)
}

export const useMetronome = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [bpm, setBpm] = useState(120);
  const [signature, setSignature] = useState<TimeSignature>({ count: 4, value: 4 });
  const [currentBeat, setCurrentBeat] = useState<number>(-1); // 0-indexed
  const [volume, setVolume] = useState<number>(-10); // dB

  // Refs for Tone objects to persist across renders
  const synthRef = useRef<Tone.MembraneSynth | null>(null);
  const loopRef = useRef<Tone.Loop | null>(null);

  // Initialize Synth
  useEffect(() => {
    // A short, clicky synth
    const synth = new Tone.MembraneSynth({
      pitchDecay: 0.008,
      octaves: 2,
      oscillator: { type: 'sine' },
      envelope: {
        attack: 0.001,
        decay: 0.3,
        sustain: 0,
        release: 0.1,
      },
    }).toDestination();
    
    synth.volume.value = volume;
    
    synthRef.current = synth;

    return () => {
      synth.dispose();
    };
  }, []); // Run once on mount

  // Sync Volume
  useEffect(() => {
    if (synthRef.current) {
        synthRef.current.volume.rampTo(volume, 0.1);
    }
  }, [volume]);

  // Sync BPM
  useEffect(() => {
    Tone.Transport.bpm.value = bpm;
  }, [bpm]);

  // Setup Loop based on Time Signature
  useEffect(() => {
    if (!synthRef.current) return;

    // Stop existing loop if running to reset
    if (loopRef.current) {
      loopRef.current.dispose();
      loopRef.current = null;
    }

    let beatCounter = 0;

    // Interval depends on denominator. 
    // "4n" for x/4, "8n" for x/8
    const interval = `${signature.value}n`;

    const loop = new Tone.Loop((time) => {
      const beat = beatCounter % signature.count;
      
      // Audio Logic
      // Accent on 1 (High pitch)
      // Secondary accent for 6/8 on beat 4 (Medium pitch)
      // Weak beats (Low pitch)
      
      let pitch = 'C4';
      let vel = 0.5;

      if (beat === 0) {
        pitch = 'G4';
        vel = 1.0;
      } else if (signature.count === 6 && signature.value === 8 && beat === 3) {
        // Compound meter feel: 6/8 accents on 1 and 4
        pitch = 'E4';
        vel = 0.8;
      }

      synthRef.current?.triggerAttackRelease(pitch, '32n', time, vel);

      // Visual Logic - Sync to Draw
      Tone.Draw.schedule(() => {
        setCurrentBeat(beat);
      }, time);

      beatCounter++;
    }, interval);

    loopRef.current = loop;

    if (isPlaying) {
        loop.start(0);
        if (Tone.Transport.state !== 'started') {
            Tone.Transport.start();
        }
    }

    return () => {
      loop.dispose();
    };
  }, [signature, isPlaying]); // Re-create loop if signature changes

  const start = async () => {
    await Tone.start();
    if (loopRef.current) {
      loopRef.current.start(0);
    }
    Tone.Transport.start();
    setIsPlaying(true);
  };

  const stop = () => {
    if (loopRef.current) {
      loopRef.current.stop();
    }
    Tone.Transport.stop();
    setCurrentBeat(-1);
    setIsPlaying(false);
  };

  const toggle = () => {
    if (isPlaying) stop();
    else start();
  };

  return {
    isPlaying,
    toggle,
    bpm,
    setBpm,
    signature,
    setSignature,
    currentBeat,
    volume,
    setVolume
  };
};