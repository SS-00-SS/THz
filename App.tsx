import React, { useState } from 'react';
import SchematicDiagram from './components/SchematicDiagram';
import InfoPanel from './components/InfoPanel';
import ChatBot from './components/ChatBot';
import { OpticalComponent } from './types';
import { Activity } from 'lucide-react';

const App: React.FC = () => {
  const [selectedComponent, setSelectedComponent] = useState<OpticalComponent | null>(null);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans overflow-hidden">
      {/* Header */}
      <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md flex items-center px-6 justify-between flex-shrink-0 z-20">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600 rounded-lg shadow-lg shadow-blue-900/20">
            <Activity className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">THz-TDS Explorer</h1>
            <p className="text-xs text-slate-400">太赫兹时域光谱系统虚拟实验室</p>
          </div>
        </div>
        <div className="text-xs text-slate-500 hidden sm:block">
          Powered by Gemini 2.5 Flash
        </div>
      </header>

      {/* Main Content Grid */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden">
        
        {/* Left: Schematic Diagram (2/3 width on large screens) */}
        <div className="lg:col-span-8 p-4 md:p-6 flex flex-col h-[60vh] lg:h-auto bg-slate-950 relative">
           <div className="flex-1 w-full h-full relative">
             <SchematicDiagram 
               selectedId={selectedComponent?.id || null} 
               onSelectComponent={setSelectedComponent} 
             />
           </div>
           
           {/* Chatbot section embedded below diagram on small screens, or bottom of left col */}
           <div className="h-48 lg:h-64 mt-4 rounded-xl overflow-hidden border border-slate-700 shadow-xl">
              <ChatBot />
           </div>
        </div>

        {/* Right: Info Panel (1/3 width) */}
        <div className="lg:col-span-4 h-full border-l border-slate-800 bg-slate-900 overflow-hidden shadow-2xl z-10">
          <InfoPanel component={selectedComponent} />
        </div>

      </main>
    </div>
  );
};

export default App;