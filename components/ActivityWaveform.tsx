import React from 'react';

interface ActivityWaveformProps {
  activeNotes: Record<number, number>;
}

export const ActivityWaveform: React.FC<ActivityWaveformProps> = ({ activeNotes }) => {
  const velocities: number[] = Object.values(activeNotes);
  const count = velocities.length;
  
  // Calculate average velocity for "intensity"
  const totalVelocity = velocities.reduce((a, b) => a + b, 0);
  const avgVelocity = count > 0 ? totalVelocity / count : 0;
  
  // Visual params
  const baseRadius = 40;
  // Radius expands with number of notes
  const activeRadius = baseRadius + (count * 5); 
  // Opacity increases with velocity
  const opacity = count > 0 ? 0.2 + (avgVelocity / 127) * 0.8 : 0.1;

  return (
    <div className="w-full h-32 flex items-center justify-center overflow-hidden">
      <svg width="200" height="120" viewBox="0 0 200 120" className="transition-all duration-75">
        <defs>
          <radialGradient id="pulseGradient" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
            <stop offset="0%" stopColor="cyan" stopOpacity={opacity} />
            <stop offset="100%" stopColor="cyan" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Base Circle (Always visible faint) */}
        <circle cx="100" cy="60" r="10" fill="none" stroke="gray" strokeWidth="1" opacity="0.2" />

        {/* Active Pulse */}
        <circle 
          cx="100" 
          cy="60" 
          r={activeRadius} 
          fill="url(#pulseGradient)" 
          className="transition-all duration-100 ease-out"
        />

        {/* Inner Core */}
        {count > 0 && (
          <circle 
            cx="100" 
            cy="60" 
            r={10 + (avgVelocity/127) * 10} 
            fill="cyan" 
            className="transition-all duration-75"
          />
        )}
        
        {/* Status Text */}
        <text x="100" y="110" textAnchor="middle" className="fill-gray-400 text-xs font-mono uppercase tracking-widest">
            {count > 0 ? `Active: ${count}` : 'Idle'}
        </text>
      </svg>
    </div>
  );
};