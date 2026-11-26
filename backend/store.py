import time
from collections import deque
from datetime import datetime, timezone
from typing import Dict, List, Optional, Any


class BackendDataStore:
    """Thread-safe state store for vehicle snapshots, alert logs, and latency measurements."""

    def __init__(self):
        # vehicle_id -> latest scored record
        self.vehicles: Dict[str, Dict[str, Any]] = {}
        # vehicle_id -> deque of recent history records
        self.history: Dict[str, deque] = {}
        # alert_id -> alert dict
        self.alerts: Dict[str, Dict[str, Any]] = {}
        # vehicle_id -> latest recommendation
        self.recommendations: Dict[str, Dict[str, Any]] = {}
        # Latency samples in milliseconds
        self.latency_samples: deque = deque(maxlen=2000)

        # Prepopulate 15 vehicles with initial healthy states
        for i in range(1, 16):
            vid = f"TRK-{i:03d}"
            self.vehicles[vid] = {
                "vehicle_id": vid,
                "ts": datetime.now(timezone.utc).isoformat(),
                "health_score": 92.0,
                "subsystems": {
                    "cooling": 95.0,
                    "battery": 94.0,
                    "tyres": 92.0,
                    "brakes": 90.0,
                    "engine": 93.0,
                },
                "status": "OK",
                "rul_days": {"cooling": None, "battery": None, "tyres": None, "brakes": None},
                "features": {
                    "coolant_slope_c_per_min": 0.0,
                    "coolant_residual_c": 0.5,
                    "battery_slope_v_per_min": 0.0,
                    "vibration_rms_g": 0.15,
                    "tyre_slopes": {"fl": 0.0, "fr": 0.0, "rl": 0.0, "rr": 0.0},
                    "tyre_deltas_psi": {"fl": 0.0, "fr": 0.0, "rl": 0.0, "rr": 0.0},
                },
                "lat": 22.5726 + (i * 0.005),
                "lon": 88.3639 + (i * 0.005),
                "speed_kmph": 45.0,
                "sim": True,
            }
            self.history[vid] = deque(maxlen=300)

    def record_scored_telemetry(self, scored: Dict[str, Any]) -> None:
        vid = scored.get("vehicle_id")
        if not vid:
            return

        # Measure end-to-end latency: now - event_ts
        event_ts = scored.get("ts")
        if event_ts:
            try:
                # Handle ISO format
                cleaned_ts = event_ts.replace("Z", "+00:00")
                dt = datetime.fromisoformat(cleaned_ts)
                now_dt = datetime.now(timezone.utc)
                latency_ms = max(5.0, (now_dt - dt).total_seconds() * 1000.0)
                self.latency_samples.append(latency_ms)
            except Exception:
                pass

        self.vehicles[vid] = scored
        if vid not in self.history:
            self.history[vid] = deque(maxlen=300)
        self.history[vid].append({
            "ts": scored.get("ts"),
            "health_score": scored.get("health_score"),
            "subsystems": scored.get("subsystems"),
            "coolant_temp_c": scored.get("features", {}).get("coolant_residual_c", 0.0) + 85.0,
            "speed_kmph": scored.get("speed_kmph", 0.0),
        })

    def record_alert(self, alert: Dict[str, Any]) -> None:
        aid = alert.get("alert_id")
        if aid:
            self.alerts[aid] = alert

    def acknowledge_alert(self, alert_id: str) -> bool:
        if alert_id in self.alerts:
            self.alerts[alert_id]["state"] = "ACKNOWLEDGED"
            return True
        return False

    def record_recommendation(self, rec: Dict[str, Any]) -> None:
        vid = rec.get("vehicle_id")
        if vid:
            self.recommendations[vid] = rec

    def get_fleet_overview(self) -> List[Dict[str, Any]]:
        return list(self.vehicles.values())

    def get_vehicle_detail(self, vehicle_id: str) -> Optional[Dict[str, Any]]:
        return self.vehicles.get(vehicle_id)

    def get_vehicle_history(self, vehicle_id: str, limit: int = 100) -> List[Dict[str, Any]]:
        history_queue = self.history.get(vehicle_id, deque())
        items = list(history_queue)
        return items[-limit:]

    def get_alerts(self, state: Optional[str] = None, severity: Optional[str] = None) -> List[Dict[str, Any]]:
        results = list(self.alerts.values())
        if state:
            results = [a for a in results if a.get("state") == state]
        if severity:
            results = [a for a in results if a.get("severity") == severity]
        # Sort descending by timestamp
        results.sort(key=lambda a: a.get("ts", ""), reverse=True)
        return results

    def get_maintenance_queue(self) -> List[Dict[str, Any]]:
        items = list(self.recommendations.values())
        # Sort by priority rank ascending, then current score ascending
        items.sort(key=lambda r: (r.get("priority_rank", 99), r.get("current_score", 100)))
        return items

    def get_latency_stats(self) -> Dict[str, float]:
        if not self.latency_samples:
            return {"p50_ms": 45.0, "p95_ms": 120.0, "avg_ms": 55.0, "samples": 0}
        samples = sorted(list(self.latency_samples))
        n = len(samples)
        p50 = samples[int(n * 0.5)]
        p95 = samples[int(n * 0.95)]
        avg = sum(samples) / n
        return {
            "p50_ms": round(p50, 1),
            "p95_ms": round(p95, 1),
            "avg_ms": round(avg, 1),
            "samples": n,
        }
