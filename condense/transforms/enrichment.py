from typing import Dict, Any

# Static fleet registry metadata
FLEET_METADATA: Dict[str, Dict[str, Any]] = {
    f"TRK-{i:03d}": {
        "vehicle_type": "Heavy Commercial Hauler" if i % 2 == 1 else "Medium Delivery Truck",
        "make_model": "Tata Prima 5530.S" if i % 2 == 1 else "Eicher Pro 3015",
        "model_year": 2023 - (i % 4),
        "engine_displacement_l": 6.7 if i % 2 == 1 else 3.8,
        "max_payload_tons": 35.0 if i % 2 == 1 else 15.0,
        "nominal_battery_v": 13.8,
        "nominal_tyre_psi": 32.0,
        "nominal_coolant_temp_c": 88.0,
        "service_interval_km": 20000,
    }
    for i in range(1, 16)
}

DEFAULT_METADATA = {
    "vehicle_type": "Commercial Fleet Truck",
    "make_model": "Generic Fleet Hauler",
    "model_year": 2022,
    "engine_displacement_l": 5.0,
    "max_payload_tons": 25.0,
    "nominal_battery_v": 13.8,
    "nominal_tyre_psi": 32.0,
    "nominal_coolant_temp_c": 88.0,
    "service_interval_km": 20000,
}


def enrich_telemetry(record: Dict[str, Any]) -> Dict[str, Any]:
    """Enriches valid telemetry with static vehicle specifications."""
    vid = record.get("vehicle_id", "")
    metadata = FLEET_METADATA.get(vid, DEFAULT_METADATA)
    enriched = dict(record)
    enriched["metadata"] = metadata
    return enriched
