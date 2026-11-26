import React from 'react';
import { MaintenanceRecommendation } from '@/types';
import { Wrench, Clock, AlertTriangle, ArrowRight } from 'lucide-react';

interface MaintenanceQueueProps {
  queue: MaintenanceRecommendation[];
  onInspectVehicle: (vid: string) => void;
}

export const MaintenanceQueue: React.FC<MaintenanceQueueProps> = ({ queue, onInspectVehicle }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-white">Fleet Maintenance Queue</h3>
          <p className="text-xs text-slate-400">
            Prioritised workshop task list automatically ranked by Condense predictive recommendation engine
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => {
              const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(queue, null, 2));
              const downloadAnchor = document.createElement('a');
              downloadAnchor.setAttribute("href", dataStr);
              downloadAnchor.setAttribute("download", `fleetpulse_work_orders_${new Date().toISOString().slice(0, 10)}.json`);
              document.body.appendChild(downloadAnchor);
              downloadAnchor.click();
              downloadAnchor.remove();
            }}
            className="text-xs bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 border border-blue-500/30 px-3 py-1.5 rounded-lg transition-colors font-medium"
          >
            Export Work Orders (.JSON)
          </button>
          <span className="text-xs text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg">
            Work Orders: {queue.length}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {queue.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-500 text-xs">
            <Wrench className="w-8 h-8 text-blue-500/40 mx-auto mb-2" />
            No pending maintenance tasks. All vehicles in optimal condition.
          </div>
        ) : (
          queue.map((rec, index) => {
            const isImmediate = rec.urgency === 'IMMEDIATE';

            return (
              <div
                key={`${rec.vehicle_id}-${index}`}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 rounded-full bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    #{rec.priority_rank}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-white">{rec.vehicle_id}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          isImmediate
                            ? 'bg-red-500 text-white animate-pulse'
                            : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        {rec.urgency}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        Subsystem: {rec.subsystem.toUpperCase()} (Score: {Math.round(rec.current_score)}%)
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-200 mt-1">{rec.action}</p>
                    <div className="flex items-center space-x-3 mt-1.5 text-[11px] text-slate-400">
                      <span className="flex items-center space-x-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>Estimated Downtime: <strong>{rec.est_downtime_h}h</strong></span>
                      </span>
                      <span>•</span>
                      <span>Timestamp: {rec.ts.slice(11, 19)} UTC</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3 self-end md:self-center">
                  <button
                    onClick={() => onInspectVehicle(rec.vehicle_id)}
                    className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center space-x-1.5 transition-colors shadow-sm"
                  >
                    <span>View Telemetry</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
