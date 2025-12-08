
// Maps Key Signatures to number of fifths (positive = sharps, negative = flats)
export const KEY_SIGNATURES = [
  { name: 'C Major', fifths: 0, root: 0, mode: 'Major' },
  { name: 'G Major', fifths: 1, root: 7, mode: 'Major' },
  { name: 'D Major', fifths: 2, root: 2, mode: 'Major' },
  { name: 'A Major', fifths: 3, root: 9, mode: 'Major' },
  { name: 'E Major', fifths: 4, root: 4, mode: 'Major' },
  { name: 'F Major', fifths: -1, root: 5, mode: 'Major' },
  { name: 'Bb Major', fifths: -2, root: 10, mode: 'Major' },
  { name: 'Eb Major', fifths: -3, root: 3, mode: 'Major' },
  { name: 'A Minor', fifths: 0, root: 9, mode: 'Minor' },
  { name: 'E Minor', fifths: 1, root: 4, mode: 'Minor' },
];

const MAJOR_INTERVALS = [0, 2, 4, 5, 7, 9, 11];
const MINOR_INTERVALS = [0, 2, 3, 5, 7, 8, 10];

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

interface GeneratorConfig {
  keySignatureName: string;
  minNote: number;
  maxNote: number;
  bars: number;
}

export const generateSightReadingXML = (config: GeneratorConfig): string => {
  const keySig = KEY_SIGNATURES.find(k => k.name === config.keySignatureName) || KEY_SIGNATURES[0];
  const intervals = keySig.mode === 'Major' ? MAJOR_INTERVALS : MINOR_INTERVALS;
  
  // 1. Calculate available notes in range that fit the key
  const allowedNotes: number[] = [];
  for (let midi = config.minNote; midi <= config.maxNote; midi++) {
    const pitchClass = midi % 12;
    // Normalize relative to root
    const relativePitch = (pitchClass - keySig.root + 12) % 12;
    if (intervals.includes(relativePitch)) {
      allowedNotes.push(midi);
    }
  }

  // 2. Generate Measures
  let measuresXML = '';
  
  for (let m = 1; m <= config.bars; m++) {
    let trebleNotes = '';
    let bassNotes = '';
    
    // Generate 4 beats
    for (let b = 0; b < 4; b++) {
      // Pick random note
      const midi = allowedNotes[Math.floor(Math.random() * allowedNotes.length)];
      const noteXML = createNoteXML(midi, keySig.fifths);
      
      // Split Grand Staff: Middle C (60) is usually the split point.
      // < 60 Bass, >= 60 Treble
      if (midi >= 60) {
        trebleNotes += noteXML;
        bassNotes += createRestXML(); // Corresponding rest in other staff? 
        // Actually, strictly syncing rests in one XML part is hard if we want "Grand Staff" where notes flow between staves.
        // A cleaner way for MusicXML Grand Staff is 2 staves in one part.
        // Staff 1 = Treble, Staff 2 = Bass.
        // If note is Treble: <note>...<staff>1</staff></note>
        // If note is Bass: <note>...<staff>2</staff></note>
        // But we need to pad the OTHER staff with a rest if it's empty? 
        // Simplification: We will assign the note to the correct staff. 
        // MusicXML allows voices/chords, but for sight reading, we usually want one note at a time.
        // To keep it valid 4/4: We will put a REST in the other staff.
      } else {
        bassNotes += createNoteXML(midi, keySig.fifths);
        trebleNotes += createRestXML();
      }
    }

    // However, to make a true grand staff in one part, we need <backup> tags or multiple voices.
    // Easier pattern: 
    // Measure:
    //  Attributes (only on m1)
    //  Notes for Staff 1 (Treble)
    //  Backup duration
    //  Notes for Staff 2 (Bass)
    
    // We generated 4 beats for Treble and 4 for Bass (some are rests).
    
    // Re-loop to separate strings properly
    let mTreble = '';
    let mBass = '';
    
    for (let b = 0; b < 4; b++) {
       const midi = allowedNotes[Math.floor(Math.random() * allowedNotes.length)];
       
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
  const stepNames = ['C', 'C', 'D', 'D', 'E', 'F', 'F', 'G', 'G', 'A', 'A', 'B'];
  const baseStep = stepNames[midi % 12];
  const octave = Math.floor(midi / 12) - 1;
  
  // Calculate accidental (alter)
  // Simplified: In a generated scale, we usually assume the key signature handles it,
  // but MusicXML requires <alter> if the note is sharp/flat physically?
  // Actually, if key says F#, and we write F, we don't need alter. Renderer handles it.
  // BUT we need to map MIDI to the correct Step.
  // Example: In D Major (F#, C#), MIDI 66 (F#) should be Step F, Alter 1? 
  // Or Step F with key sig handling it?
  // Safest for random generation: Explicitly calculate if it's black key.
  
  // Actually, let's trust the "Key Signature" logic of MusicXML. 
  // If we are in D Major, and we want F#, we write step F. The key sig makes it Sharp.
  // If we wanted F Natural, we'd need alter -1 + accidental natural.
  // Since our generator ONLY picks notes allowed in the scale, we rarely need accidentals unless it's Harmonic Minor etc.
  // Exception: The 7th in Harmonic Minor.
  
  // Simplest approach: Just write the step. 
  // But wait, D Major: F# (Midi 66). Step is F. 
  // If we write <step>F</step>, OSMD sees Key Sig F#, so it renders F# (at the line of F). 
  // Correct.
  
  // What about collision? A# (Bb) vs A#?
  // The `allowedNotes` logic picks MIDI numbers. 
  // We need to map MIDI to correct Diatonic Step based on Key.
  // E.g. in F Major (Bb), MIDI 70 (Bb) -> Step B.
  
  const step = getDiatonicStep(midi, keyFifths);
  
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

// Helper to get 'C', 'D', 'E' etc for a given MIDI note in a specific Key
const getDiatonicStep = (midi: number, fifths: number): string => {
  const pitchClass = midi % 12;
  const majorScaleSteps = [0, 2, 4, 5, 7, 9, 11]; // C Major intervals
  const C_STEPS = ['C','D','E','F','G','A','B']; // 7 steps
  
  // This is non-trivial for all keys without a full theory library.
  // Hack: Use a static map for the supported keys?
  // Or just use the simple name from the array and hope OSMD resolves key sig.
  // Problem: In F Major, A# (10) vs Bb (10). 
  // If we blindly map 10 -> 'A#', but key is F Major (Bb), we get A# with natural sign? 
  // No, we want Step B.
  
  // Better Hack for MVP: 
  // Map Pitch Class to preferred Step for the Key.
  
  // F Major (1 flat: Bb)
  if (fifths === -1) {
    if (pitchClass === 10) return 'B'; // Bb
  }
  // Bb Major (2 flats: Bb, Eb)
  if (fifths === -2) {
    if (pitchClass === 10) return 'B';
    if (pitchClass === 3) return 'E';
  }
  // Eb Major (3 flats)
  if (fifths === -3) {
    if (pitchClass === 10) return 'B';
    if (pitchClass === 3) return 'E';
    if (pitchClass === 8) return 'A';
  }
  
  // G Major (1 sharp: F#)
  if (fifths >= 1) {
     if (pitchClass === 6) return 'F';
  }
  // D Major (2 sharps: F#, C#)
  if (fifths >= 2) {
     if (pitchClass === 1) return 'C';
  }
  // A Major (3 sharps: C#, F#, G#)
  if (fifths >= 3) {
     if (pitchClass === 8) return 'G';
  }
  // E Major (4 sharps: F#, C#, G#, D#)
  if (fifths >= 4) {
      if (pitchClass === 3) return 'D';
  }

  // Fallback default
  return NOTE_NAMES[pitchClass].replace('#', '');
};
