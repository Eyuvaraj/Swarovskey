import React from 'react';
import { Layout } from './components/Layout';
import { Piano88 } from './components/Piano88';

// Simple Icon Components for internal use
const Icons = {
  Piano: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2c5.52 0 10 4.48 10 10s-4.48 10-10 10S2 17.52 2 12 6.48 2 12 2zm0 18c4.41 0 8-3.59 8-8s-3.59-8-8-8-8 3.59-8 8 3.59 8 8 8z"/><path d="M16 12h2"/><path d="M6 12h2"/><path d="M10 12h4"/><path d="M12 12v4"/><path d="M10 16h4"/></svg>
  ),
  Book: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
  ),
  Music: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
  ),
  Activity: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
  ),
  Cable: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12h2"/><path d="M20 12h2"/><path d="M13 18c0 2.21-1.79 4-4 4s-4-1.79-4-4"/><path d="M17 6c0-2.21-1.79-4-4-4S9 3.79 9 6"/><path d="M13 18v-5"/><path d="M9 13v5"/><path d="M9 6v5"/><path d="M13 6v5"/></svg>
  )
};

interface DashboardCardProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  active?: boolean;
}

const DashboardCard: React.FC<DashboardCardProps> = ({ title, subtitle, icon, active = false }) => (
  <div className={`
    group relative p-8 border transition-all duration-300 cursor-pointer
    ${active 
      ? 'bg-black text-white border-black' 
      : 'bg-white border-gray-200 hover:border-black hover:shadow-lg text-black'}
  `}>
    <div className={`
      absolute top-6 right-6 opacity-20 transition-opacity duration-300 group-hover:opacity-100
      ${active ? 'text-white' : 'text-black'}
    `}>
      {icon}
    </div>
    <div className="h-full flex flex-col justify-end mt-8">
      <h3 className="text-xl font-bold uppercase tracking-widest mb-2">{title}</h3>
      <p className={`
        text-sm font-light 
        ${active ? 'text-gray-400' : 'text-gray-500'}
      `}>
        {subtitle}
      </p>
    </div>
  </div>
);

const App: React.FC = () => {
  return (
    <Layout>
      <div className="flex flex-col gap-8 w-full">
        
        {/* MIDI Config Status Strip */}
        <div className="w-full bg-gray-50 border border-gray-200 p-4 rounded-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white border border-gray-200 rounded-full text-gray-400">
              <Icons.Cable />
            </div>
            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-gray-900">MIDI Config</h4>
              <p className="text-xs text-gray-500">No device detected. Please connect your keyboard.</p>
            </div>
          </div>
          <button className="px-6 py-2 bg-white border border-gray-900 text-black text-xs font-bold uppercase tracking-widest hover:bg-black hover:text-white transition-all">
            Scan Devices
          </button>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-grow">
          <DashboardCard 
            title="Learn" 
            subtitle="Theory fundamentals, sight-reading, and rhythm basics." 
            icon={<Icons.Book />}
          />
          <DashboardCard 
            title="Lessons" 
            subtitle="Guided courses ranging from beginner to virtuoso." 
            icon={<Icons.Piano />}
            active={true}
          />
          <DashboardCard 
            title="Practice" 
            subtitle="Free play mode with real-time feedback and scales." 
            icon={<Icons.Activity />}
          />
          <DashboardCard 
            title="Play" 
            subtitle="Gamified songs and challenges. Beat your high score." 
            icon={<Icons.Music />}
          />
        </div>

        {/* Component Dev Preview (To be removed or integrated later) */}
        <div className="w-full mt-8 p-6 border border-gray-200 bg-white shadow-sm">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400">Component Preview: Piano88</h3>
                <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1">v1.0.0</span>
            </div>
            
            <Piano88 
                showNoteNames={true}
                showOctaveNumbers={true}
                activeKeys={{
                    60: 'active', // Middle C
                    64: 'correct', // E (Major Third)
                    67: 'correct', // G (Fifth)
                    71: 'wrong',  // B (Major Seventh - marked wrong for demo)
                    72: 'guide'   // C5 (Octave - marked guide)
                }}
                validRange={{ start: 21, end: 108 }}
                onKeyClick={(midi) => console.log('Clicked:', midi)}
            />
        </div>

        {/* Home / Recent Section */}
        <div className="mt-8 border-t border-gray-100 pt-8">
          <h2 className="text-2xl font-light text-gray-900 mb-6">Welcome Back</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center text-gray-400 py-12 border border-dashed border-gray-200 rounded-sm">
            <div className="flex flex-col items-center gap-2">
              <span className="text-4xl font-light text-black">0</span>
              <span className="text-xs uppercase tracking-widest">Day Streak</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="text-4xl font-light text-black">0%</span>
              <span className="text-xs uppercase tracking-widest">Accuracy</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="text-4xl font-light text-black">0h</span>
              <span className="text-xs uppercase tracking-widest">Practice Time</span>
            </div>
          </div>
        </div>

      </div>
    </Layout>
  );
};

export default App;
