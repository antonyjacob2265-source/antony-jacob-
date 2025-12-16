import React from 'react';

interface SonarRadarProps {
  isScanning: boolean;
}

export const SonarRadar: React.FC<SonarRadarProps> = ({ isScanning }) => {
  return (
    <div className="relative w-64 h-64 mx-auto mb-8 flex items-center justify-center">
      {/* Outer Rim */}
      <div className="absolute inset-0 rounded-full border-4 border-sonar-green opacity-30 shadow-[0_0_20px_rgba(0,255,157,0.2)]"></div>
      
      {/* Inner Rings */}
      <div className="absolute inset-4 rounded-full border border-sonar-green opacity-20"></div>
      <div className="absolute inset-12 rounded-full border border-sonar-green opacity-20"></div>
      <div className="absolute inset-24 rounded-full border border-sonar-green opacity-20"></div>
      
      {/* Crosshairs */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-full h-0.5 bg-sonar-green opacity-20"></div>
        <div className="h-full w-0.5 bg-sonar-green opacity-20 absolute"></div>
      </div>

      {/* Scanning Line */}
      {isScanning && (
        <div className="absolute inset-0 rounded-full overflow-hidden animate-scan origin-center">
          <div className="w-1/2 h-1/2 bg-gradient-to-tl from-sonar-green/50 to-transparent absolute top-0 right-0 transform origin-bottom-left rotate-0 filter blur-sm"></div>
        </div>
      )}

      {/* Center Dot */}
      <div className={`w-3 h-3 rounded-full bg-sonar-green shadow-[0_0_10px_#00ff9d] z-10 ${isScanning ? 'animate-pulse' : ''}`}></div>
      
      {/* Labels */}
      <span className="absolute top-2 text-[10px] text-sonar-green opacity-50">N 0°</span>
      <span className="absolute bottom-2 text-[10px] text-sonar-green opacity-50">S 180°</span>
      <span className="absolute left-2 text-[10px] text-sonar-green opacity-50">W 270°</span>
      <span className="absolute right-2 text-[10px] text-sonar-green opacity-50">E 90°</span>
    </div>
  );
};