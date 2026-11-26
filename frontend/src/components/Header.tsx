import React from 'react';
import { Activity, Truck, AlertCircle, Wrench, Cpu, Sliders } from 'lucide-react';

export type ActiveTab = 'overview' | 'vehicle' | 'alerts' | 'queue' | 'pipeline' | 'control';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  openAlertsCount: number;
  maintenanceCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  openAlertsCount,
  maintenanceCount,
}) => {
  const tabs = [
    { id: 'overview', label: 'Fleet Overview', icon: Truck },
    { id: 'vehicle', label: 'Vehicle Detail', icon: Activity },
    { id: 'alerts', label: 'Alerts Center', icon: AlertCircle, badge: openAlertsCount },
    { id: 'queue', label: 'Maintenance Queue', icon: Wrench, badge: maintenanceCount },
    { id: 'pipeline', label: 'Pipeline Insight', icon: Cpu },
    { id: 'control', label: 'Simulator Control', icon: Sliders },
  ];

  return (
    <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-30 px-6 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-bold text-white tracking-tight">FleetPulse</h1>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-500/20 text-blue-400 border border-blue-500/30">
                Condense Streaming
              </span>
            </div>
            <p className="text-xs text-slate-400">Predictive Maintenance & Health Intelligence</p>
          </div>
        </div>

        <nav className="flex space-x-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as ActiveTab)}
                className={`relative px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center space-x-1.5 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.badge && tab.badge > 0 ? (
                  <span
                    className={`ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                      isActive ? 'bg-white text-blue-700' : 'bg-red-500 text-white'
                    }`}
                  >
                    {tab.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
