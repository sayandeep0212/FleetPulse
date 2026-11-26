import React, { useState } from 'react';
import { Vehicle, LatencyStats } from '@/types';
import { ExternalLink, ChevronDown, ArrowUpRight, Search } from 'lucide-react';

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
  const [hoveredIndex, setHoveredIndex] = useState<number>(18);

  const avgHealth = vehicles.length
    ? (vehicles.reduce((sum, v) => sum + v.health_score, 0) / vehicles.length).toFixed(1)
    : '100.0';

  const criticalCount = vehicles.filter((v) => v.status === 'CRITICAL').length;
  const warningCount = vehicles.filter((v) => v.status === 'WARNING').length;

  const filteredVehicles = vehicles.filter((v) => {
    const matchesStatus = filterStatus === 'ALL' || v.status === filterStatus;
    const matchesSearch =
      v.vehicle_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.metadata?.make_model?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Generate smooth sparkline coordinates matching Vercel Analytics chart
  const points = [
    { x: 0, y: 70, date: '10:00 AM', val: '94.2%' },
    { x: 30, y: 85, date: '10:05 AM', val: '93.8%' },
    { x: 60, y: 65, date: '10:10 AM', val: '95.0%' },
    { x: 90, y: 75, date: '10:15 AM', val: '94.5%' },
    { x: 120, y: 40, date: '10:20 AM', val: '96.2%' },
    { x: 150, y: 55, date: '10:25 AM', val: '95.1%' },
    { x: 180, y: 70, date: '10:30 AM', val: '94.0%' },
    { x: 210, y: 45, date: '10:35 AM', val: '95.8%' },
    { x: 240, y: 80, date: '10:40 AM', val: '93.5%' },
    { x: 270, y: 60, date: '10:45 AM', val: '94.9%' },
    { x: 300, y: 75, date: '10:50 AM', val: '93.9%' },
    { x: 330, y: 50, date: '10:55 AM', val: '95.4%' },
    { x: 360, y: 65, date: '11:00 AM', val: '94.3%' },
    { x: 390, y: 40, date: '11:05 AM', val: '96.0%' },
    { x: 420, y: 55, date: '11:10 AM', val: '95.2%' },
    { x: 450, y: 70, date: '11:15 AM', val: '93.7%' },
    { x: 480, y: 58, date: '11:20 AM', val: '94.8%' },
    { x: 510, y: 45, date: '11:25 AM', val: '95.9%' },
    { x: 540, y: 35, date: '11:30 AM', val: `${avgHealth}% (Current)` },
    { x: 570, y: 50, date: '11:35 AM', val: '95.1%' },
    { x: 600, y: 65, date: '11:40 AM', val: '94.0%' },
    { x: 630, y: 85, date: '11:45 AM', val: '92.5%' },
    { x: 660, y: 70, date: '11:50 AM', val: '93.8%' },
    { x: 700, y: 80, date: '11:55 AM', val: '93.1%' },
  ];

  const pathD = points.reduce((acc, pt, idx) => {
    return `${acc} ${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`;
  }, '');

  const areaD = `${pathD} L 700 130 L 0 130 Z`;
  const activePt = points[hoveredIndex] || points[18];

  return (
    <div className="space-y-8">
      {/* Vercel Header Title Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Fleet Analytics</h2>
          <div className="flex items-center space-x-2 mt-2 text-xs text-[#888888]">
            <a
              href="https://condense.live"
              target="_blank"
              rel="noreferrer"
              className="flex items-center space-x-1 hover:text-white transition-colors"
            >
              <span>fleetpulse-telemetry.condense.live</span>
              <ExternalLink className="w-3 h-3 text-[#666666]" />
            </a>
            <span>&bull;</span>
            <span className="flex items-center space-x-1 text-[#aaaaaa]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span>15 vehicles online (15 msg/s)</span>
            </span>
          </div>
        </div>

        {/* Right selector pill */}
        <div className="flex items-center space-x-3">
          <button className="flex items-center space-x-2 px-3 py-1.5 rounded-md bg-[#0a0a0a] border border-[#222222] hover:border-[#444444] text-xs font-medium text-white transition-colors">
            <span>Production (Live Cluster)</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#888888]" />
          </button>
        </div>
      </div>

      {/* Main Vercel Analytics Chart Hero Card */}
      <div className="bg-[#080808] border border-[#1f1f1f] rounded-xl p-6 relative overflow-hidden">
        {/* Metric stats row */}
        <div className="flex items-start space-x-12 mb-6">
          <div>
            <span className="text-xs text-[#888888] font-normal">Fleet Health Index</span>
            <div className="text-2xl font-bold text-white tracking-tight mt-0.5">
              {avgHealth}%
            </div>
          </div>
          <div>
            <span className="text-xs text-[#888888] font-normal">Monitored Units</span>
            <div className="text-2xl font-bold text-white tracking-tight mt-0.5">
              {vehicles.length} / 15
            </div>
          </div>
          <div>
            <span className="text-xs text-[#888888] font-normal">Active Degradations</span>
            <div className={`text-2xl font-bold tracking-tight mt-0.5 ${criticalCount + warningCount > 0 ? 'text-white' : 'text-[#888888]'}`}>
              {criticalCount + warningCount}
            </div>
          </div>
          <div>
            <span className="text-xs text-[#888888] font-normal">Latency P50</span>
            <div className="text-2xl font-bold text-white tracking-tight mt-0.5">
              {latencyStats.p50_ms}ms
            </div>
          </div>
        </div>

        {/* SVG Analytics Wave Chart (Exact Vercel Style) */}
        <div className="relative w-full h-56 mt-4">
          <svg
            className="w-full h-full overflow-visible"
            viewBox="0 0 700 130"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="vercelGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0.00" />
              </linearGradient>
            </defs>

            {/* Subtle grid lines */}
            <line x1="0" y1="30" x2="700" y2="30" stroke="#1a1a1a" strokeDasharray="3 3" />
            <line x1="0" y1="70" x2="700" y2="70" stroke="#1a1a1a" strokeDasharray="3 3" />
            <line x1="0" y1="110" x2="700" y2="110" stroke="#1a1a1a" strokeDasharray="3 3" />

            {/* Gradient fill */}
            <path d={areaD} fill="url(#vercelGradient)" />

            {/* White crisp stroke */}
            <path
              d={pathD}
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Vertical Tooltip Marker line */}
            <line
              x1={activePt.x}
              y1="0"
              x2={activePt.x}
              y2="130"
              stroke="#555555"
              strokeDasharray="2 2"
              strokeWidth="1"
            />

            {/* Active pointer dot */}
            <circle
              cx={activePt.x}
              cy={activePt.y}
              r="3.5"
              fill="#ffffff"
              stroke="#000000"
              strokeWidth="1.5"
            />
          </svg>

          {/* Interactive Tooltip Card overlay (Vercel Style) */}
          <div
            style={{ left: `${(activePt.x / 700) * 100}%` }}
            className="absolute top-2 -translate-x-1/2 pointer-events-none transition-all duration-75"
          >
            <div className="bg-[#111111] border border-[#2a2a2a] px-3 py-1.5 rounded text-[11px] whitespace-nowrap shadow-xl">
              <span className="text-[#888888]">{activePt.date}</span>
              <div className="font-semibold text-white">{activePt.val}</div>
            </div>
          </div>
        </div>

        {/* Hover Scrub Bar */}
        <div
          className="absolute inset-0 top-20 cursor-crosshair opacity-0"
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const pct = (e.clientX - rect.left) / rect.width;
            const idx = Math.min(points.length - 1, Math.max(0, Math.floor(pct * points.length)));
            setHoveredIndex(idx);
          }}
        />
      </div>

      {/* Two Column Layout: Route Map + Vehicle Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Synthetic Map Preview Card */}
        <div className="bg-[#080808] border border-[#1f1f1f] rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-white">Route Topology</span>
              <span className="text-[11px] text-[#666666]">Kolkata Waypoints</span>
            </div>
            <div className="w-full h-64 bg-[#050505] rounded-lg border border-[#1a1a1a] relative overflow-hidden flex items-center justify-center">
              <div className="absolute inset-0 bg-[radial-gradient(#1f1f1f_1px,transparent_1px)] [background-size:16px_16px]"></div>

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
                        ? 'bg-red-500 ring-2 ring-red-400/40'
                        : 'bg-white text-black ring-1 ring-white/30'
                    }`}
                    title={`${v.vehicle_id} (${v.status})`}
                  >
                    <span className="text-[8px] font-bold leading-none">
                      {v.vehicle_id.slice(-2)}
                    </span>
                  </button>
                );
              })}

              <div className="absolute bottom-2.5 right-2.5 bg-[#111111] border border-[#222222] px-2 py-0.5 rounded text-[10px] text-[#888888]">
                15 Units Active
              </div>
            </div>
          </div>
          <p className="text-[11px] text-[#666666] mt-3">
            Click any pin to inspect real-time thermal slopes and RUL projections.
          </p>
        </div>

        {/* Vehicle Table */}
        <div className="bg-[#080808] border border-[#1f1f1f] rounded-xl p-5 lg:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <span className="text-sm font-semibold text-white">Live Fleet Roster</span>
            <div className="flex items-center space-x-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#666666] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-[#050505] border border-[#222222] text-xs text-[#cccccc] rounded-md pl-8 pr-3 py-1.5 focus:outline-none focus:border-[#444444]"
                />
              </div>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-[#050505] border border-[#222222] text-xs text-[#cccccc] rounded-md px-2.5 py-1.5 focus:outline-none focus:border-[#444444]"
              >
                <option value="ALL">All Status</option>
                <option value="CRITICAL">Critical</option>
                <option value="WARNING">Warning</option>
                <option value="WATCH">Watch</option>
                <option value="OK">OK</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#aaaaaa]">
              <thead className="bg-[#050505] text-[#777777] font-medium border-b border-[#1a1a1a]">
                <tr>
                  <th className="py-2.5 px-3">Vehicle</th>
                  <th className="py-2.5 px-3">Model</th>
                  <th className="py-2.5 px-3">Health</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">RUL</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1a1a1a]">
                {filteredVehicles.map((v) => (
                  <tr key={v.vehicle_id} className="hover:bg-[#111111] transition-colors">
                    <td className="py-2.5 px-3 font-medium text-white flex items-center space-x-2">
                      <span>{v.vehicle_id}</span>
                      {v.vehicle_id === 'TRK-007' && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] bg-[#1a1a1a] text-[#888888] border border-[#2a2a2a]">
                          Demo
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-[#777777]">{v.metadata?.make_model || 'Hauler'}</td>
                    <td className="py-2.5 px-3 font-medium text-white">{v.health_score}%</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
                        v.status === 'OK'
                          ? 'border-emerald-800/40 text-emerald-400 bg-emerald-950/20'
                          : v.status === 'WATCH'
                          ? 'border-amber-800/40 text-amber-400 bg-amber-950/20'
                          : 'border-red-800/40 text-red-400 bg-red-950/20'
                      }`}>
                        {v.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      {v.rul_days.cooling ? (
                        <span className="text-amber-400 font-medium">{v.rul_days.cooling}d</span>
                      ) : (
                        <span className="text-[#555555]">Nominal</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        onClick={() => onSelectVehicle(v.vehicle_id)}
                        className="px-2.5 py-1 rounded bg-white hover:bg-[#eaeaea] text-black text-xs font-medium inline-flex items-center space-x-1 transition-colors"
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
