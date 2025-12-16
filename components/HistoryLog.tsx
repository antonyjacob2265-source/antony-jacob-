import React from 'react';
import { ScanHistoryItem, ClassificationType } from '../types';

interface HistoryLogProps {
  history: ScanHistoryItem[];
  onSelect: (item: ScanHistoryItem) => void;
}

export const HistoryLog: React.FC<HistoryLogProps> = ({ history, onSelect }) => {
  if (history.length === 0) {
    return (
      <div className="text-center opacity-30 py-8 border border-sonar-green/20 rounded">
        NO DATA LOGGED
      </div>
    );
  }

  return (
    <div className="border border-sonar-green/30 rounded bg-sonar-bg/50 overflow-hidden">
      <div className="bg-sonar-green-dim/30 p-2 text-xs uppercase tracking-widest border-b border-sonar-green/30">
        Mission Log
      </div>
      <div className="max-h-64 overflow-y-auto">
        <table className="w-full text-xs text-left">
          <thead className="text-sonar-green/50 border-b border-sonar-green/10">
            <tr>
              <th className="p-2">Time</th>
              <th className="p-2">Type</th>
              <th className="p-2">Conf.</th>
            </tr>
          </thead>
          <tbody>
            {history.map((item) => (
              <tr 
                key={item.id} 
                onClick={() => onSelect(item)}
                className="hover:bg-sonar-green/10 cursor-pointer border-b border-sonar-green/5 transition-colors"
              >
                <td className="p-2 font-mono opacity-70">{item.timestamp}</td>
                <td className={`p-2 font-bold ${item.classification === ClassificationType.MINE ? 'text-sonar-red' : 'text-sonar-green'}`}>
                  {item.classification}
                </td>
                <td className="p-2 opacity-70">{Math.round(item.confidence)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};