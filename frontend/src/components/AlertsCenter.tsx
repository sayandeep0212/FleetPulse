import React from 'react';
import { Alert } from '@/types';
import { AlertCircle, CheckCircle, Clock, Info } from 'lucide-react';

interface AlertsCenterProps {
  alerts: Alert[];
  onAcknowledge: (alertId: string) => void;
}

export const AlertsCenter: React.FC<AlertsCenterProps> = ({ alerts, onAcknowledge }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-white">Alerts Center</h3>
          <p className="text-xs text-slate-400">
            Real-time event log with 3-window degradation trigger hysteresis and deduplication
          </p>
        </div>
        <span className="text-xs text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg">
          Active Alerts: {alerts.filter((a) => a.state === 'OPEN').length}
        </span>
      </div>

      <div className="space-y-3">
        {alerts.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-500 text-xs">
            <CheckCircle className="w-8 h-8 text-emerald-500/40 mx-auto mb-2" />
            No active alerts detected. All fleet subsystems operating within normal bounds.
          </div>
        ) : (
          alerts.map((alert) => {
            const isCritical = alert.severity === 'CRITICAL';
            const isAcknowledged = alert.state === 'ACKNOWLEDGED';

            return (
              <div
                key={alert.alert_id}
                className={`bg-slate-900 border rounded-xl p-4 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                  isAcknowledged
                    ? 'border-slate-800 opacity-60'
                    : isCritical
                    ? 'border-red-500/40 bg-red-950/10'
                    : 'border-amber-500/30 bg-amber-950/10'
                }`}
              >
                <div className="flex items-start space-x-3.5">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                      isCritical ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'
                    }`}
                  >
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-white">{alert.vehicle_id}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          isCritical ? 'bg-red-500 text-white' : 'bg-amber-500 text-slate-950'
                        }`}
                      >
                        {alert.severity}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {alert.ts.slice(11, 19)} UTC
                      </span>
                    </div>
                    <h4 className="text-xs font-semibold text-slate-200 mt-1">{alert.title}</h4>
                    <div className="flex items-center space-x-3 mt-1.5 text-[11px] text-slate-400">
                      <span>Subsystem: <strong className="text-slate-300">{alert.subsystem}</strong></span>
                      <span>•</span>
                      <span>Active windows: <strong className="text-slate-300">{alert.windows_active || 1}</strong></span>
                      <span>•</span>
                      <span>State: <strong className={isAcknowledged ? 'text-blue-400' : 'text-amber-400'}>{alert.state}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 self-end sm:self-center">
                  {!isAcknowledged && (
                    <button
                      onClick={() => onAcknowledge(alert.alert_id)}
                      className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors"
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
