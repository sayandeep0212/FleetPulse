import React, { useState } from 'react';
import { Vehicle, LatencyStats } from '@/types';
import { Search, ArrowUpRight, Activity, ShieldCheck, Clock, Zap, Gauge } from 'lucide-react';

interface FleetOverviewProps {
  vehicles: Vehicle[];
  onSelectVehicle: (vid: string) => void;
  latencyStats: LatencyStats;
}

export const FleetOverview: React.FC<FleetOverviewProps> = ({
  vehicles,
  onSelectVehicle,
  latencyStats,
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const avgHealth = vehicles.length
    ? Math.round(vehicles.reduce((sum, v) => sum + v.health_score, 0) / vehicles.length)
    : 100;

  const criticalCount = vehicles.filter((v) => v.status === 'CRITICAL').length;
  const warningCount = vehicles.filter((v) => v.status === 'WARNING').length;
  const atRiskCount = criticalCount + warningCount;

  const filteredVehicles = vehicles.filter((v) => {
    const matchesStatus = filterStatus === 'ALL' || v.status === filterStatus;
    const matchesSearch =
      v.vehicle_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.metadata?.make_model?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status: Vehicle['status']) => {
    switch (status) {
      case 'OK':
        return <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-950/60 text-emerald-400 border border-emerald-800/40">OK</span>;
      case 'WATCH':
        return <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-amber-950/60 text-amber-400 border border-amber-800/40">WATCH</span>;
      case 'WARNING':
        return <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-orange-950/60 text-orange-400 border border-orange-800/40">WARNING</span>;
      case 'CRITICAL':
        return <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-red-950/80 text-red-400 border border-red-800/50">CRITICAL</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Sleek KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4.5">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>Fleet Health Index</span>
            <Activity className="w-4 h-4 text-zinc-500" />
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-3xl font-bold text-white tracking-tight">{avgHealth}%</span>
            <span className="text-xs text-zinc-500">Overall average</span>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4.5">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>Vehicles At Risk</span>
            <ShieldCheck className="w-4 h-4 text-zinc-500" />
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className={`text-3xl font-bold tracking-tight ${atRiskCount > 0 ? 'text-white' : 'text-zinc-300'}`}>
              {atRiskCount}
            </span>
            <span className="text-xs text-zinc-500">/ {vehicles.length} total units</span>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4.5">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>Stream Throughput</span>
            <Zap className="w-4 h-4 text-zinc-500" />
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-3xl font-bold text-white tracking-tight">15.0</span>
            <span className="text-xs text-zinc-500">msg/sec</span>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4.5">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>E2E Stream Latency</span>
            <Clock className="w-4 h-4 text-zinc-500" />
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-3xl font-bold text-white tracking-tight">{latencyStats.p50_ms}</span>
            <span className="text-xs text-zinc-500">ms P50 (target &lt; 2s)</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Map + Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Synthetic Map Preview */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white">Live Route Tracker</h3>
              <span className="text-[11px] text-zinc-500">Kolkata Routes</span>
            </div>
            <div className="w-full h-64 bg-zinc-950 rounded-lg border border-zinc-800 relative overflow-hidden flex items-center justify-center">
              <div className="absolute inset-0 bg-[radial-gradient(#27272a_1px,transparent_1px)] [background-size:16px_16px]"></div>
              
              {vehicles.map((v) => {
                const x = ((v.lon - 88.35) / 0.15) * 100;
                const y = ((22.65 - v.lat) / 0.15) * 100;
                const isCritical = v.status === 'CRITICAL' || v.status === 'WARNING';

                return (
                  <button
                    key={v.vehicle_id}
                    onClick={() => onSelectVehicle(v.vehicle_id)}
                    style={{ left: `${Math.max(8, Math.min(92, x))}%`, top: `${Math.max(8, Math.min(92, y))}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full flex items-center justify-center transition-all duration-150 hover:scale-125 cursor-pointer shadow-sm ${
                      isCritical
                        ? 'bg-red-500 ring-4 ring-red-500/20'
                        : 'bg-zinc-100 text-zinc-950 ring-2 ring-zinc-700'
                    }`}
                    title={`${v.vehicle_id} (${v.status})`}
                  >
                    <span className="text-[8px] font-bold leading-none">
                      {v.vehicle_id.slice(-2)}
                    </span>
                  </button>
                );
              })}

              <div className="absolute bottom-2.5 right-2.5 bg-zinc-900/90 border border-zinc-800 px-2 py-1 rounded text-[10px] text-zinc-400">
                15 Units Active
              </div>
            </div>
          </div>
          <p className="text-[11px] text-zinc-500 mt-3">
            Select any marker to inspect telemetry slopes, thermal residuals, and RUL projections.
          </p>
        </div>

        {/* Fleet Table */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 lg:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h3 className="text-sm font-semibold text-white">Fleet Telemetry Status</h3>
            <div className="flex items-center space-x-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search vehicles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-md pl-8 pr-3 py-1.5 focus:outline-none focus:border-zinc-500 transition-colors"
                />
              </div>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 rounded-md px-2.5 py-1.5 focus:outline-none focus:border-zinc-500 transition-colors"
              >
                <option value="ALL">All Statuses</option>
                <option value="CRITICAL">Critical</option>
                <option value="WARNING">Warning</option>
                <option value="WATCH">Watch</option>
                <option value="OK">OK</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-300">
              <thead className="bg-zinc-950/60 text-zinc-400 font-semibold border-b border-zinc-800">
                <tr>
                  <th className="py-2.5 px-3">Vehicle</th>
                  <th className="py-2.5 px-3">Model</th>
                  <th className="py-2.5 px-3">Health</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Subsystems</th>
                  <th className="py-2.5 px-3">RUL</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80">
                {filteredVehicles.map((v) => (
                  <tr key={v.vehicle_id} className="hover:bg-zinc-800/30 transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-white flex items-center space-x-1.5">
                      <span>{v.vehicle_id}</span>
                      {v.vehicle_id === 'TRK-007' && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] bg-zinc-800 text-zinc-300 border border-zinc-700">
                          Demo Target
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-zinc-400">{v.metadata?.make_model || 'Hauler'}</td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-white">{v.health_score}</span>
                        <div className="w-14 bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${
                              v.health_score >= 80 ? 'bg-zinc-200' : v.health_score >= 60 ? 'bg-amber-400' : 'bg-red-400'
                            }`}
                            style={{ width: `${v.health_score}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-3">{getStatusBadge(v.status)}</td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-zinc-400">
                      {Math.round(v.subsystems.cooling)}/{Math.round(v.subsystems.battery)}/{Math.round(v.subsystems.tyres)}/{Math.round(v.subsystems.brakes)}/{Math.round(v.subsystems.engine)}
                    </td>
                    <td className="py-2.5 px-3">
                      {v.rul_days.cooling ? (
                        <span className="text-amber-400 font-semibold">{v.rul_days.cooling}d</span>
                      ) : (
                        <span className="text-zinc-500">Nominal</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {/* Standard White and Black Button */}
                      <button
                        onClick={() => onSelectVehicle(v.vehicle_id)}
                        className="px-2.5 py-1 rounded bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-semibold inline-flex items-center space-x-1 shadow-sm transition-colors"
                      >
                        <span>Inspect</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
