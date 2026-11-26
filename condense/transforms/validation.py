from typing import Tuple, Dict, Any, Optional

# Physical range bounds for validation
BOUNDS = {
    "lat": (-90.0, 90.0),
    "lon": (-180.0, 180.0),
    "speed_kmph": (0.0, 180.0),
    "rpm": (0, 8000),
    "engine_load_pct": (0.0, 100.0),
    "coolant_temp_c": (-40.0, 160.0),
    "oil_pressure_psi": (0.0, 150.0),
    "battery_v": (8.0, 18.0),
    "vibration_g": (0.0, 10.0),
    "brake_pad_mm": (0.0, 20.0),
    "brake_temp_c": (0.0, 800.0),
    "odometer_km": (0.0, 2000000.0),
}

TYRE_BOUNDS = (10.0, 70.0)


def validate_telemetry(raw: Dict[str, Any]) -> Tuple[bool, Optional[Dict[str, Any]], Optional[Dict[str, Any]]]:
    """Validates raw telemetry message against schema and physical bounds.
    
    Returns:
        (is_valid, valid_record, error_dlq_record)
    """
    if not isinstance(raw, dict):
        return False, None, {"raw": raw, "reason": "Payload is not a JSON object"}

    required_fields = ["vehicle_id", "ts", "lat", "lon", "speed_kmph", "rpm",
                       "engine_load_pct", "coolant_temp_c", "oil_pressure_psi",
                       "battery_v", "vibration_g", "tyre_psi", "brake_pad_mm",
                       "brake_temp_c", "odometer_km", "sim"]
    
    for f in required_fields:
        if f not in raw:
            return False, None, {
                "vehicle_id": raw.get("vehicle_id", "UNKNOWN"),
                "raw": raw,
                "reason": f"Missing required field: {f}"
            }

    # Range checks
    for field, (low, high) in BOUNDS.items():
        val = raw.get(field)
        if val is None or not (low <= val <= high):
            return False, None, {
                "vehicle_id": raw.get("vehicle_id"),
                "raw": raw,
                "reason": f"Field '{field}' with value {val} out of physical bounds [{low}, {high}]"
            }

    # Tyre pressure check
    tyres = raw.get("tyre_psi", {})
    for wheel in ["fl", "fr", "rl", "rr"]:
        val = tyres.get(wheel)
        if val is None or not (TYRE_BOUNDS[0] <= val <= TYRE_BOUNDS[1]):
            return False, None, {
                "vehicle_id": raw.get("vehicle_id"),
                "raw": raw,
                "reason": f"Tyre '{wheel}' pressure {val} out of bounds {TYRE_BOUNDS}"
            }

    return True, raw, None
