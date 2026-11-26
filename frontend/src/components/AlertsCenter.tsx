import React from 'react';
import { Alert } from '@/types';
import { AlertCircle, CheckCircle } from 'lucide-react';

interface AlertsCenterProps {
  alerts: Alert[];
  onAcknowledge: (alertId: string) => void;
}

export const AlertsCenter: React.FC<AlertsCenterProps> = ({ alerts, onAcknowledge }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-white">Alerts Center</h3>
          <p className="text-xs text-zinc-400">
            Real-time feed with 3-window degradation trigger hysteresis and deduplication
          </p>
        </div>
        <span className="text-xs text-zinc-300 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg font-medium">
          Open Alerts: {alerts.filter((a) => a.state === 'OPEN').length}
        </span>
      </div>

      <div className="space-y-3">
        {alerts.length === 0 ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 text-center text-zinc-500 text-xs">
            <CheckCircle className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
            No active alerts detected. All fleet subsystems operating normally.
          </div>
        ) : (
          alerts.map((alert) => {
            const isCritical = alert.severity === 'CRITICAL';
            const isAcknowledged = alert.state === 'ACKNOWLEDGED';

            return (
              <div
                key={alert.alert_id}
                className={`bg-zinc-900 border rounded-xl p-4 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                  isAcknowledged
                    ? 'border-zinc-800 opacity-60'
                    : isCritical
                    ? 'border-red-900/60 bg-red-950/20'
                    : 'border-zinc-800'
                }`}
              >
                <div className="flex items-start space-x-3.5">
                  <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center shrink-0 mt-0.5 text-zinc-300">
                    <AlertCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-white">{alert.vehicle_id}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        isCritical ? 'bg-red-500 text-white' : 'bg-zinc-800 text-zinc-300 border border-zinc-700'
                      }`}>
                        {alert.severity}
                      </span>
                      <span className="text-[11px] text-zinc-500 font-mono">
                        {alert.ts.slice(11, 19)} UTC
                      </span>
                    </div>
                    <h4 className="text-xs font-semibold text-zinc-200 mt-1">{alert.title}</h4>
                    <div className="flex items-center space-x-3 mt-1 text-[11px] text-zinc-400">
                      <span>Subsystem: <strong className="text-zinc-300">{alert.subsystem}</strong></span>
                      <span>&bull;</span>
                      <span>Status: <strong className="text-zinc-300">{alert.state}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 self-end sm:self-center">
                  {!isAcknowledged && (
                    <button
                      onClick={() => onAcknowledge(alert.alert_id)}
                      className="px-3 py-1.5 rounded-lg bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-semibold transition-colors shadow-sm"
                    >
                      Acknowledge
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
