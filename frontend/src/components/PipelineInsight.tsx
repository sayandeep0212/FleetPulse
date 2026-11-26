import React, { useState } from 'react';
import { Vehicle } from '@/types';
import { Cpu, ArrowRight, Zap, RefreshCw } from 'lucide-react';

interface PipelineInsightProps {
  vehicles: Vehicle[];
}

export const PipelineInsight: React.FC<PipelineInsightProps> = ({ vehicles }) => {
  const [selectedVid, setSelectedVid] = useState<string>('TRK-007');

  const selectedVehicle = vehicles.find((v) => v.vehicle_id === selectedVid) || vehicles[0];

  const rawSample = {
    vehicle_id: selectedVehicle?.vehicle_id,
    ts: selectedVehicle?.ts,
    lat: selectedVehicle?.lat,
    lon: selectedVehicle?.lon,
    speed_kmph: selectedVehicle?.speed_kmph,
    rpm: 1850,
    engine_load_pct: 62.0,
    coolant_temp_c: (selectedVehicle?.features?.coolant_residual_c || 0) + 85.0,
    oil_pressure_psi: 42.0,
    battery_v: 13.6,
    vibration_g: 0.22,
    tyre_psi: { fl: 32.1, fr: 32.0, rl: 31.8, rr: 32.2 },
    brake_pad_mm: 7.4,
    brake_temp_c: 160.0,
    odometer_km: 84210.5,
    dtc: null,
    sim: true,
  };

  const transformedSample = {
    vehicle_id: selectedVehicle?.vehicle_id,
    ts: selectedVehicle?.ts,
    health_score: selectedVehicle?.health_score,
    subsystems: selectedVehicle?.subsystems,
    status: selectedVehicle?.status,
    rul_days: selectedVehicle?.rul_days,
    features: selectedVehicle?.features,
    metadata: selectedVehicle?.metadata,
    sim: true,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <Cpu className="w-5 h-5 text-purple-400" />
            <span>Condense Pipeline Insight (Streaming Backbone)</span>
          </h3>
          <p className="text-xs text-slate-400">
            Real-time side-by-side verification: Kafka raw ingestion topic vs. Condense scored egress topic
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <label className="text-xs text-slate-400">Target Vehicle:</label>
          <select
            value={selectedVid}
            onChange={(e) => setSelectedVid(e.target.value)}
            className="bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-md px-3 py-1.5 focus:outline-none focus:border-purple-500 font-mono"
          >
            {vehicles.map((v) => (
              <option key={v.vehicle_id} value={v.vehicle_id}>
                {v.vehicle_id} ({v.status})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Stage Flow Indicator */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center space-x-2 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
            <span className="font-mono text-slate-300">vehicle.telemetry.raw</span>
          </div>
          <ArrowRight className="w-4 h-4 text-purple-400 hidden sm:inline" />
          <div className="flex items-center space-x-1.5 bg-purple-500/10 text-purple-300 border border-purple-500/20 px-3 py-1.5 rounded-lg">
            <span>Validate & Enrich</span>
          </div>
          <ArrowRight className="w-4 h-4 text-purple-400 hidden sm:inline" />
          <div className="flex items-center space-x-1.5 bg-purple-500/10 text-purple-300 border border-purple-500/20 px-3 py-1.5 rounded-lg">
            <span>Windowed Features (EWMA, Slope, RMS)</span>
          </div>
          <ArrowRight className="w-4 h-4 text-purple-400 hidden sm:inline" />
          <div className="flex items-center space-x-1.5 bg-purple-500/10 text-purple-300 border border-purple-500/20 px-3 py-1.5 rounded-lg">
            <span>Scoring & RUL</span>
          </div>
          <ArrowRight className="w-4 h-4 text-purple-400 hidden sm:inline" />
          <div className="flex items-center space-x-2 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="font-mono text-slate-300">vehicle.health.scored</span>
          </div>
        </div>
      </div>

      {/* Side by side JSON viewer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left: Raw Ingress Message */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col">
          <div className="bg-slate-800/60 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-400 flex items-center space-x-1.5">
              <span>Raw Telemetry Ingress</span>
              <span className="text-[10px] text-slate-400 font-mono">(vehicle.telemetry.raw)</span>
            </span>
            <span className="text-[10px] bg-blue-500/10 text-blue-300 px-2 py-0.5 rounded border border-blue-500/20">
              15 msgs/s
            </span>
          </div>
          <pre className="p-4 text-[11px] font-mono text-slate-300 overflow-auto bg-slate-950 flex-1 leading-relaxed">
            {JSON.stringify(rawSample, null, 2)}
          </pre>
        </div>

        {/* Right: Transformed Egress Message */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col">
          <div className="bg-slate-800/60 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-400 flex items-center space-x-1.5">
              <span>Condense Transformed Egress</span>
              <span className="text-[10px] text-slate-400 font-mono">(vehicle.health.scored)</span>
            </span>
            <span className="text-[10px] bg-emerald-500/10 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/20">
              Scored + RUL + Features
            </span>
          </div>
          <pre className="p-4 text-[11px] font-mono text-emerald-300/90 overflow-auto bg-slate-950 flex-1 leading-relaxed">
            {JSON.stringify(transformedSample, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
};
