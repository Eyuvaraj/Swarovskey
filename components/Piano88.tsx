import React, { useMemo } from 'react';

// Types for Key Status
export type KeyStatus = 'active' | 'correct' | 'wrong' | 'guide';

export interface Piano88Props {
  /** Map of MIDI number to status (Game logic) */
  activeKeys?: Record<number, KeyStatus>;
  /** Map of MIDI number to velocity (User input) - Overrides activeKeys if present */
  playedNotes?: Record<number, number>;
  
  /** Start MIDI note (default 21 for A0) */
  startNote?: number;
  /** End MIDI note (default 108 for C8) */
  endNote?: number;
  /** Range of keys that are "connected" or "valid" on the physical device. Others dim. */
  validRange?: { start: number; end: number };
  showNoteNames?: boolean;
  showOctaveNumbers?: boolean;
  /** Callback when a key is clicked (for mouse testing) */
  onKeyClick?: (midi: number) => void;
  className?: string;
}

// Helper to determine if a key is black or white
// 0=C, 1=C#, 2=D, 3=D#, 4=E, 5=F, 6=F#, 7=G, 8=G#, 9=A, 10=A#, 11=B
const isBlackKey = (midi: number) => {
  const note = midi % 12;
  return [1, 3, 6, 8, 10].includes(note);
};

const getNoteName = (midi: number, showOctave: boolean) => {
  const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const note = notes[midi % 12];
  if (!showOctave) return note;
  const octave = Math.floor(midi / 12) - 1;
  return `${note}${octave}`;
};

export const Piano88: React.FC<Piano88Props> = ({
  activeKeys = {},
  playedNotes = {},
  startNote = 21, // A0
  endNote = 108, // C8
  validRange,
  showNoteNames = false,
  showOctaveNumbers = false,
  onKeyClick,
  className = '',
}) => {
  // Constants for rendering geometry (unitless, viewbox space)
  const whiteKeyWidth = 24;
  const blackKeyWidth = 14;
  const whiteKeyHeight = 120;
  const blackKeyHeight = 80;

  // Calculate layout
  const keys = useMemo(() => {
    const result = [];
    let currentX = 0;

    for (let i = startNote; i <= endNote; i++) {
      const isBlack = isBlackKey(i);
      
      let x = currentX;
      let width = whiteKeyWidth;
      let height = whiteKeyHeight;
      let zIndex = 0;

      if (isBlack) {
        x = currentX - (blackKeyWidth / 2);
        width = blackKeyWidth;
        height = blackKeyHeight;
        zIndex = 10;
      }

      result.push({
        midi: i,
        isBlack,
        x,
        y: 0,
        width,
        height,
        zIndex,
      });

      if (!isBlack) {
        currentX += whiteKeyWidth;
      }
    }
    
    return {
      items: result,
      totalWidth: currentX
    };
  }, [startNote, endNote]);

  // Split into passes to ensure black keys render on top of white keys in SVG
  const whiteKeys = keys.items.filter(k => !k.isBlack);
  const blackKeys = keys.items.filter(k => k.isBlack);

  const getKeyColor = (midi: number, isBlack: boolean, status?: KeyStatus) => {
    // If playing, override color
    if (playedNotes[midi] !== undefined) {
      return 'fill-cyan-400';
    }

    if (!status) return isBlack ? 'fill-black' : 'fill-white';
    
    switch (status) {
      case 'active': return 'fill-blue-500';
      case 'correct': return 'fill-green-500';
      case 'wrong': return 'fill-red-500';
      case 'guide': return isBlack ? 'fill-yellow-900' : 'fill-yellow-100';
      default: return isBlack ? 'fill-black' : 'fill-white';
    }
  };

  const getKeyOpacity = (midi: number) => {
    const velocity = playedNotes[midi];
    if (velocity !== undefined) {
      // Scale velocity (0-127) to opacity (0.3 - 1.0)
      // We want distinct visual difference between soft and loud
      return 0.3 + (velocity / 127) * 0.7;
    }
    return 1;
  };

  return (
    <div className={`w-full overflow-x-auto ${className}`}>
      <svg
        viewBox={`0 0 ${keys.totalWidth} ${whiteKeyHeight}`}
        className="w-full h-auto min-w-[800px]"
        preserveAspectRatio="none"
      >
        {/* Render White Keys First */}
        {whiteKeys.map((key) => {
          const status = activeKeys[key.midi];
          const isDimmed = validRange && (key.midi < validRange.start || key.midi > validRange.end);
          const isPlayed = playedNotes[key.midi] !== undefined;

          return (
            <g key={key.midi} onClick={() => onKeyClick && onKeyClick(key.midi)}>
              <rect
                x={key.x}
                y={key.y}
                width={key.width}
                height={key.height}
                className={`
                  stroke-gray-300 stroke-1 transition-colors duration-75 ease-out
                  ${getKeyColor(key.midi, false, status)}
                  ${isDimmed ? 'opacity-30' : ''}
                  ${!isPlayed ? 'hover:opacity-90' : ''} cursor-pointer
                `}
                style={{ fillOpacity: getKeyOpacity(key.midi) }}
                rx={3}
                ry={3}
              />
              {/* Note Label */}
              {showNoteNames && !isDimmed && (
                <text
                  x={key.x + key.width / 2}
                  y={key.height - 10}
                  textAnchor="middle"
                  className="fill-gray-400 text-[8px] font-sans select-none pointer-events-none"
                >
                  {getNoteName(key.midi, showOctaveNumbers)}
                </text>
              )}
            </g>
          );
        })}

        {/* Render Black Keys Second */}
        {blackKeys.map((key) => {
          const status = activeKeys[key.midi];
          const isDimmed = validRange && (key.midi < validRange.start || key.midi > validRange.end);
          const isPlayed = playedNotes[key.midi] !== undefined;

          return (
            <rect
              key={key.midi}
              x={key.x}
              y={key.y}
              width={key.width}
              height={key.height}
              onClick={() => onKeyClick && onKeyClick(key.midi)}
              className={`
                stroke-black stroke-1 transition-colors duration-75 ease-out
                ${getKeyColor(key.midi, true, status)}
                ${isDimmed ? 'opacity-30' : ''}
                ${!isPlayed ? 'hover:opacity-80' : ''} cursor-pointer
              `}
              style={{ fillOpacity: getKeyOpacity(key.midi) }}
              rx={1}
              ry={1}
            />
          );
        })}

        {/* Top Border Accent */}
        <rect x="0" y="0" width={keys.totalWidth} height="4" className="fill-red-900" />
      </svg>
    </div>
  );
};
