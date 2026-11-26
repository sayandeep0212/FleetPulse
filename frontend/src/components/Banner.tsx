import React from 'react';
import { AlertTriangle, Radio } from 'lucide-react';

export const Banner: React.FC<{ isStreaming: boolean }> = ({ isStreaming }) => {
  return (
    <div className="bg-amber-500/10 border-b border-amber-500/30 px-4 py-1.5 flex items-center justify-between text-xs text-amber-300">
      <div className="flex items-center space-x-2">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
        <span className="font-semibold tracking-wide uppercase">
          Simulated Data Only
        </span>
        <span className="text-amber-200/70 hidden sm:inline">
          – Synthetic vehicle physics & telemetry around Kolkata. No real vehicles or personal location history.
        </span>
      </div>
      <div className="flex items-center space-x-2">
        <span className="flex h-2 w-2 relative">
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${isStreaming ? 'bg-emerald-400 opacity-75' : 'bg-amber-400 opacity-75'}`}></span>
          <span className={`relative inline-flex rounded-full h-2 w-2 ${isStreaming ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
        </span>
        <span className="text-[11px] font-mono text-slate-300">
          {isStreaming ? 'Condense Backbone Active' : 'Standby / Local Mock'}
        </span>
      </div>
    </div>
  );
};
