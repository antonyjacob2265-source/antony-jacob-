import React from 'react';

interface SystemManualProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SystemManual: React.FC<SystemManualProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-sonar-bg border border-sonar-green shadow-[0_0_50px_rgba(0,255,157,0.1)] flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-sonar-green/30 bg-sonar-green-dim/10">
          <h2 className="text-xl font-bold tracking-widest text-sonar-green">SYSTEM ARCHITECTURE v1.0</h2>
          <button 
            onClick={onClose}
            className="text-sonar-red hover:bg-sonar-red/20 px-2 py-1 rounded transition-colors text-xs font-bold border border-transparent hover:border-sonar-red"
          >
            [CLOSE TERMINAL]
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm text-sonar-green/80 font-light">
          
          <section>
            <h3 className="text-sonar-blue font-bold uppercase tracking-wider mb-2 border-b border-sonar-blue/20 pb-1">1. Objective</h3>
            <p>
              To automate the classification of underwater objects, specifically differentiating between <span className="text-white font-bold">Naval Mines</span> (hostile) and <span className="text-white font-bold">Sea Rocks/Debris</span> (benign) using computer vision.
            </p>
          </section>

          <section>
            <h3 className="text-sonar-blue font-bold uppercase tracking-wider mb-2 border-b border-sonar-blue/20 pb-1">2. Data Pipeline</h3>
            <ul className="list-disc pl-5 space-y-2 marker:text-sonar-green">
              <li>
                <strong className="text-sonar-green">Input Acquisition:</strong> The system accepts sonar or optical imagery via file upload or test protocols (Base64 encoding).
              </li>
              <li>
                <strong className="text-sonar-green">Secure Transmission:</strong> The image data is transmitted securely to the Neural Processing Unit (Gemini API).
              </li>
            </ul>
          </section>

          <section>
            <h3 className="text-sonar-blue font-bold uppercase tracking-wider mb-2 border-b border-sonar-blue/20 pb-1">3. Neural Analysis (Gemini 2.5 Flash)</h3>
            <p className="mb-2">
              The core engine utilizes the <span className="text-white">Gemini 2.5 Flash</span> model. It analyzes visual features such as:
            </p>
            <div className="grid grid-cols-2 gap-4 text-xs border border-sonar-green/20 p-3 bg-black/20">
              <div>
                <strong className="block text-sonar-red mb-1">MINE INDICATORS</strong>
                <ul className="list-disc pl-4 opacity-70">
                  <li>Perfect symmetry</li>
                  <li>Man-made geometric shapes (spheres, cylinders)</li>
                  <li>Protruding spikes (Hertz horns)</li>
                  <li>Smooth, manufactured textures</li>
                </ul>
              </div>
              <div>
                <strong className="block text-sonar-green mb-1">ROCK INDICATORS</strong>
                <ul className="list-disc pl-4 opacity-70">
                  <li>Irregular, organic asymmetry</li>
                  <li>Rough, weathered textures</li>
                  <li>Marine growth (algae, coral)</li>
                  <li>Random jagged edges</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-sonar-blue font-bold uppercase tracking-wider mb-2 border-b border-sonar-blue/20 pb-1">4. Tactical Output</h3>
            <p>
              The AI returns a structured JSON payload containing the Classification, Confidence Score (0-100%), Material Assessment, and specific Tactical Advice for the vessel commander.
            </p>
          </section>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-sonar-green/30 bg-sonar-green-dim/10 text-[10px] opacity-50 text-center uppercase">
          Classified // For Authorized Eyes Only
        </div>

      </div>
    </div>
  );
};