import React, { useState } from 'react';
import { Vehicle, LatencyStats } from '@/types';
import { ShieldCheck, AlertTriangle, AlertOctagon, Zap, Clock, ArrowUpRight, Search } from 'lucide-react';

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
        return <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">OK</span>;
      case 'WATCH':
        return <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">WATCH</span>;
      case 'WARNING':
        return <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-orange-500/10 text-orange-400 border border-orange-500/20">WARNING</span>;
      case 'CRITICAL':
        return <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse">CRITICAL</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">Fleet Health Index</p>
            <h3 className={`text-2xl font-bold mt-1 ${avgHealth >= 80 ? 'text-emerald-400' : 'text-amber-400'}`}>
              {avgHealth}%
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Weighted composite score</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">Vehicles At Risk</p>
            <h3 className={`text-2xl font-bold mt-1 ${atRiskCount > 0 ? 'text-red-400' : 'text-slate-200'}`}>
              {atRiskCount} <span className="text-xs font-normal text-slate-500">/ {vehicles.length}</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">{criticalCount} critical, {warningCount} warning</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center">
            <AlertOctagon className="w-5 h-5 text-red-400" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">Throughput</p>
            <h3 className="text-2xl font-bold mt-1 text-blue-400">
              15.0 <span className="text-xs font-normal text-slate-500">msg/s</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Kafka partition rate</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
            <Zap className="w-5 h-5 text-blue-400" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">E2E Stream Latency</p>
            <h3 className="text-2xl font-bold mt-1 text-emerald-400">
              {latencyStats.p50_ms} <span className="text-xs font-normal text-slate-500">ms P50</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">{latencyStats.p95_ms}ms P95 (target &lt; 2s)</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <Clock className="w-5 h-5 text-emerald-400" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">Streaming Engine</p>
            <h3 className="text-xl font-bold mt-1 text-purple-400">Condense</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">7 Windowed Transforms</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-purple-400" />
          </div>
        </div>
      </div>

      {/* Fleet Map & Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map visualization widget */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 lg:col-span-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-semibold text-white">Live Synthetic Fleet Map</h4>
              <span className="text-[11px] text-slate-400">Kolkata Routes</span>
            </div>
            <div className="w-full h-64 bg-slate-950 rounded-lg border border-slate-800 relative overflow-hidden flex items-center justify-center">
              {/* Grid backdrop */}
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293710_1px,transparent_1px),linear-gradient(to_bottom,#1f293710_1px,transparent_1px)] bg-[size:16px_16px]"></div>
              
              {/* Simulated vehicle location points */}
              {vehicles.map((v) => {
                // Map lat/lon to percentage position
                const x = ((v.lon - 88.35) / 0.15) * 100;
                const y = ((22.65 - v.lat) / 0.15) * 100;
                const isRed = v.status === 'CRITICAL' || v.status === 'WARNING';

                return (
                  <button
                    key={v.vehicle_id}
                    onClick={() => onSelectVehicle(v.vehicle_id)}
                    style={{ left: `${Math.max(5, Math.min(90, x))}%`, top: `${Math.max(5, Math.min(90, y))}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full flex items-center justify-center transition-transform hover:scale-150 cursor-pointer shadow-md ${
                      isRed ? 'bg-red-500 ring-4 ring-red-500/30 animate-bounce' : 'bg-emerald-500 ring-2 ring-emerald-500/30'
                    }`}
                    title={`${v.vehicle_id} (${v.status})`}
                  >
                    <span className="text-[8px] font-bold text-white leading-none">
                      {v.vehicle_id.slice(-2)}
                    </span>
                  </button>
                );
              })}

              <div className="absolute bottom-2 right-2 bg-slate-900/90 border border-slate-800 px-2 py-1 rounded text-[10px] text-slate-400">
                15 Vehicles Tracked
              </div>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 mt-3">
            Click any marker to inspect telemetry slopes, thermal residuals, and RUL projections.
          </p>
        </div>

        {/* Fleet Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 lg:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h4 className="text-sm font-semibold text-white">Fleet Telemetry Status</h4>
            <div className="flex items-center space-x-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter vehicles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-slate-800 border border-slate-700 text-xs text-slate-200 rounded-md pl-8 pr-3 py-1.5 focus:outline-none focus:border-blue-500"
                />
              </div>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-slate-800 border border-slate-700 text-xs text-slate-300 rounded-md px-2.5 py-1.5 focus:outline-none focus:border-blue-500"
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
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-800/50 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">Vehicle</th>
                  <th className="py-2.5 px-3">Model</th>
                  <th className="py-2.5 px-3">Health</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Subsystems (C/B/T/Br/E)</th>
                  <th className="py-2.5 px-3">RUL</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredVehicles.map((v) => (
                  <tr key={v.vehicle_id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-white flex items-center space-x-1.5">
                      <span>{v.vehicle_id}</span>
                      {v.vehicle_id === 'TRK-007' && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] bg-red-500/20 text-red-400 font-normal">
                          Demo Target
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-slate-400">{v.metadata?.make_model || 'Hauler'}</td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold">{v.health_score}</span>
                        <div className="w-16 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${
                              v.health_score >= 80 ? 'bg-emerald-500' : v.health_score >= 60 ? 'bg-amber-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${v.health_score}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-3">{getStatusBadge(v.status)}</td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-400">
                      {Math.round(v.subsystems.cooling)}/{Math.round(v.subsystems.battery)}/{Math.round(v.subsystems.tyres)}/{Math.round(v.subsystems.brakes)}/{Math.round(v.subsystems.engine)}
                    </td>
                    <td className="py-2.5 px-3">
                      {v.rul_days.cooling ? (
                        <span className="text-orange-400 font-semibold">{v.rul_days.cooling}d (Cooling)</span>
                      ) : (
                        <span className="text-slate-500">Normal</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        onClick={() => onSelectVehicle(v.vehicle_id)}
                        className="px-2.5 py-1 rounded bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 text-xs font-medium inline-flex items-center space-x-1 transition-colors"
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
