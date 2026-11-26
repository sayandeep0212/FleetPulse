from typing import Dict, List, Any, Optional

RECOMMENDATION_CATALOG = {
    "cooling": {
        "action": "Inspect coolant hoses & radiator; check for leaks or pump failure",
        "urgency": "WITHIN_48H",
        "est_downtime_h": 3,
    },
    "battery": {
        "action": "Test battery conductance and alternator charging circuit; replace cell if degraded",
        "urgency": "WITHIN_48H",
        "est_downtime_h": 2,
    },
    "tyres": {
        "action": "Inspect tyre for nail or slow valve leak; patch or replace immediately",
        "urgency": "IMMEDIATE",
        "est_downtime_h": 1,
    },
    "brakes": {
        "action": "Replace front/rear brake pads and inspect rotor wear",
        "urgency": "WITHIN_48H",
        "est_downtime_h": 4,
    },
    "engine": {
        "action": "Perform engine diagnostics: inspect drivetrain bearings and check oil levels",
        "urgency": "IMMEDIATE",
        "est_downtime_h": 6,
    },
}


def generate_recommendations(
    vehicle_id: str,
    ts: str,
    subsystems: Dict[str, float],
    overall_health: float,
) -> Optional[Dict[str, Any]]:
    """Generates prescriptive maintenance recommendations for degraded vehicles."""
    worst_sub, worst_score = min(subsystems.items(), key=lambda item: item[1])
    if worst_score >= 70.0 and overall_health >= 70.0:
        return None
    spec = RECOMMENDATION_CATALOG.get(worst_sub, {
        "action": "Perform full vehicle safety inspection",
        "urgency": "NEXT_SCHEDULED",
        "est_downtime_h": 2,
    })

    urgency = "IMMEDIATE" if worst_score < 50.0 else spec["urgency"]

    # Priority rank: higher priority (lower rank number) for lower health
    priority_rank = 1 if worst_score < 40.0 else (2 if worst_score < 60.0 else 3)

    return {
        "vehicle_id": vehicle_id,
        "ts": ts,
        "subsystem": worst_sub,
        "action": spec["action"],
        "urgency": urgency,
        "est_downtime_h": spec["est_downtime_h"],
        "priority_rank": priority_rank,
        "current_score": worst_score,
    }
