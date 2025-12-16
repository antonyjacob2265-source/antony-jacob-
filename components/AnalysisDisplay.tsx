import React from 'react';
import { AnalysisResult, ClassificationType } from '../types';

interface AnalysisDisplayProps {
  result: AnalysisResult;
}

export const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ result }) => {
  const isMine = result.classification === ClassificationType.MINE;
  const borderColor = isMine ? 'border-sonar-red' : 'border-sonar-green';
  const textColor = isMine ? 'text-sonar-red' : 'text-sonar-green';
  const bgColor = isMine ? 'bg-sonar-red-dim/20' : 'bg-sonar-green-dim/20';

  return (
    <div className={`border-2 ${borderColor} ${bgColor} p-6 rounded-lg shadow-lg backdrop-blur-sm transition-all duration-500`}>
      <div className="flex justify-between items-start border-b border-opacity-30 border-current pb-4 mb-4">
        <div>
          <h2 className="text-sm opacity-70 tracking-widest uppercase">Target Classification</h2>
          <div className={`text-4xl font-bold tracking-tighter ${textColor} drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]`}>
            {result.classification}
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-sm opacity-70 tracking-widest uppercase">Confidence</h2>
          <div className="text-3xl font-bold">{result.confidence.toFixed(1)}%</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <h3 className="text-xs uppercase tracking-widest opacity-60 mb-1">Material Composition</h3>
            <p className="text-lg leading-tight">{result.materialAssessment}</p>
          </div>
          <div>
            <h3 className="text-xs uppercase tracking-widest opacity-60 mb-1">Tactical Recommendation</h3>
            <div className={`inline-block px-3 py-1 border ${borderColor} ${isMine ? 'bg-red-900/50' : 'bg-green-900/50'} font-bold`}>
               {result.tacticalAction}
            </div>
          </div>
        </div>

        <div>
           <h3 className="text-xs uppercase tracking-widest opacity-60 mb-1">AI Reasoning</h3>
           <p className="text-sm leading-relaxed opacity-90 font-light border-l-2 border-current pl-3">
             "{result.reasoning}"
           </p>
        </div>
      </div>
      
      <div className="mt-4 flex justify-between text-[10px] opacity-40 uppercase tracking-widest">
        <span>SYS.TIMESTAMP: {result.timestamp}</span>
        <span>MOD: GEMINI-2.5-FLASH</span>
      </div>
    </div>
  );
};