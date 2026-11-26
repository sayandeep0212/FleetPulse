from typing import Dict, List, Any, Optional
from condense.transforms.validation import validate_telemetry
from condense.transforms.enrichment import enrich_telemetry
from condense.transforms.features import VehicleFeatureWindow
from condense.transforms.scoring import score_subsystems
from condense.transforms.rul import estimate_rul
from condense.transforms.alerts import AlertEngine
from condense.transforms.recommendations import generate_recommendations


class CondensePipelineEngine:
    """Core Condense Streaming Pipeline Engine.
    
    Executes stages:
    1. Ingest & Validate -> invalid to DLQ
    2. Enrich with static vehicle specs
    3. Windowed feature extraction (EWMA, slopes, RMS, residuals)
    4. Subsystem & overall health scoring
    5. Remaining Useful Life (RUL) estimation
    6. Alert engine (dedupe, hysteresis, escalation)
    7. Prescriptive maintenance recommendations
    """

    def __init__(self):
        self.windows: Dict[str, VehicleFeatureWindow] = {}
        self.alert_engine = AlertEngine()

    def process_telemetry(self, raw_record: Dict[str, Any]) -> Dict[str, Any]:
        """Processes one raw telemetry message through the full pipeline.
        
        Returns dict containing:
            "is_valid": bool,
            "dlq_record": Optional[dict],
            "scored_record": Optional[dict],
            "alerts": List[dict],
            "recommendation": Optional[dict]
        """
        # Stage 1: Validate
        is_valid, record, dlq_record = validate_telemetry(raw_record)
        if not is_valid:
            return {
                "is_valid": False,
                "dlq_record": dlq_record,
                "scored_record": None,
                "alerts": [],
                "recommendation": None,
            }

        # Stage 2: Enrich
        enriched = enrich_telemetry(record)
        vid = enriched["vehicle_id"]
        ts = enriched["ts"]

        # Stage 3: Windowed features
        if vid not in self.windows:
            self.windows[vid] = VehicleFeatureWindow(window_size=15)
        features = self.windows[vid].update(enriched)

        # Stage 4: Scoring
        subsystems, health_score, status = score_subsystems(enriched, features)

        # Stage 5: RUL
        rul_days = estimate_rul(enriched, features)

        # Stage 6: Alerts
        alerts = self.alert_engine.process_subsystems(
            vehicle_id=vid,
            ts=ts,
            subsystems=subsystems,
            features=features,
            raw_record=enriched,
        )

        # Stage 7: Recommendations
        rec = generate_recommendations(
            vehicle_id=vid,
            ts=ts,
            subsystems=subsystems,
            overall_health=health_score,
        )

        scored_record = {
            "vehicle_id": vid,
            "ts": ts,
            "health_score": health_score,
            "subsystems": subsystems,
            "status": status,
            "rul_days": rul_days,
            "features": features,
            "lat": enriched.get("lat"),
            "lon": enriched.get("lon"),
            "speed_kmph": enriched.get("speed_kmph"),
            "metadata": enriched.get("metadata"),
            "sim": True,
        }

        return {
            "is_valid": True,
            "dlq_record": None,
            "scored_record": scored_record,
            "alerts": alerts,
            "recommendation": rec,
        }
