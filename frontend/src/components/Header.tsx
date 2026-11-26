import React from 'react';
import { ChevronDown, ExternalLink } from 'lucide-react';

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
    { id: 'overview', label: 'Overview' },
    { id: 'vehicle', label: 'Vehicle Detail' },
    { id: 'alerts', label: 'Alerts', badge: openAlertsCount },
    { id: 'queue', label: 'Maintenance', badge: maintenanceCount },
    { id: 'pipeline', label: 'Pipeline Insight' },
    { id: 'control', label: 'Simulator Control' },
  ];

  return (
    <header className="border-b border-[#222222] bg-[#000000] sticky top-0 z-40">
      {/* Vercel Top Workspace Bar */}
      <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between text-xs">
        {/* Left: Vercel Triangle & Project Switcher */}
        <div className="flex items-center space-x-3">
          {/* Vercel Triangle Logo */}
          <div className="flex items-center justify-center">
            <svg
              className="w-5 h-5 text-white"
              viewBox="0 0 76 65"
              fill="currentColor"
            >
              <path d="M37.5274 0L75.0548 65H0L37.5274 0Z" />
            </svg>
          </div>

          <span className="text-[#333333] text-lg font-light">/</span>

          {/* Team Selector Pill */}
          <button className="flex items-center space-x-2 px-2 py-1 rounded-md hover:bg-[#111111] transition-colors text-white font-medium">
            <span className="w-4 h-4 rounded-full bg-gradient-to-tr from-pink-500 to-rose-400"></span>
            <span>FleetPulse</span>
            <span className="px-1.5 py-0.2 rounded text-[10px] bg-[#1a1a1a] text-[#888888] border border-[#333333] font-mono">
              PRO
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-[#888888]" />
          </button>

          <span className="text-[#333333] text-lg font-light">/</span>

          {/* Repo / Pipeline Selector */}
          <button className="flex items-center space-x-1.5 px-2 py-1 rounded-md hover:bg-[#111111] transition-colors text-[#cccccc]">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>condense-pipeline</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#888888]" />
          </button>
        </div>

        {/* Right side links */}
        <div className="flex items-center space-x-4 text-[#888888]">
          <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[11px] bg-[#111111] border border-[#222222] text-[#aaaaaa]">
            Configure 2026
          </span>
          <button className="hover:text-white transition-colors hidden sm:inline">Feedback</button>
          <button className="hover:text-white transition-colors hidden sm:inline">Changelog</button>
          <div className="w-6 h-6 rounded-full bg-[#222222] border border-[#333333] flex items-center justify-center text-white text-[10px] font-bold">
            FP
          </div>
        </div>
      </div>

      {/* Vercel Sub-Nav Tab Bar with Clean Line Underlines */}
      <div className="max-w-7xl mx-auto px-6 flex items-center space-x-6 overflow-x-auto text-sm">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as ActiveTab)}
              className={`relative py-3 font-normal transition-colors flex items-center space-x-1.5 whitespace-nowrap text-xs ${
                isActive ? 'text-white font-medium' : 'text-[#888888] hover:text-[#cccccc]'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge && tab.badge > 0 ? (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-[#222222] text-[#cccccc] font-mono">
                  {tab.badge}
                </span>
              ) : null}
              {isActive && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-white rounded-full transition-all" />
              )}
            </button>
          );
        })}
      </div>
    </header>
  );
};
