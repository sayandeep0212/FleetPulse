import uuid
from typing import Dict, List, Any, Optional


class AlertEngine:
    """Manages alert lifecycle with deduplication, 3-window hysteresis, and escalation."""

    def __init__(self):
        # State: (vehicle_id, subsystem) -> tracking state
        self.active_alerts: Dict[str, Dict[str, Any]] = {}
        self.degradation_counters: Dict[str, int] = {}
        self.healthy_counters: Dict[str, int] = {}

    def process_subsystems(
        self,
        vehicle_id: str,
        ts: str,
        subsystems: Dict[str, float],
        features: Dict[str, Any],
        raw_record: Dict[str, Any],
    ) -> List[Dict[str, Any]]:
        generated_alerts = []

        for sub, score in subsystems.items():
            key = f"{vehicle_id}:{sub}"

            # Check if degraded
            if score < 70.0:
                self.healthy_counters[key] = 0
                self.degradation_counters[key] = self.degradation_counters.get(key, 0) + 1

                # 3-window hysteresis trigger
                if self.degradation_counters[key] >= 3:
                    severity = "CRITICAL" if score < 50.0 else "HIGH"
                    title = f"{sub.capitalize()} subsystem degradation detected"
                    
                    if sub == "cooling":
                        title = "Coolant temp rising abnormally"
                        evidence = {
                            "slope_c_per_min": features.get("coolant_slope_c_per_min"),
                            "load_adj_temp": raw_record.get("coolant_temp_c"),
                            "score": score
                        }
                    elif sub == "tyres":
                        title = "Tyre pressure loss detected (slow puncture)"
                        evidence = {"tyre_slopes": features.get("tyre_slopes"), "score": score}
                    elif sub == "battery":
                        title = "Battery voltage dropping under load"
                        evidence = {"voltage": raw_record.get("battery_v"), "score": score}
                    else:
                        evidence = {"score": score}

                    if key not in self.active_alerts:
                        alert = {
                            "alert_id": str(uuid.uuid4()),
                            "vehicle_id": vehicle_id,
                            "ts": ts,
                            "subsystem": sub,
                            "severity": severity,
                            "title": title,
                            "evidence": evidence,
                            "state": "OPEN",
                            "windows_active": 1,
                        }
                        self.active_alerts[key] = alert
                        generated_alerts.append(alert)
                    else:
                        # Existing alert: update and escalate if worsening
                        existing = self.active_alerts[key]
                        existing["windows_active"] += 1
                        if existing["severity"] != "CRITICAL" and score < 50.0:
                            existing["severity"] = "CRITICAL"
                            existing["title"] = f"{title} [ESCALATED TO CRITICAL]"
                            generated_alerts.append(existing)
            else:
                # Subsystem is healthy
                self.degradation_counters[key] = 0
                if key in self.active_alerts:
                    self.healthy_counters[key] = self.healthy_counters.get(key, 0) + 1
                    # Clear after 5 healthy consecutive windows
                    if self.healthy_counters[key] >= 5:
                        cleared = dict(self.active_alerts[key])
                        cleared["state"] = "RESOLVED"
                        cleared["ts"] = ts
                        del self.active_alerts[key]
                        del self.healthy_counters[key]
                        generated_alerts.append(cleared)

        return generated_alerts
