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
    { id: 'alerts', label: 'Alerts', icon: AlertCircle, badge: openAlertsCount },
    { id: 'queue', label: 'Maintenance Queue', icon: Wrench, badge: maintenanceCount },
    { id: 'pipeline', label: 'Pipeline Insight', icon: Cpu },
    { id: 'control', label: 'Simulator Control', icon: Sliders },
  ];

  return (
    <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur sticky top-0 z-30 px-6 py-3.5">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center space-x-3 w-full md:w-auto">
          <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-zinc-950 font-black shadow-sm">
            FP
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-base font-semibold text-white tracking-tight">FleetPulse</h1>
              <span className="px-1.5 py-0.2 rounded text-[10px] font-medium bg-zinc-800 text-zinc-300 border border-zinc-700">
                Condense Backbone
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">Streaming Predictive Maintenance</p>
          </div>
        </div>

        {/* Clean Standard Black & White Navigation Tabs */}
        <nav className="flex items-center space-x-1.5 bg-zinc-900/90 p-1 rounded-lg border border-zinc-800 overflow-x-auto w-full md:w-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as ActiveTab)}
                className={`relative px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-150 flex items-center space-x-1.5 whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-zinc-950 shadow-sm font-semibold'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.badge && tab.badge > 0 ? (
                  <span
                    className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                      isActive ? 'bg-zinc-950 text-white' : 'bg-zinc-700 text-zinc-200'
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
