import React, { useEffect, useRef } from 'react';
import { OpenSheetMusicDisplay } from 'opensheetmusicdisplay';

interface ScoreDisplayProps {
  musicXml?: string;
}

export const ScoreDisplay: React.FC<ScoreDisplayProps> = ({ musicXml }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const osmdRef = useRef<OpenSheetMusicDisplay | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Initialize OSMD
    const osmd = new OpenSheetMusicDisplay(containerRef.current, {
      autoResize: true,
      backend: 'svg',
      drawingParameters: 'compact', // 'compacttight' | 'compact' | 'default' | 'lead' | 'preview'
      drawTitle: false,
      drawSubtitle: false,
      drawComposer: false,
      drawLyricist: false,
    });
    
    osmdRef.current = osmd;

    // Default "Hello World" Score (Simple C Major Scale) if none provided
    const scoreToLoad = musicXml || `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
    <!DOCTYPE score-partwise PUBLIC
        "-//Recordare//DTD MusicXML 3.0 Partwise//EN"
        "http://www.musicxml.org/dtds/partwise.dtd">
    <score-partwise version="3.0">
      <part-list>
        <score-part id="P1">
          <part-name>Music</part-name>
        </score-part>
      </part-list>
      <part id="P1">
        <measure number="1">
          <attributes>
            <divisions>1</divisions>
            <key>
              <fifths>0</fifths>
            </key>
            <time>
              <beats>4</beats>
              <beat-type>4</beat-type>
            </time>
            <clef>
              <sign>G</sign>
              <line>2</line>
            </clef>
          </attributes>
          <note>
            <pitch>
              <step>C</step>
              <octave>4</octave>
            </pitch>
            <duration>4</duration>
            <type>whole</type>
          </note>
        </measure>
      </part>
    </score-partwise>`;

    osmd.load(scoreToLoad).then(() => {
      osmd.render();
    });

    return () => {
      // Cleanup if necessary, though OSMD attaches to DOM
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [musicXml]);

  return (
    <div className="w-full bg-white p-4 border border-gray-100 rounded-sm overflow-hidden">
      <div ref={containerRef} className="w-full" />
    </div>
  );
};