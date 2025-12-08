
import { useState, useRef, useEffect, useCallback } from 'react';
import { OpenSheetMusicDisplay } from 'opensheetmusicdisplay';

export type GameStatus = 'IDLE' | 'PLAYING' | 'FINISHED';

interface GameStats {
  correct: number;
  wrong: number;
  startTime: number;
  endTime: number;
}

export const useGrandStaffGame = (
  osmd: OpenSheetMusicDisplay | null, 
  activeNotes: Record<number, number>,
  bars: number
) => {
  const [status, setStatus] = useState<GameStatus>('IDLE');
  const [stats, setStats] = useState<GameStats>({ correct: 0, wrong: 0, startTime: 0, endTime: 0 });
  
  // Refs
  const currentCursorNoteRef = useRef<number | null>(null);

  // Helper to get expected MIDI from Cursor
  const getExpectedMidi = (): number | null => {
    if (!osmd || !osmd.cursor) return null;
    
    // Safety check if cursor is valid
    try {
        // Cast to any[] to handle potential type definition mismatches (VoiceEntry vs Note)
        const notes: any[] = osmd.cursor.NotesUnderCursor();
        if (notes.length === 0) return null;
        
        // Assume single note for this exercise
        const note = notes[0].Notes?.[0];
        
        if (!note) return null;
        
        // Calculate MIDI from Pitch
        // Note: OSMD Pitch.halfTone is absolute halftone value (e.g. 60 for C4).
        // Previous implementation had +12 which caused input failure.
        return note.Pitch.halfTone; 
    } catch (e) {
        return null;
    }
  };

  // Color Helper
  const colorCurrentNote = (color: string) => {
    if (!osmd || !osmd.cursor) return;
    try {
        const notes: any[] = osmd.cursor.NotesUnderCursor();
        if (notes.length > 0) {
            const note = notes[0].Notes?.[0];
            if (note && note.sourceNote) {
                note.sourceNote.NoteheadColor = color;
            }
        }
    } catch(e) {}
  };

  // Skip Rests Logic
  const skipRests = useCallback(() => {
    if (!osmd || !osmd.cursor) return;
    
    let safety = 0;
    while (safety < 100) {
        if (osmd.cursor.Iterator.EndReached) {
            handleFinish();
            return;
        }

        const notes: any[] = osmd.cursor.NotesUnderCursor();
        
        let hasRealNote = false;
        if (notes.length > 0) {
             const note = notes[0].Notes?.[0];
             if (note && !note.isRest()) {
                 hasRealNote = true;
             }
        }

        if (hasRealNote) {
            // Found a real note
            currentCursorNoteRef.current = getExpectedMidi();
            break;
        }
        
        // It's a rest or empty, move next
        osmd.cursor.next();
        safety++;
    }
  }, [osmd]);


  // 1. Game Loop: React to Input
  useEffect(() => {
    if (status !== 'PLAYING' || !osmd) return;

    // Get expected note
    const expected = currentCursorNoteRef.current;
    
    // If no expected note (maybe loading or end), try to find one
    if (expected === null) {
        skipRests();
        return;
    }

    // Check Inputs
    const pressedKeys = Object.keys(activeNotes).map(Number);
    
    if (pressedKeys.length > 0) {
        // Is the expected note pressed?
        if (pressedKeys.includes(expected)) {
            // SUCCESS
            handleCorrectInput();
        } else {
            // WRONG
            // Optional: Check if the wrong note is actually a "keypress" event vs "hold"
            // For now, simple detection is fine, but we might debounce errors in future
            handleWrongInput();
        }
    }

  }, [activeNotes, status, osmd, skipRests]);


  const handleCorrectInput = () => {
     if (!osmd) return;

     // 1. Visual Feedback
     colorCurrentNote("#22c55e"); // Green
     
     // 2. Stats
     setStats(prev => ({ ...prev, correct: prev.correct + 1 }));

     // 3. Advance
     osmd.cursor.next();
     
     // 4. Prepare next
     skipRests();
  };

  const handleWrongInput = () => {
      // Debounce logic could go here to prevent one keypress counting as 50 errors
      // For now, we rely on the user releasing the key quickly or React cycle speed
  };

  const startGame = () => {
    if (!osmd) return;
    osmd.cursor.reset();
    osmd.cursor.show();
    setStats({ correct: 0, wrong: 0, startTime: Date.now(), endTime: 0 });
    setStatus('PLAYING');
    skipRests(); // Move to first real note
  };

  const stopGame = () => {
    setStatus('IDLE');
    if (osmd) {
        osmd.cursor.reset();
        osmd.cursor.hide();
    }
  };
  
  const resetGame = () => {
      setStatus('IDLE');
      setStats({ correct: 0, wrong: 0, startTime: 0, endTime: 0 });
  };

  const handleFinish = () => {
    setStatus('FINISHED');
    setStats(prev => ({ ...prev, endTime: Date.now() }));
    if (osmd) osmd.cursor.hide();
  };

  return {
    status,
    startGame,
    stopGame,
    resetGame,
    stats
  };
};
