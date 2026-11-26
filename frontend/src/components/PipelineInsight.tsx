import React, { useState } from 'react';
import { Vehicle } from '@/types';
import { Cpu, ArrowRight } from 'lucide-react';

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
          <h3 className="text-base font-semibold text-white flex items-center space-x-2">
            <Cpu className="w-4 h-4 text-zinc-400" />
            <span>Condense Pipeline Insight</span>
          </h3>
          <p className="text-xs text-zinc-400">
            Real-time side-by-side stream verification: Ingress telemetry topic vs. Condense scored egress
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <label className="text-xs text-zinc-400">Target Vehicle:</label>
          <select
            value={selectedVid}
            onChange={(e) => setSelectedVid(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 rounded-md px-3 py-1.5 focus:outline-none focus:border-zinc-500 font-mono transition-colors"
          >
            {vehicles.map((v) => (
              <option key={v.vehicle_id} value={v.vehicle_id}>
                {v.vehicle_id} ({v.status})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Stage flow banner */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center space-x-2 bg-zinc-950 px-3 py-1.5 rounded-lg border border-zinc-800">
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-400"></span>
            <span className="font-mono text-zinc-300">vehicle.telemetry.raw</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-zinc-500 hidden sm:inline" />
          <div className="bg-zinc-800/60 text-zinc-300 border border-zinc-700/60 px-3 py-1.5 rounded-lg">
            <span>Validation &amp; DLQ</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-zinc-500 hidden sm:inline" />
          <div className="bg-zinc-800/60 text-zinc-300 border border-zinc-700/60 px-3 py-1.5 rounded-lg">
            <span>Windowed Features</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-zinc-500 hidden sm:inline" />
          <div className="bg-zinc-800/60 text-zinc-300 border border-zinc-700/60 px-3 py-1.5 rounded-lg">
            <span>Scoring &amp; RUL</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-zinc-500 hidden sm:inline" />
          <div className="flex items-center space-x-2 bg-zinc-950 px-3 py-1.5 rounded-lg border border-zinc-800">
            <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
            <span className="font-mono text-zinc-300">vehicle.health.scored</span>
          </div>
        </div>
      </div>

      {/* Side-by-side JSON comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Raw Ingress */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden flex flex-col">
          <div className="bg-zinc-950 px-4 py-2.5 border-b border-zinc-800 flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-300">Raw Telemetry Ingress</span>
            <span className="text-[10px] font-mono text-zinc-500">vehicle.telemetry.raw</span>
          </div>
          <pre className="p-4 text-[11px] font-mono text-zinc-300 overflow-auto bg-zinc-950 flex-1 leading-relaxed">
            {JSON.stringify(rawSample, null, 2)}
          </pre>
        </div>

        {/* Transformed Egress */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden flex flex-col">
          <div className="bg-zinc-950 px-4 py-2.5 border-b border-zinc-800 flex items-center justify-between">
            <span className="text-xs font-semibold text-white">Condense Transformed Egress</span>
            <span className="text-[10px] font-mono text-zinc-500">vehicle.health.scored</span>
          </div>
          <pre className="p-4 text-[11px] font-mono text-zinc-200 overflow-auto bg-zinc-950 flex-1 leading-relaxed">
            {JSON.stringify(transformedSample, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
};
