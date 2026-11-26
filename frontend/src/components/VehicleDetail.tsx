import React from 'react';
import { Vehicle } from '@/types';
import { ArrowLeft, Thermometer, Battery, Disc, Gauge, ShieldAlert, Zap } from 'lucide-react';

interface VehicleDetailProps {
  vehicle: Vehicle | null;
  onBack: () => void;
  onInjectCoolantFault: (vid: string) => void;
}

export const VehicleDetail: React.FC<VehicleDetailProps> = ({
  vehicle,
  onBack,
  onInjectCoolantFault,
}) => {
  if (!vehicle) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 text-center text-zinc-400">
        <p className="text-sm">No vehicle selected. Please select a vehicle from Fleet Overview.</p>
        <button
          onClick={onBack}
          className="mt-4 px-4 py-2 rounded-lg bg-white text-zinc-950 font-semibold text-xs hover:bg-zinc-200 transition-colors"
        >
          Back to Overview
        </button>
      </div>
    );
  }

  const subsystems = [
    { name: 'Cooling Subsystem', score: vehicle.subsystems.cooling, icon: Thermometer, metric: `Slope: ${vehicle.features.coolant_slope_c_per_min || 0} °C/min | Residual: ${vehicle.features.coolant_residual_c || 0} °C` },
    { name: 'Battery & Electrical', score: vehicle.subsystems.battery, icon: Battery, metric: `Slope: ${vehicle.features.battery_slope_v_per_min || 0} V/min` },
    { name: 'Tyre Pressure Balance', score: vehicle.subsystems.tyres, icon: Disc, metric: `Mean: ${vehicle.features.mean_tyre_psi || 32} PSI` },
    { name: 'Brake Wear & Thermal', score: vehicle.subsystems.brakes, icon: Disc, metric: `Rotor temp & pad thickness` },
    { name: 'Engine & Vibration', score: vehicle.subsystems.engine, icon: Gauge, metric: `Vibration RMS: ${vehicle.features.vibration_rms_g || 0.15} g` },
  ];

  return (
    <div className="space-y-6">
      {/* Top action bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white text-xs font-medium flex items-center space-x-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Fleet</span>
        </button>
        <div className="flex items-center space-x-3">
          <span className="text-xs text-zinc-400 font-mono">Timestamp: {vehicle.ts.slice(11, 19)} UTC</span>
          {vehicle.vehicle_id === 'TRK-007' && (
            <button
              onClick={() => onInjectCoolantFault('TRK-007')}
              className="px-3 py-1.5 rounded-lg bg-white text-zinc-950 hover:bg-zinc-200 font-semibold text-xs shadow-sm transition-colors"
            >
              Simulate Coolant Leak
            </button>
          )}
        </div>
      </div>

      {/* Primary specs row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Health Gauge */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col items-center justify-center text-center">
          <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">Overall Health Score</span>
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="42"
                strokeWidth="8"
                className="stroke-zinc-800"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="42"
                strokeWidth="8"
                strokeDasharray={264}
                strokeDashoffset={264 - (264 * vehicle.health_score) / 100}
                strokeLinecap="round"
                className={`transition-all duration-700 ${
                  vehicle.health_score >= 80
                    ? 'stroke-zinc-100'
                    : vehicle.health_score >= 60
                    ? 'stroke-amber-400'
                    : 'stroke-red-500'
                }`}
                fill="transparent"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-3xl font-extrabold text-white">{vehicle.health_score}</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                {vehicle.status}
              </span>
            </div>
          </div>
          <p className="text-xs font-semibold text-white mt-3">{vehicle.vehicle_id} &bull; {vehicle.metadata?.make_model}</p>
        </div>

        {/* Specifications */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">Vehicle Details</h4>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1.5 border-b border-zinc-800/80">
              <span className="text-zinc-400">Class:</span>
              <span className="text-zinc-200 font-medium">{vehicle.metadata?.vehicle_type || 'Commercial Truck'}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-zinc-800/80">
              <span className="text-zinc-400">Year:</span>
              <span className="text-zinc-200 font-medium">{vehicle.metadata?.model_year || 2023}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-zinc-800/80">
              <span className="text-zinc-400">Max Payload:</span>
              <span className="text-zinc-200 font-medium">{vehicle.metadata?.max_payload_tons || 25} Tons</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-zinc-800/80">
              <span className="text-zinc-400">Operating Speed:</span>
              <span className="text-zinc-200 font-medium">{vehicle.speed_kmph} km/h</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-zinc-400">OBD-II Code:</span>
              <span className="font-mono text-zinc-300 font-semibold">{vehicle.dtc || 'Normal (No DTC)'}</span>
            </div>
          </div>
        </div>

        {/* Remaining Useful Life */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">RUL Estimates (Extrapolation)</h4>
          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">Cooling Subsystem RUL:</span>
                {vehicle.rul_days.cooling ? (
                  <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-400 text-zinc-950">
                    {vehicle.rul_days.cooling} Simulated Days
                  </span>
                ) : (
                  <span className="text-xs text-zinc-300 font-semibold">&gt; 30 Days</span>
                )}
              </div>
              <p className="text-[11px] text-zinc-500 mt-1">Extrapolated to 110°C thermal limit</p>
            </div>

            <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">Battery Subsystem RUL:</span>
                {vehicle.rul_days.battery ? (
                  <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-400 text-zinc-950">
                    {vehicle.rul_days.battery} Days
                  </span>
                ) : (
                  <span className="text-xs text-zinc-300 font-semibold">&gt; 30 Days</span>
                )}
              </div>
              <p className="text-[11px] text-zinc-500 mt-1">Extrapolated to 11.2V cranking sag limit</p>
            </div>
          </div>
        </div>
      </div>

      {/* Subsystem Health Progress Bars */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
        <h4 className="text-sm font-semibold text-white mb-4">Subsystem Decomposition</h4>
        <div className="space-y-4">
          {subsystems.map((sub) => {
            const Icon = sub.icon;
            const isDegraded = sub.score < 70;
            return (
              <div key={sub.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2">
                    <Icon className="w-4 h-4 text-zinc-400" />
                    <span className="font-semibold text-zinc-200">{sub.name}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="text-[11px] text-zinc-400">{sub.metric}</span>
                    <span className={`font-bold font-mono ${isDegraded ? 'text-amber-400' : 'text-zinc-200'}`}>
                      {sub.score}%
                    </span>
                  </div>
                </div>
                <div className="w-full bg-zinc-950 h-2 rounded-full overflow-hidden border border-zinc-800">
                  <div
                    className={`h-full transition-all duration-500 ${
                      sub.score >= 80 ? 'bg-zinc-200' : sub.score >= 60 ? 'bg-amber-400' : 'bg-red-400'
                    }`}
                    style={{ width: `${sub.score}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
