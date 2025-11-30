import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { OPTICAL_COMPONENTS } from '../constants';
import { OpticalComponent, PulseState } from '../types';
import { Play, Pause, RefreshCw, Activity, X, Waves, ArrowDown } from 'lucide-react';

interface Props {
  onSelectComponent: (component: OpticalComponent | null) => void;
  selectedId: string | null;
}

interface ComponentNodeProps {
  data: OpticalComponent;
  x: number;
  y: number;
  isSelected: boolean;
  onSelect: (c: OpticalComponent) => void;
}

// Extracted to avoid re-renders and key issues
const ComponentNode: React.FC<ComponentNodeProps> = ({
  data,
  x, 
  y,
  isSelected,
  onSelect
}) => {
  return (
    <g
      onClick={(e) => {
        e.stopPropagation();
        onSelect(data);
      }}
      className="cursor-pointer transition-all duration-300"
      style={{ transformOrigin: `${x}px ${y}px` }}
    >
      {/* Component Body */}
      <rect
        x={x - 40}
        y={y - 30}
        width="80"
        height="60"
        rx="8"
        fill={isSelected ? '#3b82f6' : '#1e293b'}
        stroke={isSelected ? '#60a5fa' : '#475569'}
        strokeWidth="2"
        className="hover:fill-slate-700 transition-colors"
      />
      
      {/* Label */}
      <text
        x={x}
        y={y}
        textAnchor="middle"
        dy=".3em"
        fill="#fff"
        fontSize="10"
        fontWeight="500"
        pointerEvents="none"
      >
        {data.name.split(' ')[0]}
      </text>

      {/* Selection Highlight */}
      {isSelected && (
        <circle cx={x} cy={y} r="50" fill="none" stroke="#3b82f6" strokeWidth="2" opacity="0.5">
          <animate attributeName="r" from="45" to="55" dur="1.5s" repeatCount="indefinite" />
          <animate attributeName="opacity" from="0.5" to="0" dur="1.5s" repeatCount="indefinite" />
        </circle>
      )}
    </g>
  );
};

// --- Lock-in Amplifier Principle Visualizer ---
const LockInVisualizer: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [t, setT] = useState(0);

  useEffect(() => {
    let frameId: number;
    const loop = () => {
      setT(prev => prev + 0.15);
      frameId = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(frameId);
  }, []);

  // Helper to generate path strings
  // width: 400px
  const getPath = (type: 'signal' | 'ref' | 'psd' | 'lpf') => {
    const points: [number, number][] = [];
    const width = 400;
    const height = 40; // Amplitude +/- 20
    
    for (let x = 0; x <= width; x += 4) {
      // Current phase
      const phase = (x * 0.05) - t;
      
      // 1. Target Signal (Weak Sine)
      const signalPure = Math.sin(phase) * 0.4;
      
      // 2. Noise (High Amplitude Random-ish)
      // Use deterministic pseudo-noise based on x and t for smooth scrolling
      const noise = (Math.sin(x * 0.3 + t * 1.5) + Math.sin(x * 0.7 - t * 2.2)) * 0.5;
      
      const signalInput = signalPure + noise;

      // 3. Reference (Square Wave, locked to phase)
      const ref = Math.sign(Math.sin(phase));

      let y = 0;
      if (type === 'signal') {
        y = signalInput;
      } else if (type === 'ref') {
        y = ref * 0.8; 
      } else if (type === 'psd') {
        // Phase Sensitive Detection: Input * Ref
        // Ideally rectifies the signal, noise remains random
        y = signalInput * ref; 
      } else if (type === 'lpf') {
        // LPF: Ideally average of PSD. 
        // Visual hack: The average of (SignalPure * Ref) is positive DC. 
        // The average of (Noise * Ref) is ~0.
        // We show a smooth line converging to the signal amplitude.
        // Add some small ripple to be realistic.
        const dc = 0.4 * 0.8; // Approx extracted amplitude
        const ripple = Math.sin(phase * 0.1) * 0.02; // Residual noise
        // Animate "locking on"
        const settle = Math.min(1, t / 10); // Settle over first few seconds
        y = (dc + ripple) * settle;
      }

      // Map to pixels (center is 25)
      const py = 25 - (y * 25);
      points.push([x, py]);
    }
    return `M ${points.map(p => p.join(',')).join(' L ')}`;
  };

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-slate-900/95 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-slate-800 w-full max-w-lg rounded-xl shadow-2xl border border-slate-600 overflow-hidden flex flex-col"
      >
        <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-800">
          <h3 className="text-white font-bold flex items-center gap-2">
            <Activity className="text-emerald-400" size={20} />
            锁相放大原理 (Lock-in Principle)
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-5 space-y-4 font-mono text-xs">
          
          {/* Row 1: Noisy Input */}
          <div className="space-y-1">
            <div className="flex justify-between text-slate-400">
              <span className="flex items-center gap-2"><Waves size={12}/> Input Signal + Noise</span>
              <span className="text-red-400">Very Noisy</span>
            </div>
            <div className="h-12 bg-slate-900 rounded border border-slate-700 relative overflow-hidden">
              <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
                 <path d={getPath('signal')} fill="none" stroke="#ef4444" strokeWidth="1.5" />
              </svg>
            </div>
          </div>

          <div className="flex justify-center -my-2 opacity-50"><X size={12} className="text-slate-500" /></div>

          {/* Row 2: Reference */}
          <div className="space-y-1">
            <div className="flex justify-between text-slate-400">
              <span className="flex items-center gap-2"><Activity size={12}/> Reference (Chopper)</span>
              <span className="text-blue-400">Freq Locked</span>
            </div>
            <div className="h-12 bg-slate-900 rounded border border-slate-700 relative overflow-hidden">
               <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
                 <path d={getPath('ref')} fill="none" stroke="#3b82f6" strokeWidth="1.5" />
              </svg>
            </div>
          </div>

          <div className="flex justify-center -my-2 opacity-50"><ArrowDown size={12} className="text-slate-500" /></div>

          {/* Row 3: PSD (Multiplication) */}
          <div className="space-y-1">
            <div className="flex justify-between text-slate-400">
              <span className="flex items-center gap-2">Phase Sensitive Detector (PSD)</span>
              <span className="text-purple-400">Signal * Ref</span>
            </div>
            <div className="h-12 bg-slate-900 rounded border border-slate-700 relative overflow-hidden">
               <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
                 <path d={getPath('psd')} fill="none" stroke="#a855f7" strokeWidth="1.5" opacity="0.8" />
                 {/* Visual hint of rectification */}
                 <line x1="0" y1="25" x2="400" y2="25" stroke="#fff" strokeOpacity="0.1" strokeDasharray="4 4" />
              </svg>
            </div>
            <p className="text-[10px] text-slate-500">Note: Signal part becomes positive (rectified), noise stays random.</p>
          </div>

          <div className="flex justify-center -my-2 opacity-50"><ArrowDown size={12} className="text-slate-500" /></div>

          {/* Row 4: Output (LPF) */}
          <div className="space-y-1">
            <div className="flex justify-between text-slate-400">
              <span className="flex items-center gap-2">Low Pass Filter Output</span>
              <span className="text-emerald-400 font-bold">Clean Signal Extracted</span>
            </div>
            <div className="h-12 bg-slate-900 rounded border border-emerald-900/30 relative overflow-hidden shadow-[0_0_15px_rgba(16,185,129,0.1)]">
               <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
                 <path d={getPath('lpf')} fill="none" stroke="#10b981" strokeWidth="2.5" />
                 <line x1="0" y1="25" x2="400" y2="25" stroke="#fff" strokeOpacity="0.1" strokeDasharray="4 4" />
              </svg>
            </div>
          </div>

        </div>
        
        <div className="bg-slate-700/50 p-3 text-[10px] text-slate-400 border-t border-slate-700">
          原理：通过将微弱信号与同频率参考信号相乘，由于正交性，只有同频同相的信号分量积分后不为零（直流），而噪声积分趋于零，从而极大提高信噪比。
        </div>
      </motion.div>
    </div>
  );
};


// Ricker wavelet function for visual graph
const getWaveformValue = (t: number) => {
  // t goes from -5 to 5 roughly
  return (1 - 2 * t * t) * Math.exp(-t * t);
};

const SchematicDiagram: React.FC<Props> = ({ onSelectComponent, selectedId }) => {
  const [pulseState, setPulseState] = useState<PulseState>(PulseState.IDLE);
  const [delayPos, setDelayPos] = useState(50); // 0 to 100
  const [isScanning, setIsScanning] = useState(false);

  // Auto-scan logic
  useEffect(() => {
    let interval: number;
    if (isScanning) {
      interval = window.setInterval(() => {
        setDelayPos((prev) => {
          const next = prev + 0.5;
          if (next > 100) return 0;
          return next;
        });
      }, 30);
    }
    return () => clearInterval(interval);
  }, [isScanning]);

  // Pulse firing logic (auto fire during scan)
  useEffect(() => {
    if (isScanning && Math.floor(delayPos) % 20 === 0) {
      triggerPulse();
    }
  }, [isScanning, delayPos]);

  const triggerPulse = () => {
    if (pulseState === PulseState.FIRING) return;
    setPulseState(PulseState.FIRING);
    // Animation duration is approx 2.5s total
    setTimeout(() => setPulseState(PulseState.IDLE), 3000);
  };

  const toggleScan = () => {
    setIsScanning(!isScanning);
  };

  // --- Dynamic Calculations ---
  
  // Delay Line moves vertically. Base Y is 250. Range +/- 40px.
  // 0 -> 210 (Shortest path), 100 -> 290 (Longest path)
  const delayY = 210 + (delayPos / 100) * 80;

  // Beam Paths
  const laserStart = { x: 140, y: 100 };
  const splitter = { x: 250, y: 100 };
  const emitter = { x: 400, y: 250 };
  const detector = { x: 700, y: 250 }; // Combiner position
  
  // Pump Path (Dynamic): Splitter -> Delay -> Emitter
  // We simulate a retroreflector geometry simplified: down to delay, then diagonal to emitter
  const pumpPathString = `M ${splitter.x} ${splitter.y} L ${splitter.x} ${delayY} L ${emitter.x} ${emitter.y}`;

  // Probe Path (Static for simplicity in this view): Splitter -> Mirror -> Combiner
  // Adjusting to go around the top
  const probePathString = `M ${splitter.x} ${splitter.y} L 700 100 L ${detector.x} ${detector.y}`;

  // THz Path: Emitter -> Sample -> Combiner
  const thzPathString = `M ${emitter.x} ${emitter.y} L 550 250 L ${detector.x} ${detector.y}`;

  // Signal Path: Combiner -> Photodiodes -> PC
  const signalPathString = `M ${detector.x} ${detector.y} L 700 400 L 400 400`;

  return (
    <div className="relative w-full h-full bg-slate-900 rounded-xl border border-slate-700 overflow-hidden flex flex-col items-center justify-center select-none">
      
      {/* Show Lock-in Visualizer if Lock-in is selected */}
      <AnimatePresence>
        {selectedId === 'lock-in' && (
          <LockInVisualizer onClose={() => onSelectComponent(null)} />
        )}
      </AnimatePresence>

      {/* --- Control Interface Overlay --- */}
      <div className="absolute top-4 left-4 z-20 flex flex-col gap-3">
        <div className="flex gap-2">
          <button
            onClick={triggerPulse}
            disabled={isScanning}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold shadow-lg transition-all
              ${isScanning ? 'bg-slate-800 text-slate-500' : 'bg-blue-600 hover:bg-blue-500 text-white'}`}
          >
            <Play size={16} /> 单次脉冲
          </button>
          
          <button
            onClick={toggleScan}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold shadow-lg transition-all border
              ${isScanning 
                ? 'bg-red-500/20 border-red-500 text-red-400 hover:bg-red-500/30' 
                : 'bg-emerald-600 border-transparent hover:bg-emerald-500 text-white'}`}
          >
            {isScanning ? <Pause size={16} /> : <RefreshCw size={16} />}
            {isScanning ? '停止扫描' : '开始扫描 (Scan)'}
          </button>
        </div>
      </div>

      {/* --- Delay Line Slider Control --- */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 bg-slate-800/90 backdrop-blur border border-slate-600 p-4 rounded-xl shadow-2xl flex flex-col items-center gap-2 min-w-[300px]">
        <div className="flex justify-between w-full text-xs text-slate-400 font-medium uppercase tracking-wider">
          <span>Short Path</span>
          <span>Optical Delay Line</span>
          <span>Long Path</span>
        </div>
        <input 
          type="range" 
          min="0" 
          max="100" 
          value={delayPos}
          onChange={(e) => {
            setIsScanning(false);
            setDelayPos(Number(e.target.value));
          }}
          className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-blue-500"
        />
        <div className="flex justify-between w-full text-[10px] text-slate-500 font-mono">
          <span>t = -5 ps</span>
          <span className="text-blue-400">Current: {((delayPos - 50) / 10).toFixed(1)} ps</span>
          <span>t = +5 ps</span>
        </div>
      </div>

      <svg viewBox="0 0 800 550" className="w-full h-full max-w-5xl">
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <linearGradient id="beamGradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ef4444" stopOpacity="0.8"/>
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0"/>
          </linearGradient>
        </defs>

        {/* --- CONNECTING LINES --- */}
        
        {/* Laser Source to Splitter */}
        <line x1={laserStart.x} y1={laserStart.y} x2={splitter.x} y2={splitter.y} stroke="#ef4444" strokeWidth="2" opacity="0.8" />
        
        {/* Pump Path (Dynamic) */}
        <path d={pumpPathString} fill="none" stroke="#ef4444" strokeWidth="2" opacity="0.6" strokeDasharray="4 2" />

        {/* Probe Path (Static) */}
        <path d={probePathString} fill="none" stroke="#ef4444" strokeWidth="1" opacity="0.4" strokeDasharray="2 2" />

        {/* THz Beam (Emitter -> Sample -> Combiner) */}
        <line x1={emitter.x} y1={emitter.y} x2="550" y2="250" stroke="#06b6d4" strokeWidth="4" opacity="0.3" />
        <line x1="550" y1="250" x2={detector.x} y2={detector.y} stroke="#06b6d4" strokeWidth="4" opacity="0.3" />

        {/* Signal Lines */}
        <path d="M 700 280 L 700 400" stroke="#ef4444" strokeWidth="2" opacity="0.6" />
        <path d="M 700 400 L 400 400" stroke="#fbbf24" strokeWidth="2" strokeDasharray="4 4" opacity="0.5" />


        {/* --- ANIMATIONS --- */}
        <AnimatePresence>
          {pulseState === PulseState.FIRING && (
            <>
              {/* 1. Main Pulse */}
              <motion.circle r="4" fill="#ff2222" filter="url(#glow)">
                <animateMotion dur="0.4s" path={`M ${laserStart.x} ${laserStart.y} L ${splitter.x} ${splitter.y}`} fill="freeze" calcMode="linear" />
              </motion.circle>

              {/* 2. Pump Pulse (Follows Dynamic Path) */}
              <motion.circle r="3" fill="#ff4444">
                <animateMotion begin="0.4s" dur="0.8s" path={pumpPathString} fill="freeze" calcMode="linear" />
              </motion.circle>

              {/* 3. Probe Pulse (Static Path) */}
              <motion.circle r="2" fill="#ff8888">
                <animateMotion begin="0.4s" dur="1.0s" path={probePathString} fill="freeze" calcMode="linear" />
              </motion.circle>

              {/* 4. THz Pulse (Triggered after Pump arrives at Emitter) */}
              {/* Note: In real physics, Pump arrival time depends on delay. Here we simplify animation timing but show visual delay length */}
              <motion.circle r="8" fill="#06b6d4" opacity="0.5" filter="url(#glow)">
                <animateMotion begin="1.2s" dur="0.8s" path={thzPathString} fill="freeze" calcMode="linear" />
              </motion.circle>

              {/* 5. Detected Signal */}
              <motion.circle r="3" fill="#fbbf24">
                <animateMotion begin="2.0s" dur="0.5s" path={signalPathString} fill="freeze" calcMode="linear" />
              </motion.circle>
            </>
          )}
        </AnimatePresence>

        {/* --- COMPONENT NODES --- */}
        {OPTICAL_COMPONENTS.map((comp) => {
          // Override position for moving parts
          let renderX = comp.x;
          let renderY = comp.y;
          
          if (comp.id === 'delay-line') {
            renderY = delayY;
          }

          return (
            <ComponentNode
              key={comp.id}
              data={comp}
              x={renderX}
              y={renderY}
              isSelected={selectedId === comp.id}
              onSelect={onSelectComponent}
            />
          );
        })}

        {/* --- PC MONITOR / GRAPH VISUALIZATION --- */}
        {/* Replacing the static 'PC' box visually with a graph screen */}
        <g transform="translate(400, 420)">
           {/* Monitor Stand */}
           <path d="M -20 40 L 20 40 L 0 0 Z" fill="#334155" transform="translate(0, 30)" />
           <rect x="-10" y="30" width="20" height="10" fill="#334155" />
           
           {/* Screen Bezel */}
           <rect x="-60" y="-40" width="120" height="70" rx="4" fill="#0f172a" stroke="#475569" strokeWidth="2" />
           
           {/* Screen Content (Graph) */}
           <g transform="translate(-50, -30)">
             {/* Grid */}
             <path d="M 0 25 L 100 25 M 50 0 L 50 50" stroke="#1e293b" strokeWidth="1" />
             
             {/* Waveform Path */}
             <path
               d={(() => {
                 let d = "M 0 25";
                 for(let i=0; i<=100; i++) {
                   const t = (i - 50) / 10;
                   const val = getWaveformValue(t);
                   // Scale: val 1.0 -> -20px (up)
                   const y = 25 - (val * 20);
                   d += ` L ${i} ${y}`;
                 }
                 return d;
               })()}
               fill="none"
               stroke="#22c55e"
               strokeWidth="1.5"
             />

             {/* Current Measurement Point (Linked to DelayPos) */}
             <circle 
               cx={delayPos} 
               cy={25 - (getWaveformValue((delayPos - 50)/10) * 20)} 
               r="3" 
               fill="#ef4444" 
               stroke="#fff" 
               strokeWidth="1"
             />
             
             {/* Scan Line */}
             <line x1={delayPos} y1="0" x2={delayPos} y2="50" stroke="#ef4444" strokeWidth="1" opacity="0.5" strokeDasharray="2 2" />
           </g>

           {/* Labels */}
           <text x="0" y="-48" textAnchor="middle" fill="#94a3b8" fontSize="8">Time Domain Signal</text>
           <text x="50" y="25" textAnchor="start" fill="#22c55e" fontSize="8" dx="4">E(t)</text>
        </g>

        {/* Text Labels for Diagram */}
        <text x="180" y="90" fill="#ef4444" fontSize="10" opacity="0.7">Femtosecond Laser</text>
        <text x="500" y="240" fill="#06b6d4" fontSize="10" opacity="0.7">THz Radiation</text>
        <text x="320" y={delayY} fill="#ef4444" fontSize="10" opacity="0.5" dx="10">Pump Beam</text>

      </svg>
      
      {/* Help Tip */}
      <div className="absolute bottom-2 right-2 text-[10px] text-slate-600">
        Tip: Drag slider to scan, Click components for details
      </div>
    </div>
  );
};

export default SchematicDiagram;