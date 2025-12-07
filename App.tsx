import React from 'react';
import { Layout } from './components/Layout';

const App: React.FC = () => {
  return (
    <Layout>
      <div className="flex flex-col items-center justify-center h-full flex-grow py-20">
        <h2 className="text-4xl md:text-6xl font-light text-gray-900 mb-6 text-center">
          Master the Keys.
        </h2>
        <p className="text-lg md:text-xl text-gray-500 max-w-2xl text-center font-light leading-relaxed">
          Connect your MIDI keyboard to begin your journey. 
          <br />
          Precision learning meets elegant design.
        </p>
        
        {/* Placeholder for future Call to Action / Status */}
        <div className="mt-12 p-6 border border-gray-200 rounded-lg bg-gray-50 w-full max-w-md text-center">
          <p className="text-sm text-gray-400 italic">
            Waiting for MIDI initialization...
          </p>
        </div>
      </div>
    </Layout>
  );
};

export default App;