import React, { useState } from 'react';
import { Sliders, Play, RotateCcw, CheckCircle } from 'lucide-react';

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
    { id: 'battery_degrade', label: 'Battery Degradation (Voltage sag under load)' },
    { id: 'slow_puncture', label: 'Slow Tyre Puncture (-0.05 PSI/min)' },
    { id: 'brake_wear', label: 'Brake Pad Wear & Temperature Spikes' },
    { id: 'bearing_wear', label: 'Bearing Wear (Vibration RMS Multiplier)' },
    { id: 'low_oil', label: 'Low Oil Pressure (-30% drop under RPM)' },
    { id: 'random_dtc', label: 'Spontaneous Diagnostic Trouble Code (DTC)' },
  ];

  const handleInject = async () => {
    setIsInjecting(true);
    setStatusMessage(null);
    try {
      const ok = await onInjectFault(vehicleId, scenario, { speedup });
      setStatusMessage(ok ? `Dispatched '${scenario}' on ${vehicleId}` : `Injected locally for ${vehicleId}`);
    } finally {
      setIsInjecting(false);
    }
  };

  const handleClear = async () => {
    setStatusMessage(null);
    await onClearFaults(vehicleId);
    setStatusMessage(`Cleared all faults on ${vehicleId}`);
  };

  const handleRunGoldenDemo = async () => {
    setIsInjecting(true);
    setStatusMessage('Running Golden Demo: Injecting coolant leak on TRK-007...');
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
          <h3 className="text-base font-semibold text-white">Simulator Fault Control Panel</h3>
          <p className="text-xs text-zinc-400">
            Publish control messages to topic <code className="text-zinc-200 font-mono">vehicle.sim.control</code> to test real-time pipeline response
          </p>
        </div>
        <span className="px-2.5 py-1 rounded bg-zinc-800 text-zinc-300 border border-zinc-700 text-xs font-semibold">
          SYNTHETIC VEHICLES ONLY
        </span>
      </div>

      {statusMessage && (
        <div className="bg-zinc-900 border border-zinc-700 p-3 rounded-lg text-xs text-zinc-200 flex items-center space-x-2">
          <CheckCircle className="w-4 h-4 text-white shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Golden Demo Trigger Banner */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-semibold text-white">Golden Demo One-Click Trigger</h4>
          <p className="text-xs text-zinc-400 mt-1">
            Simulates healthy baseline, then injects a rapid coolant leak on <strong>TRK-007</strong> (demo script per docs/10).
          </p>
        </div>
        {/* Standard White and Black Button */}
        <button
          onClick={handleRunGoldenDemo}
          disabled={isInjecting}
          className="px-4 py-2 rounded-lg bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs flex items-center space-x-2 shadow-sm transition-all shrink-0 cursor-pointer"
        >
          <Play className="w-3.5 h-3.5 fill-zinc-950" />
          <span>Run Golden Demo (TRK-007)</span>
        </button>
      </div>

      {/* Custom Fault Injection Form */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4">
        <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Custom Fault Parameters</h4>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block text-zinc-300 font-medium mb-1.5">Target Vehicle</label>
            <select
              value={vehicleId}
              onChange={(e) => setVehicleId(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-md p-2 focus:outline-none focus:border-zinc-500 font-mono transition-colors"
            >
              {Array.from({ length: 15 }, (_, i) => {
                const vid = `TRK-${(i + 1).toString().padStart(3, '0')}`;
                return (
                  <option key={vid} value={vid}>
                    {vid} {vid === 'TRK-007' ? '(Demo Target)' : ''}
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label className="block text-zinc-300 font-medium mb-1.5">Fault Scenario</label>
            <select
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-md p-2 focus:outline-none focus:border-zinc-500 transition-colors"
            >
              {scenarios.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-zinc-300 font-medium mb-1.5">Time Compression (Speedup)</label>
            <select
              value={speedup}
              onChange={(e) => setSpeedup(Number(e.target.value))}
              className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-md p-2 focus:outline-none focus:border-zinc-500 transition-colors"
            >
              <option value={1}>1x (Real-time speed)</option>
              <option value={10}>10x Speedup</option>
              <option value={60}>60x Speedup (1 hr in 1 min - Recommended)</option>
              <option value={120}>120x Speedup</option>
            </select>
          </div>
        </div>

        <div className="flex items-center space-x-3 pt-2">
          {/* Standard White and Black Button */}
          <button
            onClick={handleInject}
            disabled={isInjecting}
            className="px-4 py-2 rounded-lg bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs shadow-sm transition-colors cursor-pointer flex items-center space-x-1.5"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Inject Fault Scenario</span>
          </button>

          <button
            onClick={handleClear}
            className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium text-xs border border-zinc-700 transition-colors cursor-pointer flex items-center space-x-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset {vehicleId}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
