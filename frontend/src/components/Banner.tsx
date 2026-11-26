import React from 'react';
import { AlertCircle, Radio } from 'lucide-react';

export const Banner: React.FC<{ isStreaming: boolean }> = ({ isStreaming }) => {
  return (
    <div className="bg-zinc-900 border-b border-zinc-800 px-4 py-2 flex items-center justify-between text-xs text-zinc-300">
      <div className="flex items-center space-x-2">
        <span className="px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-[10px] font-mono uppercase tracking-wider text-zinc-200 font-semibold">
          SIMULATED
        </span>
        <span className="text-zinc-400 hidden sm:inline">
          Synthetic vehicle telemetry around Kolkata &bull; Strict sandbox mode &bull; No personal location data
        </span>
      </div>
      <div className="flex items-center space-x-2">
        <span className="flex h-2 w-2 relative">
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isStreaming ? 'bg-emerald-400' : 'bg-zinc-500'}`}></span>
          <span className={`relative inline-flex rounded-full h-2 w-2 ${isStreaming ? 'bg-emerald-500' : 'bg-zinc-500'}`}></span>
        </span>
        <span className="text-[11px] font-medium text-zinc-300">
          {isStreaming ? 'Condense Streaming Live' : 'Local Standby'}
        </span>
      </div>
    </div>
  );
};
