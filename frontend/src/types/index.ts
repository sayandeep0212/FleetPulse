export interface Subsystems {
  cooling: number;
  battery: number;
  tyres: number;
  brakes: number;
  engine: number;
}

export interface Features {
  coolant_slope_c_per_min?: number;
  coolant_residual_c?: number;
  battery_slope_v_per_min?: number;
  vibration_rms_g?: number;
  tyre_slopes?: Record<string, number>;
  tyre_deltas_psi?: Record<string, number>;
  mean_tyre_psi?: number;
}

export interface RulDays {
  cooling?: number | null;
  battery?: number | null;
  tyres?: number | null;
  brakes?: number | null;
}

export interface Vehicle {
  vehicle_id: string;
  ts: string;
  health_score: number;
  subsystems: Subsystems;
  status: 'OK' | 'WATCH' | 'WARNING' | 'CRITICAL';
  rul_days: RulDays;
  features: Features;
  lat: number;
  lon: number;
  speed_kmph: number;
  sim: boolean;
  dtc?: string | null;
  metadata?: {
    vehicle_type: string;
    make_model: string;
    model_year: number;
    max_payload_tons: number;
  };
}

export interface Alert {
  alert_id: string;
  vehicle_id: string;
  ts: string;
  subsystem: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  title: string;
  evidence: Record<string, any>;
  state: 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED';
  windows_active?: number;
}

export interface MaintenanceRecommendation {
  vehicle_id: string;
  ts: string;
  subsystem: string;
  action: string;
  urgency: 'IMMEDIATE' | 'WITHIN_48H' | 'NEXT_SCHEDULED';
  est_downtime_h: number;
  priority_rank: number;
  current_score: number;
}

export interface LatencyStats {
  p50_ms: number;
  p95_ms: number;
  avg_ms: number;
  samples: number;
}
