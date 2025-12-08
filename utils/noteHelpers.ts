
export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

/**
 * Converts a MIDI number to a note string (e.g., 60 -> "C4")
 */
export const midiToNoteName = (midi: number): string => {
  const note = NOTE_NAMES[midi % 12];
  const octave = Math.floor(midi / 12) - 1;
  return `${note}${octave}`;
};

/**
 * Converts a note string (e.g., "C4", "Bb3") to MIDI number.
 * Returns null if invalid.
 */
export const noteNameToMidi = (noteName: string): number | null => {
  const regex = /^([A-G])([#b]?)(-?[0-9])$/i;
  const match = noteName.match(regex);
  
  if (!match) return null;
  
  const step = match[1].toUpperCase();
  const accidental = match[2];
  const octave = parseInt(match[3], 10);
  
  let pitchClass = 0;
  switch (step) {
    case 'C': pitchClass = 0; break;
    case 'D': pitchClass = 2; break;
    case 'E': pitchClass = 4; break;
    case 'F': pitchClass = 5; break;
    case 'G': pitchClass = 7; break;
    case 'A': pitchClass = 9; break;
    case 'B': pitchClass = 11; break;
  }
  
  if (accidental === '#') pitchClass += 1;
  if (accidental === 'b') pitchClass -= 1;
  
  return (octave + 1) * 12 + pitchClass;
};
