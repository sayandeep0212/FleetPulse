import React from 'react';
import { Vehicle } from '@/types';
import { Activity, ShieldAlert, Cpu, Thermometer, Battery, Disc, Gauge, ArrowLeft } from 'lucide-react';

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
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-400">
        <p>No vehicle selected. Please select a vehicle from Fleet Overview.</p>
        <button
          onClick={onBack}
          className="mt-4 px-4 py-2 rounded-md bg-blue-600 text-white text-xs font-semibold"
        >
          Back to Overview
        </button>
      </div>
    );
  }

  const subsystems = [
    { name: 'Cooling Subsystem', score: vehicle.subsystems.cooling, icon: Thermometer, metric: `Slope: ${vehicle.features.coolant_slope_c_per_min || 0} °C/min | Res: ${vehicle.features.coolant_residual_c || 0} °C` },
    { name: 'Electrical & Battery', score: vehicle.subsystems.battery, icon: Battery, metric: `Slope: ${vehicle.features.battery_slope_v_per_min || 0} V/min` },
    { name: 'Tyre Pressures', score: vehicle.subsystems.tyres, icon: Disc, metric: `Mean: ${vehicle.features.mean_tyre_psi || 32} PSI` },
    { name: 'Braking System', score: vehicle.subsystems.brakes, icon: Disc, metric: `Pads & Rotor Thermal` },
    { name: 'Engine & Drivetrain', score: vehicle.subsystems.engine, icon: Gauge, metric: `Vibration RMS: ${vehicle.features.vibration_rms_g || 0.15} g` },
  ];

  return (
    <div className="space-y-6">
      {/* Top Bar with back button */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Fleet Overview</span>
        </button>
        <div className="flex items-center space-x-3">
          <span className="text-xs text-slate-400">Telemetry Timestamp: {vehicle.ts.slice(11, 19)} UTC</span>
          {vehicle.vehicle_id === 'TRK-007' && (
            <button
              onClick={() => onInjectCoolantFault('TRK-007')}
              className="px-3 py-1.5 rounded-md bg-red-600 hover:bg-red-500 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              Trigger Coolant Leak
            </button>
          )}
        </div>
      </div>

      {/* Vehicle Header & Key Gauges */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Overall Health Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col items-center justify-center text-center">
          <p className="text-xs font-semibold text-slate-400 mb-2">Overall Vehicle Health</p>
          <div className="relative w-36 h-36 flex items-center justify-center">
            {/* SVG circular progress */}
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="42"
                strokeWidth="10"
                className="stroke-slate-800"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="42"
                strokeWidth="10"
                strokeDasharray={264}
                strokeDashoffset={264 - (264 * vehicle.health_score) / 100}
                strokeLinecap="round"
                className={`transition-all duration-1000 ${
                  vehicle.health_score >= 80
                    ? 'stroke-emerald-500'
                    : vehicle.health_score >= 60
                    ? 'stroke-amber-500'
                    : 'stroke-red-500'
                }`}
                fill="transparent"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-3xl font-extrabold text-white">{vehicle.health_score}</span>
              <span className={`text-[10px] font-bold uppercase tracking-wider ${
                vehicle.status === 'OK' ? 'text-emerald-400' : vehicle.status === 'WATCH' ? 'text-yellow-400' : 'text-red-400'
              }`}>
                {vehicle.status}
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-400 mt-3 font-semibold">{vehicle.vehicle_id} – {vehicle.metadata?.make_model}</p>
        </div>

        {/* Specifications & Location */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Vehicle Profile</h4>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">Class:</span>
              <span className="text-slate-200 font-medium">{vehicle.metadata?.vehicle_type || 'Commercial Truck'}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">Model Year:</span>
              <span className="text-slate-200 font-medium">{vehicle.metadata?.model_year || 2023}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">Max Payload:</span>
              <span className="text-slate-200 font-medium">{vehicle.metadata?.max_payload_tons || 25} Tons</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">Current Speed:</span>
              <span className="text-slate-200 font-medium">{vehicle.speed_kmph} km/h</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">GPS Coordinates:</span>
              <span className="text-slate-200 font-mono text-[11px]">{vehicle.lat}, {vehicle.lon}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">OBD-II DTC Code:</span>
              <span className="font-mono font-bold text-amber-400">{vehicle.features?.vibration_rms_g && vehicle.features.vibration_rms_g > 0.3 ? 'P0300 (Cylinder Misfire)' : 'P0117 (Temp Sensor Normal)'}</span>
            </div>
          </div>
        </div>

        {/* Remaining Useful Life (RUL) Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">RUL Estimates (Condense Linear Extrapolation)</h4>
          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-slate-800/60 border border-slate-700/50">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-300 font-medium">Cooling Subsystem RUL:</span>
                {vehicle.rul_days.cooling ? (
                  <span className="px-2 py-0.5 rounded text-xs font-bold bg-red-500/20 text-red-400 border border-red-500/30">
                    {vehicle.rul_days.cooling} Simulated Days
                  </span>
                ) : (
                  <span className="text-xs text-emerald-400 font-medium">&gt; 30 Days (Nominal)</span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Extrapolated to 110°C critical ceiling</p>
            </div>

            <div className="p-3 rounded-lg bg-slate-800/60 border border-slate-700/50">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-300 font-medium">Battery Capacity RUL:</span>
                {vehicle.rul_days.battery ? (
                  <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                    {vehicle.rul_days.battery} Days
                  </span>
                ) : (
                  <span className="text-xs text-emerald-400 font-medium">&gt; 30 Days</span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Extrapolated to 11.2V cranking sag threshold</p>
            </div>
          </div>
        </div>
      </div>

      {/* Subsystem Health Progress Bars */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h4 className="text-sm font-semibold text-white mb-4">Subsystem Breakdown & Streaming Features</h4>
        <div className="space-y-4">
          {subsystems.map((sub) => {
            const Icon = sub.icon;
            const isDegraded = sub.score < 70;
            return (
              <div key={sub.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2">
                    <Icon className={`w-4 h-4 ${isDegraded ? 'text-red-400' : 'text-slate-400'}`} />
                    <span className="font-semibold text-slate-200">{sub.name}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="text-[11px] text-slate-400">{sub.metric}</span>
                    <span className={`font-bold font-mono ${isDegraded ? 'text-red-400' : 'text-emerald-400'}`}>
                      {sub.score}%
                    </span>
                  </div>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      sub.score >= 80 ? 'bg-emerald-500' : sub.score >= 60 ? 'bg-amber-500' : 'bg-red-500'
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
