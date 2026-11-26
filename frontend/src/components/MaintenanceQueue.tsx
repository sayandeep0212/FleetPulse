import React from 'react';
import { MaintenanceRecommendation } from '@/types';
import { Wrench, Clock, ArrowRight, Download } from 'lucide-react';

interface MaintenanceQueueProps {
  queue: MaintenanceRecommendation[];
  onInspectVehicle: (vid: string) => void;
}

export const MaintenanceQueue: React.FC<MaintenanceQueueProps> = ({ queue, onInspectVehicle }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-white">Maintenance Queue</h3>
          <p className="text-xs text-zinc-400">
            Prioritised workshop tasks automatically ranked by Condense predictive recommendation engine
          </p>
        </div>
        <div className="flex items-center space-x-2.5">
          {/* Standard White and Black Export Button */}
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
            className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-semibold flex items-center space-x-1.5 transition-colors shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Orders (.JSON)</span>
          </button>
          <span className="text-xs text-zinc-300 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg font-medium">
            Work Orders: {queue.length}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {queue.length === 0 ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 text-center text-zinc-500 text-xs">
            <Wrench className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
            No pending maintenance work orders. All vehicles in optimal state.
          </div>
        ) : (
          queue.map((rec, index) => {
            const isImmediate = rec.urgency === 'IMMEDIATE';

            return (
              <div
                key={`${rec.vehicle_id}-${index}`}
                className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 rounded-lg bg-zinc-950 border border-zinc-800 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    #{rec.priority_rank}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-white">{rec.vehicle_id}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          isImmediate
                            ? 'bg-red-500 text-white'
                            : 'bg-zinc-800 text-zinc-300 border border-zinc-700'
                        }`}
                      >
                        {rec.urgency}
                      </span>
                      <span className="text-xs text-zinc-400 font-medium">
                        Subsystem: {rec.subsystem.toUpperCase()} (Score: {Math.round(rec.current_score)}%)
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-zinc-200 mt-1">{rec.action}</p>
                    <div className="flex items-center space-x-3 mt-1.5 text-[11px] text-zinc-500">
                      <span className="flex items-center space-x-1">
                        <Clock className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Est. Downtime: <strong className="text-zinc-300">{rec.est_downtime_h}h</strong></span>
                      </span>
                      <span>&bull;</span>
                      <span>Generated: {rec.ts.slice(11, 19)} UTC</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3 self-end md:self-center">
                  {/* Standard White and Black Button */}
                  <button
                    onClick={() => onInspectVehicle(rec.vehicle_id)}
                    className="px-3 py-1.5 rounded-lg bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-semibold flex items-center space-x-1.5 transition-colors shadow-sm"
                  >
                    <span>Inspect</span>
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
