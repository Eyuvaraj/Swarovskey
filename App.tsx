
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Piano88 } from './components/Piano88';
import { useMIDI } from './hooks/useMIDI';
import { MidiWizard } from './components/MidiWizard';
import { FreePlay } from './components/FreePlay';
import { ScoreDisplay } from './components/ScoreDisplay';
import { GrandStaffIntro } from './views/GrandStaffIntro';

// Simple Icon Components
const Icons = {
  Piano: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2" ry="2"/><path d="M6 8v8"/><path d="M10 8v8"/><path d="M14 8v8"/><path d="M18 8v8"/></svg>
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
  ),
  CheckCircle: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
  ),
  AlertTriangle: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
  )
};

interface DashboardCardProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
}

const DashboardCard: React.FC<DashboardCardProps> = ({ title, subtitle, icon, active = false, onClick }) => (
  <div 
    onClick={onClick}
    className={`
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

interface DeviceConfig {
  name: string;
  id: string;
  range: { min: number; max: number };
}

type ViewState = 'DASHBOARD' | 'PLAY' | 'LESSONS' | 'GRAND_STAFF';

const App: React.FC = () => {
  const { isSupported, inputs, error } = useMIDI();
  const [showWizard, setShowWizard] = useState(false);
  const [activeDevice, setActiveDevice] = useState<DeviceConfig | null>(null);
  const [view, setView] = useState<ViewState>('DASHBOARD');

  // Load from session storage on mount
  useEffect(() => {
    const saved = sessionStorage.getItem('swarovskey_midi_device');
    if (saved) {
      try {
        setActiveDevice(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved device info", e);
      }
    }
  }, []);

  const handleSetupComplete = (input: MIDIInput, range: { min: number; max: number }) => {
    const config: DeviceConfig = {
      name: input.name || 'Unknown Device',
      id: input.id,
      range
    };
    setActiveDevice(config);
    sessionStorage.setItem('swarovskey_midi_device', JSON.stringify(config));
    setShowWizard(false);
  };

  const renderDashboard = () => (
    <div className="flex flex-col gap-8 w-full animate-in fade-in duration-300">
        
      {/* MIDI Config Status Strip */}
      <div className={`
        w-full p-4 rounded-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border transition-colors duration-300
        ${error 
          ? 'bg-red-50 border-red-200' 
          : activeDevice 
            ? 'bg-green-50 border-green-200' 
            : 'bg-gray-50 border-gray-200'}
      `}>
        <div className="flex items-center gap-3">
          <div className={`
            p-2 border rounded-full
            ${error ? 'bg-white border-red-200 text-red-500' : activeDevice ? 'bg-white border-green-200 text-green-500' : 'bg-white border-gray-200 text-gray-400'}
          `}>
            {error ? <Icons.AlertTriangle /> : activeDevice ? <Icons.CheckCircle /> : <Icons.Cable />}
          </div>
          <div>
            <h4 className={`text-sm font-bold uppercase tracking-wider ${error ? 'text-red-900' : activeDevice ? 'text-green-900' : 'text-gray-900'}`}>
              {error ? 'MIDI Error' : activeDevice ? 'Device Connected' : 'MIDI Config'}
            </h4>
            <p className={`text-xs ${error ? 'text-red-600' : activeDevice ? 'text-green-700' : 'text-gray-500'}`}>
              {error 
                ? error 
                : activeDevice 
                  ? `${activeDevice.name} (${activeDevice.range.max - activeDevice.range.min + 1} Keys)` 
                  : 'No device configured.'}
            </p>
          </div>
        </div>
        
        {!error && (
            <button 
            onClick={() => setShowWizard(true)}
            className={`
              px-6 py-2 border text-xs font-bold uppercase tracking-widest transition-all
              ${activeDevice 
                ? 'bg-white border-green-900 text-green-900 hover:bg-green-900 hover:text-white' 
                : 'bg-black border-black text-white hover:bg-gray-800'}
            `}
          >
            {activeDevice ? 'Reconfigure' : 'Setup MIDI'}
          </button>
        )}
      </div>

      {/* Main Action Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard 
          title="Learn" 
          subtitle="Sight Reading Intro" 
          icon={<Icons.Book />} 
          active={true}
          onClick={() => setView('GRAND_STAFF')}
        />
        <DashboardCard 
          title="Lessons" 
          subtitle="Guided Courses" 
          icon={<Icons.Activity />} 
          onClick={() => setView('LESSONS')}
          
        />
        <DashboardCard 
          title="Practice" 
          subtitle="Daily Exercises" 
          icon={<Icons.Music />} 
        />
        <DashboardCard 
          title="Play" 
          subtitle="Free Play Mode" 
          icon={<Icons.Piano />} 
          onClick={() => setView('PLAY')}
          active={true}
        />
      </div>

      {/* Visualizer (Dashboard Preview) */}
      {activeDevice && (
          <div className="w-full border border-gray-200 p-8 flex flex-col items-center justify-center bg-white shadow-sm mt-4">
              <h3 className="text-xs uppercase tracking-widest text-gray-400 mb-4">Device Config Preview</h3>
              <Piano88 
                  activeKeys={{}} 
                  validRange={{ start: activeDevice.range.min, end: activeDevice.range.max }}
                  showNoteNames={true}
                  showOctaveNumbers={true}
              />
          </div>
      )}
    </div>
  );

  const renderLessons = () => (
    <div className="flex flex-col gap-6 w-full animate-in fade-in duration-300">
        <div className="flex items-center gap-4 mb-4">
           <button 
             onClick={() => setView('DASHBOARD')}
             className="p-2 hover:bg-black hover:text-white border border-transparent hover:border-black rounded-full transition-all"
             aria-label="Back"
           >
             <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
           </button>
           <h2 className="text-xl font-bold uppercase tracking-widest">Lessons</h2>
        </div>
        
        <div className="bg-white border border-gray-100 p-8">
            <h3 className="text-lg font-bold mb-4">Music XML Rendering Test</h3>
            <ScoreDisplay />
            <p className="mt-4 text-xs text-gray-400">Powered by OpenSheetMusicDisplay</p>
        </div>
    </div>
  );

  return (
    <Layout>
      {view === 'DASHBOARD' && renderDashboard()}
      
      {view === 'PLAY' && (
        <FreePlay 
          deviceId={activeDevice?.id || null}
          inputs={inputs}
          validRange={activeDevice?.range ? { start: activeDevice.range.min, end: activeDevice.range.max } : undefined}
          onBack={() => setView('DASHBOARD')}
        />
      )}

      {view === 'GRAND_STAFF' && (
        <GrandStaffIntro 
            deviceId={activeDevice?.id || null} 
            inputs={inputs}
            onBack={() => setView('DASHBOARD')}
        />
      )}

      {view === 'LESSONS' && renderLessons()}

      {/* MIDI Wizard Modal */}
      {showWizard && (
        <MidiWizard 
            inputs={inputs} 
            onComplete={handleSetupComplete} 
            onCancel={() => setShowWizard(false)} 
        />
      )}
    </Layout>
  );
};

export default App;
