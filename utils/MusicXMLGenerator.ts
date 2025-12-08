
// Maps Key Signatures to number of fifths (positive = sharps, negative = flats)
export const KEY_SIGNATURES = [
  { name: 'C Major', fifths: 0, root: 0, mode: 'Major' },
  { name: 'G Major', fifths: 1, root: 7, mode: 'Major' },
  { name: 'D Major', fifths: 2, root: 2, mode: 'Major' },
  { name: 'A Major', fifths: 3, root: 9, mode: 'Major' },
  { name: 'E Major', fifths: 4, root: 4, mode: 'Major' },
  { name: 'B Major', fifths: 5, root: 11, mode: 'Major' }, // Added
  { name: 'F# Major', fifths: 6, root: 6, mode: 'Major' }, // Added
  { name: 'F Major', fifths: -1, root: 5, mode: 'Major' },
  { name: 'Bb Major', fifths: -2, root: 10, mode: 'Major' },
  { name: 'Eb Major', fifths: -3, root: 3, mode: 'Major' },
  { name: 'Ab Major', fifths: -4, root: 8, mode: 'Major' }, // Added
  { name: 'Db Major', fifths: -5, root: 1, mode: 'Major' }, // Added
];

const MAJOR_INTERVALS = [0, 2, 4, 5, 7, 9, 11];

// Standard Note Names for lookup
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

interface GeneratorConfig {
  keySignatureName: string;
  minNote: number;
  maxNote: number;
  bars: number;
}

export const generateSightReadingXML = (config: GeneratorConfig): string => {
  const keySig = KEY_SIGNATURES.find(k => k.name === config.keySignatureName) || KEY_SIGNATURES[0];
  
  // 1. Calculate available notes in range that fit the key
  const allowedNotes: number[] = [];
  
  // Safety clamp
  const safeMin = Math.max(21, config.minNote);
  const safeMax = Math.min(108, config.maxNote);

  for (let midi = safeMin; midi <= safeMax; midi++) {
    const pitchClass = midi % 12;
    // Normalize relative to root
    const relativePitch = (pitchClass - keySig.root + 12) % 12;
    
    // Strict Mode: Only allow diatonic notes of the scale (No accidentals outside key)
    if (MAJOR_INTERVALS.includes(relativePitch)) {
      allowedNotes.push(midi);
    }
  }

  // Fallback if range is too small/invalid
  if (allowedNotes.length === 0) {
      allowedNotes.push(60); // Middle C fallback
  }

  // 2. Generate Measures
  let measuresXML = '';
  
  // We generate notes for 4/4 time. 
  // IMPORTANT: For Grand Staff in one part, we construct it as:
  // Treble Notes -> Backup -> Bass Notes.
  // We must ensure rests exist where notes are absent.
  
  for (let m = 1; m <= config.bars; m++) {
    let mTreble = '';
    let mBass = '';
    
    for (let b = 0; b < 4; b++) {
       const midi = allowedNotes[Math.floor(Math.random() * allowedNotes.length)];
       
       // Split point C4 (60). >= 60 goes to Treble (Staff 1), < 60 goes to Bass (Staff 2)
       if (midi >= 60) {
         mTreble += createNoteXML(midi, keySig.fifths, 1);
         mBass += createRestXML(2);
       } else {
         mTreble += createRestXML(1);
         mBass += createNoteXML(midi, keySig.fifths, 2);
       }
    }

    measuresXML += `
      <measure number="${m}">
        ${m === 1 ? getAttributesXML(keySig.fifths) : ''}
        ${mTreble}
        <backup>
          <duration>4</duration>
        </backup>
        ${mBass}
      </measure>
    `;
  }

  return `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
    <!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 3.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">
    <score-partwise version="3.0">
      <part-list>
        <score-part id="P1">
          <part-name>Piano</part-name>
        </score-part>
      </part-list>
      <part id="P1">
        ${measuresXML}
      </part>
    </score-partwise>`;
};

const getAttributesXML = (fifths: number) => `
  <attributes>
    <divisions>1</divisions>
    <key>
      <fifths>${fifths}</fifths>
    </key>
    <time>
      <beats>4</beats>
      <beat-type>4</beat-type>
    </time>
    <staves>2</staves>
    <clef number="1">
      <sign>G</sign>
      <line>2</line>
    </clef>
    <clef number="2">
      <sign>F</sign>
      <line>4</line>
    </clef>
  </attributes>
`;

const createNoteXML = (midi: number, keyFifths: number, staff: number = 1) => {
  const step = getDiatonicStep(midi, keyFifths);
  const octave = Math.floor(midi / 12) - 1;
  
  return `
    <note>
      <pitch>
        <step>${step}</step>
        <octave>${octave}</octave>
      </pitch>
      <duration>1</duration>
      <type>quarter</type>
      <staff>${staff}</staff>
    </note>
  `;
};

const createRestXML = (staff: number = 1) => `
  <note>
    <rest/>
    <duration>1</duration>
    <type>quarter</type>
    <staff>${staff}</staff>
  </note>
`;

// Helper to determine the correct XML <step> (A, B, C...) based on Key Signature
// This prevents "A#" appearing in F Major (should be Bb), etc.
const getDiatonicStep = (midi: number, fifths: number): string => {
  const pitchClass = midi % 12;
  
  // Default mapping (Sharps preferred usually, Flats if flats key)
  // But strictly, we should map to the scale degree.
  
  // Flat Keys (F, Bb, Eb, Ab, Db...)
  if (fifths < 0) {
    if (pitchClass === 10) return 'B'; // Bb
    if (pitchClass === 3) return 'E';  // Eb
    if (pitchClass === 8) return 'A';  // Ab
    if (pitchClass === 1) return 'D';  // Db
    if (pitchClass === 6) return 'G';  // Gb
  }
  
  // Sharp Keys (G, D, A, E, B, F#...)
  // G Major (F#)
  if (fifths > 0) {
      if (pitchClass === 6) return 'F'; // F#
  }
  if (fifths >= 2) { if (pitchClass === 1) return 'C'; } // C#
  if (fifths >= 3) { if (pitchClass === 8) return 'G'; } // G#
  if (fifths >= 4) { if (pitchClass === 3) return 'D'; } // D#
  if (fifths >= 5) { if (pitchClass === 10) return 'A'; } // A#
  if (fifths >= 6) { if (pitchClass === 5) return 'E'; } // E# (F natural sound, but E# in key) -- Edge case midi 5 is F. 
  // Wait, Midi 5 is F. In F# Major, E# is the 7th. E# is physically F.
  // So if Midi is 5, and Key is F#, we return 'E'.
  if (fifths >= 6 && pitchClass === 5) return 'E';

  // Standard Fallback
  return NOTE_NAMES[pitchClass].replace('#', '');
};
