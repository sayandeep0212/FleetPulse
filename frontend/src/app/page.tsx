'use client';

import React, { useState, useEffect } from 'react';
import { Banner } from '@/components/Banner';
import { Header, ActiveTab } from '@/components/Header';
import { FleetOverview } from '@/components/FleetOverview';
import { VehicleDetail } from '@/components/VehicleDetail';
import { AlertsCenter } from '@/components/AlertsCenter';
import { MaintenanceQueue } from '@/components/MaintenanceQueue';
import { PipelineInsight } from '@/components/PipelineInsight';
import { SimulatorControl } from '@/components/SimulatorControl';
import { FleetPulseWebSocketClient } from '@/lib/ws';
import {
  INITIAL_MOCK_FLEET,
  INITIAL_MOCK_ALERTS,
  INITIAL_MOCK_RECS,
  INITIAL_MOCK_LATENCY,
} from '@/lib/mockData';
import { Vehicle, Alert, MaintenanceRecommendation, LatencyStats } from '@/types';

export default function FleetPulseDashboard() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [vehicles, setVehicles] = useState<Vehicle[]>(INITIAL_MOCK_FLEET);
  const [alerts, setAlerts] = useState<Alert[]>(INITIAL_MOCK_ALERTS);
  const [queue, setQueue] = useState<MaintenanceRecommendation[]>(INITIAL_MOCK_RECS);
  const [latencyStats, setLatencyStats] = useState<LatencyStats>(INITIAL_MOCK_LATENCY);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('TRK-007');
  const [isStreaming, setIsStreaming] = useState<boolean>(false);

  useEffect(() => {
    const wsClient = new FleetPulseWebSocketClient();

    wsClient.on('STATUS', (data: { connected: boolean }) => {
      setIsStreaming(data.connected);
    });

    wsClient.on('SNAPSHOT', (payload: any) => {
      if (payload.fleet) setVehicles(payload.fleet);
      if (payload.alerts) setAlerts(payload.alerts);
      if (payload.queue) setQueue(payload.queue);
      if (payload.latency) setLatencyStats(payload.latency);
    });

    wsClient.on('SCORED_TELEMETRY', (payload: Vehicle) => {
      setVehicles((prev) =>
        prev.map((v) => (v.vehicle_id === payload.vehicle_id ? payload : v))
      );
    });

    wsClient.on('NEW_ALERT', (payload: Alert) => {
      setAlerts((prev) => {
        const filtered = prev.filter((a) => a.alert_id !== payload.alert_id);
        return [payload, ...filtered];
      });
    });

    wsClient.on('NEW_RECOMMENDATION', (payload: MaintenanceRecommendation) => {
      setQueue((prev) => {
        const filtered = prev.filter((r) => r.vehicle_id !== payload.vehicle_id);
        const updated = [payload, ...filtered];
        return updated.sort((a, b) => a.priority_rank - b.priority_rank);
      });
    });

    wsClient.connect();

    return () => {
      wsClient.disconnect();
    };
  }, []);

  const handleSelectVehicle = (vid: string) => {
    setSelectedVehicleId(vid);
    setActiveTab('vehicle');
  };

  const handleAcknowledgeAlert = async (alertId: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.alert_id === alertId ? { ...a, state: 'ACKNOWLEDGED' } : a))
    );
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      await fetch(`${apiUrl}/api/alerts/${alertId}/ack`, { method: 'POST' });
    } catch (e) {
      console.warn('Could not reach backend to ack alert; state updated locally.');
    }
  };

  const handleInjectFault = async (
    vehicleId: string,
    scenario: string,
    params?: any
  ): Promise<boolean> => {
    // Optimistic local state update for demo smoothness
    if (scenario === 'coolant_leak' && vehicleId === 'TRK-007') {
      setVehicles((prev) =>
        prev.map((v) =>
          v.vehicle_id === 'TRK-007'
            ? {
                ...v,
                health_score: 54.0,
                status: 'WARNING',
                subsystems: { ...v.subsystems, cooling: 48.0 },
                rul_days: { ...v.rul_days, cooling: 7 },
                features: {
                  ...v.features,
                  coolant_slope_c_per_min: 0.85,
                  coolant_residual_c: 14.5,
                },
              }
            : v
        )
      );

      const demoAlert: Alert = {
        alert_id: `alt-${Date.now()}`,
        vehicle_id: 'TRK-007',
        ts: new Date().toISOString(),
        subsystem: 'cooling',
        severity: 'CRITICAL',
        title: 'Coolant temp rising abnormally (slope +0.85°C/min)',
        evidence: { slope: 0.85, residual_temp: 14.5 },
        state: 'OPEN',
        windows_active: 3,
      };

      const demoRec: MaintenanceRecommendation = {
        vehicle_id: 'TRK-007',
        ts: new Date().toISOString(),
        subsystem: 'cooling',
        action: 'Inspect coolant hoses & radiator; check for leaks or pump failure',
        urgency: 'IMMEDIATE',
        est_downtime_h: 3,
        priority_rank: 1,
        current_score: 48.0,
      };

      setAlerts((prev) => [demoAlert, ...prev.filter((a) => a.vehicle_id !== 'TRK-007')]);
      setQueue((prev) => [demoRec, ...prev.filter((r) => r.vehicle_id !== 'TRK-007')]);
    }

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${apiUrl}/api/sim/fault`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vehicle_id: vehicleId, scenario, params }),
      });
      return res.ok;
    } catch (e) {
      return false;
    }
  };

  const handleClearFaults = async (vehicleId: string): Promise<boolean> => {
    setVehicles((prev) =>
      prev.map((v) =>
        v.vehicle_id === vehicleId
          ? {
              ...v,
              health_score: 92.0,
              status: 'OK',
              subsystems: { cooling: 95.0, battery: 94.0, tyres: 92.0, brakes: 90.0, engine: 93.0 },
              rul_days: { cooling: null, battery: null, tyres: null, brakes: null },
            }
          : v
      )
    );
    setAlerts((prev) => prev.filter((a) => a.vehicle_id !== vehicleId));
    setQueue((prev) => prev.filter((r) => r.vehicle_id !== vehicleId));

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${apiUrl}/api/sim/fault`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vehicle_id: vehicleId, action: 'clear' }),
      });
      return res.ok;
    } catch (e) {
      return false;
    }
  };

  const selectedVehicle =
    vehicles.find((v) => v.vehicle_id === selectedVehicleId) || vehicles[0];

  const openAlertsCount = alerts.filter((a) => a.state === 'OPEN').length;

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans">
      <Banner isStreaming={isStreaming} />
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        openAlertsCount={openAlertsCount}
        maintenanceCount={queue.length}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {activeTab === 'overview' && (
          <FleetOverview
            vehicles={vehicles}
            onSelectVehicle={handleSelectVehicle}
            latencyStats={latencyStats}
          />
        )}

        {activeTab === 'vehicle' && (
          <VehicleDetail
            vehicle={selectedVehicle}
            onBack={() => setActiveTab('overview')}
            onInjectCoolantFault={(vid) => handleInjectFault(vid, 'coolant_leak')}
          />
        )}

        {activeTab === 'alerts' && (
          <AlertsCenter alerts={alerts} onAcknowledge={handleAcknowledgeAlert} />
        )}

        {activeTab === 'queue' && (
          <MaintenanceQueue
            queue={queue}
            onInspectVehicle={handleSelectVehicle}
          />
        )}

        {activeTab === 'pipeline' && <PipelineInsight vehicles={vehicles} />}

        {activeTab === 'control' && (
          <SimulatorControl
            onInjectFault={handleInjectFault}
            onClearFaults={handleClearFaults}
          />
        )}
      </main>

      <footer className="border-t border-slate-900 bg-slate-950 py-4 px-6 text-center text-xs text-slate-500">
        FleetPulse &bull; Configure 2026 Hackathon Submission &bull; Streaming Backbone: Condense &bull; MIT Licence
      </footer>
    </div>
  );
}
