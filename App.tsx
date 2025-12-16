import React, { useState, useRef } from 'react';
import { SonarRadar } from './components/SonarRadar';
import { AnalysisDisplay } from './components/AnalysisDisplay';
import { HistoryLog } from './components/HistoryLog';
import { SystemManual } from './components/SystemManual';
import { CameraCapture } from './components/CameraCapture';
import { analyzeUnderwaterImage } from './services/geminiService';
import { SonarState, ScanHistoryItem } from './types';

const INITIAL_STATE: SonarState = {
  isScanning: false,
  currentImage: null,
  result: null,
  history: [],
  error: null,
};

const App: React.FC = () => {
  const [state, setState] = useState<SonarState>(INITIAL_STATE);
  const [isManualOpen, setIsManualOpen] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      const base64Data = base64.split(',')[1];
      
      setState(prev => ({
        ...prev,
        currentImage: base64,
        isScanning: true,
        error: null,
        result: null
      }));

      performAnalysis(base64Data, base64);
    };
    reader.readAsDataURL(file);
  };

  const handleCameraCapture = (base64: string) => {
    // base64 includes data:image/jpeg;base64, prefix
    const base64Data = base64.split(',')[1];
    
    setIsCameraOpen(false);
    
    setState(prev => ({
      ...prev,
      currentImage: base64,
      isScanning: true,
      error: null,
      result: null
    }));

    performAnalysis(base64Data, base64);
  };

  // Generates a synthetic sonar image locally to avoid CORS/Network errors
  const generateSyntheticSample = (type: 'MINE' | 'ROCK'): string => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    // Background (Deep Sea Turbidity)
    const gradient = ctx.createRadialGradient(256, 256, 0, 256, 256, 360);
    gradient.addColorStop(0, '#002b36');
    gradient.addColorStop(1, '#000508');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 512);

    // Add Particulate Noise (Marine Snow)
    for (let i = 0; i < 800; i++) {
      ctx.fillStyle = `rgba(0, 255, 157, ${Math.random() * 0.1})`;
      const size = Math.random() * 2;
      ctx.fillRect(Math.random() * 512, Math.random() * 512, size, size);
    }

    const centerX = 256;
    const centerY = 256;

    ctx.save();
    // Add some random rotation for variety
    ctx.translate(centerX, centerY);
    ctx.rotate((Math.random() * 360 * Math.PI) / 180);
    ctx.translate(-centerX, -centerY);

    if (type === 'MINE') {
      // Draw Naval Mine (Round with Hertz Horns)
      
      // Horns
      ctx.fillStyle = '#0f1416';
      for (let i = 0; i < 8; i++) {
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate((i * 45 * Math.PI) / 180);
        ctx.fillRect(-8, -130, 16, 40); // Spike
        ctx.restore();
      }

      // Body
      ctx.beginPath();
      ctx.arc(centerX, centerY, 100, 0, Math.PI * 2);
      ctx.fillStyle = '#1a2326';
      ctx.fill();
      
      // Metallic Shading
      const shine = ctx.createRadialGradient(centerX - 40, centerY - 40, 5, centerX, centerY, 100);
      shine.addColorStop(0, 'rgba(255,255,255,0.05)');
      shine.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = shine;
      ctx.fill();
      
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2;
      ctx.stroke();

    } else {
      // Draw Rock (Irregular Polygon) - Made lighter and more irregular
      ctx.fillStyle = '#3a4445'; // Lighter grey
      ctx.beginPath();
      
      // Create a more random jagged shape
      const points = 8;
      const radius = 100;
      for (let i = 0; i < points; i++) {
        const angle = (i / points) * Math.PI * 2;
        // Randomize radius heavily for irregularity
        const r = radius + (Math.random() * 60 - 30);
        const x = centerX + Math.cos(angle) * r;
        const y = centerY + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();

      // Texture/Cracks
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(centerX - 30, centerY - 50);
      ctx.lineTo(centerX + 20, centerY + 20);
      ctx.lineTo(centerX - 10, centerY + 80);
      ctx.stroke();
    }
    ctx.restore();

    // Scanlines Overlay
    ctx.fillStyle = 'rgba(0, 255, 157, 0.02)';
    for(let i=0; i<512; i+=4) {
      ctx.fillRect(0, i, 512, 1);
    }

    return canvas.toDataURL('image/jpeg', 0.9);
  };

  const handleTestSample = (type: 'MINE' | 'ROCK') => {
    try {
      const base64 = generateSyntheticSample(type);
      const base64Data = base64.split(',')[1];

      setState(prev => ({
        ...prev,
        currentImage: base64,
        isScanning: true,
        error: null,
        result: null
      }));

      performAnalysis(base64Data, base64);
    } catch (err) {
      setState(prev => ({
        ...prev,
        isScanning: false,
        error: "Simulation generation failed."
      }));
    }
  };

  const performAnalysis = async (base64Data: string, fullBase64: string) => {
    try {
      const result = await analyzeUnderwaterImage(base64Data);
      
      const newHistoryItem: ScanHistoryItem = {
        ...result,
        id: Date.now().toString(),
        thumbnailBase64: fullBase64,
      };

      setState(prev => ({
        ...prev,
        isScanning: false,
        result: result,
        history: [newHistoryItem, ...prev.history].slice(0, 10),
      }));

    } catch (error) {
      setState(prev => ({
        ...prev,
        isScanning: false,
        error: error instanceof Error ? error.message : "Unknown error occurred"
      }));
    }
  };

  const loadHistoryItem = (item: ScanHistoryItem) => {
    setState(prev => ({
      ...prev,
      currentImage: item.thumbnailBase64,
      result: item,
      error: null
    }));
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-sonar-bg text-sonar-green selection:bg-sonar-green selection:text-sonar-bg flex flex-col items-center py-8 px-4 font-mono">
      
      <SystemManual isOpen={isManualOpen} onClose={() => setIsManualOpen(false)} />
      
      {isCameraOpen && (
        <CameraCapture onCapture={handleCameraCapture} onClose={() => setIsCameraOpen(false)} />
      )}

      {/* Header */}
      <header className="w-full max-w-5xl flex justify-between items-end border-b-2 border-sonar-green/30 pb-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-[0.2em] drop-shadow-[0_0_10px_rgba(0,255,157,0.5)]">SONAR.AI</h1>
          <p className="text-xs text-sonar-blue mt-1 opacity-70">AUTONOMOUS UNDERWATER THREAT DETECTION</p>
        </div>
        <div className="flex gap-6 text-right items-end">
           <button 
             onClick={() => setIsManualOpen(true)}
             className="text-xs border border-sonar-green/30 px-3 py-1 hover:bg-sonar-green/10 transition-colors uppercase tracking-widest"
           >
             [ SYS.MANUAL ]
           </button>
           <div className="hidden sm:block">
            <div className="text-xs opacity-50">SYS.STATUS</div>
            <div className="text-sonar-green font-bold animate-pulse">ONLINE</div>
          </div>
        </div>
      </header>

      <main className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Visuals & Control */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Radar / Image View */}
          <div className="relative aspect-square border border-sonar-green/30 bg-black/40 rounded-lg overflow-hidden flex items-center justify-center shadow-[0_0_30px_rgba(0,0,0,0.5)_inset]">
            <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,255,157,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,157,0.05)_1px,transparent_1px)] bg-[size:20px_20px]"></div>
            
            {state.currentImage ? (
              <>
                <img 
                  src={state.currentImage} 
                  alt="Sonar Feed" 
                  className={`max-w-full max-h-full object-contain z-10 filter ${state.isScanning ? 'brightness-150 contrast-125 sepia hue-rotate-90 blur-[1px]' : 'sepia opacity-90'}`}
                />
                {state.isScanning && (
                   <div className="absolute inset-0 bg-gradient-to-b from-transparent via-sonar-green/20 to-transparent z-20 animate-scan h-[200%]" style={{ animationDuration: '2s', top: '-50%' }}></div>
                )}
              </>
            ) : (
              <SonarRadar isScanning={state.isScanning} />
            )}
            
            <div className="absolute top-2 left-2 text-[10px] text-sonar-green opacity-70">CAM_01 [LIVE]</div>
            <div className="absolute bottom-2 right-2 text-[10px] text-sonar-green opacity-70">ISO 12800</div>
          </div>

          {/* Test Data Controls */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button 
               onClick={() => handleTestSample('MINE')}
               disabled={state.isScanning}
               className="border border-sonar-red/50 text-sonar-red/80 hover:bg-sonar-red/10 py-2 px-2 transition-colors uppercase tracking-wider text-center disabled:opacity-30"
            >
              Simulate: MINE
            </button>
            <button 
               onClick={() => handleTestSample('ROCK')}
               disabled={state.isScanning}
               className="border border-sonar-green/50 text-sonar-green/80 hover:bg-sonar-green/10 py-2 px-2 transition-colors uppercase tracking-wider text-center disabled:opacity-30"
            >
              Simulate: ROCK
            </button>
          </div>

          {/* Main Controls */}
          <div className="flex gap-2">
            <button 
              onClick={() => setIsCameraOpen(true)}
              disabled={state.isScanning}
              className={`flex-1 py-4 border border-sonar-green hover:bg-sonar-green/10 transition-all uppercase tracking-widest font-bold text-xs ${state.isScanning ? 'opacity-50' : ''}`}
            >
              Optical Feed
            </button>
             <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden" 
              accept="image/*"
            />
            <button 
              onClick={triggerFileInput}
              disabled={state.isScanning}
              className={`flex-1 py-4 border-2 border-dashed border-sonar-green hover:bg-sonar-green/10 transition-all uppercase tracking-widest font-bold text-xs ${state.isScanning ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              Upload Data
            </button>
            <button 
              onClick={() => setState(INITIAL_STATE)}
              className="px-3 border border-sonar-green/30 hover:bg-sonar-red/20 hover:border-sonar-red hover:text-sonar-red transition-colors"
              title="Reset System"
            >
              RST
            </button>
          </div>

          <HistoryLog history={state.history} onSelect={loadHistoryItem} />
        </div>

        {/* Right Column: Analysis & Data */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {state.error && (
            <div className="border border-sonar-red bg-sonar-red-dim/50 text-sonar-red p-4 rounded animate-pulse">
              <strong className="block text-sm uppercase tracking-wider mb-1">Alert</strong>
              {state.error}
            </div>
          )}

          {!state.result && !state.isScanning && !state.error && (
            <div className="h-full flex flex-col items-center justify-center border border-sonar-green/10 rounded-lg p-12 text-center opacity-50">
              <div className="text-6xl mb-4">⚓</div>
              <h2 className="text-xl font-bold tracking-widest">SYSTEM IDLE</h2>
              <p className="mt-2 text-sm max-w-md">
                Upload visual data from sonar or optical sensors to initiate identification protocol. 
                Use "Simulate" buttons to test standard threat profiles.
              </p>
            </div>
          )}

          {state.isScanning && (
            <div className="h-full flex flex-col items-center justify-center p-12 text-center">
              <div className="w-full max-w-md mb-4">
                 <div className="h-2 bg-sonar-green-dim rounded-full overflow-hidden">
                    <div className="h-full bg-sonar-green animate-[width_2s_ease-in-out_infinite] w-full origin-left"></div>
                 </div>
              </div>
              <div className="font-mono text-xl animate-pulse">ANALYZING SIGNATURE...</div>
              <div className="text-xs opacity-50 mt-2">COMPARING AGAINST NAVAL DATABASE</div>
            </div>
          )}

          {state.result && (
            <AnalysisDisplay result={state.result} />
          )}

          {/* Decorative Footer Data */}
          <div className="mt-auto grid grid-cols-3 gap-4 text-[10px] opacity-30 uppercase border-t border-sonar-green/20 pt-4">
             <div>
                <span className="block mb-1">LATITUDE</span>
                34.0522° N
             </div>
             <div>
                <span className="block mb-1">LONGITUDE</span>
                118.2437° W
             </div>
             <div>
                <span className="block mb-1">DEPTH</span>
                -420.5 M
             </div>
          </div>
        </div>

      </main>
    </div>
  );
};

export default App;