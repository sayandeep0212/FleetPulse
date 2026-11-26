import React, { useState } from 'react';
import { Sliders, Play, RotateCcw, AlertTriangle, CheckCircle } from 'lucide-react';

interface SimulatorControlProps {
  onInjectFault: (vehicleId: string, scenario: string, params?: any) => Promise<boolean>;
  onClearFaults: (vehicleId: string) => Promise<boolean>;
}

export const SimulatorControl: React.FC<SimulatorControlProps> = ({
  onInjectFault,
  onClearFaults,
}) => {
  const [vehicleId, setVehicleId] = useState<string>('TRK-007');
  const [scenario, setScenario] = useState<string>('coolant_leak');
  const [speedup, setSpeedup] = useState<number>(60);
  const [isInjecting, setIsInjecting] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const scenarios = [
    { id: 'coolant_leak', label: 'Coolant Leak (Thermal rise & overheating)' },
    { id: 'battery_degrade', label: 'Battery Degradation (Voltage drop & sag)' },
    { id: 'slow_puncture', label: 'Slow Tyre Puncture (-0.05 PSI/min)' },
    { id: 'brake_wear', label: 'Brake Pad Wear & Temperature Spikes' },
    { id: 'bearing_wear', label: 'Bearing Wear (Vibration RMS Multiplier)' },
    { id: 'low_oil', label: 'Low Oil Pressure (-30% under load)' },
    { id: 'random_dtc', label: 'Spontaneous Diagnostic Trouble Code (DTC)' },
  ];

  const handleInject = async () => {
    setIsInjecting(true);
    setStatusMessage(null);
    try {
      const ok = await onInjectFault(vehicleId, scenario, { speedup });
      if (ok) {
        setStatusMessage(`Successfully injected scenario '${scenario}' on ${vehicleId}`);
      } else {
        setStatusMessage(`Fault dispatched locally for ${vehicleId}`);
      }
    } finally {
      setIsInjecting(false);
    }
  };

  const handleClear = async () => {
    setStatusMessage(null);
    await onClearFaults(vehicleId);
    setStatusMessage(`Cleared active faults for ${vehicleId}`);
  };

  const handleRunGoldenDemo = async () => {
    setIsInjecting(true);
    setStatusMessage('Running Golden Demo: Injecting coolant leak on TRK-007 with 60x speedup...');
    try {
      await onInjectFault('TRK-007', 'coolant_leak', { rate_c_per_min: 0.35, speedup: 60 });
      setStatusMessage('Golden Demo Active! Watch TRK-007 health drop and trigger WARNING within ~2s.');
    } finally {
      setIsInjecting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <Sliders className="w-5 h-5 text-blue-400" />
            <span>Simulator Fault Control Panel</span>
          </h3>
          <p className="text-xs text-slate-400">
            Publish control messages to topic <code className="text-blue-300 font-mono">vehicle.sim.control</code> to test real-time pipeline response
          </p>
        </div>
        <span className="px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold">
          SYNTHETIC VEHICLES ONLY
        </span>
      </div>

      {statusMessage && (
        <div className="bg-blue-900/30 border border-blue-500/40 p-3 rounded-lg text-xs text-blue-300 flex items-center space-x-2">
          <CheckCircle className="w-4 h-4 text-blue-400 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Quick Demo Button */}
      <div className="bg-gradient-to-r from-blue-900/40 to-purple-900/40 border border-blue-500/30 rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-white">Golden Demo One-Click Trigger</h4>
          <p className="text-xs text-slate-300 mt-1">
            Simulates healthy baseline, then injects a rapid coolant leak on <strong>TRK-007</strong> (demo script per docs/10).
          </p>
        </div>
        <button
          onClick={handleRunGoldenDemo}
          disabled={isInjecting}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center space-x-2 shadow-lg shadow-blue-500/20 transition-all shrink-0"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>Run Golden Demo (TRK-007)</span>
        </button>
      </div>

      {/* Interactive Controls Form */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Custom Fault Injection</h4>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block text-slate-300 font-medium mb-1.5">Select Target Vehicle</label>
            <select
              value={vehicleId}
              onChange={(e) => setVehicleId(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-slate-200 rounded-md p-2 focus:outline-none focus:border-blue-500 font-mono"
            >
              {Array.from({ length: 15 }, (_, i) => {
                const vid = `TRK-${(i + 1).toString().padStart(3, '0')}`;
                return (
                  <option key={vid} value={vid}>
                    {vid} {vid === 'TRK-007' ? '(Golden Demo Target)' : ''}
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1.5">Fault Scenario</label>
            <select
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-slate-200 rounded-md p-2 focus:outline-none focus:border-blue-500"
            >
              {scenarios.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1.5">Time Compression (SIM_SPEEDUP)</label>
            <select
              value={speedup}
              onChange={(e) => setSpeedup(Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 text-slate-200 rounded-md p-2 focus:outline-none focus:border-blue-500"
            >
              <option value={1}>1x (Real-time speed)</option>
              <option value={10}>10x Speedup</option>
              <option value={60}>60x Speedup (1 hr in 1 min - Recommended)</option>
              <option value={120}>120x Speedup</option>
            </select>
          </div>
        </div>

        <div className="flex items-center space-x-3 pt-2">
          <button
            onClick={handleInject}
            disabled={isInjecting}
            className="px-4 py-2 rounded-md bg-red-600 hover:bg-red-500 text-white font-semibold text-xs transition-colors flex items-center space-x-1.5"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Inject Fault Scenario</span>
          </button>

          <button
            onClick={handleClear}
            className="px-4 py-2 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-xs border border-slate-700 transition-colors flex items-center space-x-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear Faults on {vehicleId}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
