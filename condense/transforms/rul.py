from typing import Dict, Any, Optional

FAILURE_THRESHOLDS = {
    "cooling": 110.0,       # °C
    "battery": 11.2,        # V
    "tyres": 22.0,          # PSI
    "brakes": 1.5,          # mm pad
    "engine_vib": 0.8,      # g RMS
}


def estimate_rul(record: Dict[str, Any], features: Dict[str, Any]) -> Dict[str, Optional[int]]:
    """Estimates Remaining Useful Life (RUL) in simulated days by linear slope extrapolation.
    
    Returns:
        dict of {subsystem: days_to_failure or None}
    """
    rul_days: Dict[str, Optional[int]] = {}

    # 1. Cooling RUL: extrapolation until coolant_temp reaches 110 °C
    c_temp = record.get("coolant_temp_c", 85.0)
    c_slope = features.get("coolant_slope_c_per_min", 0.0)
    if c_slope > 0.05 and c_temp < FAILURE_THRESHOLDS["cooling"]:
        minutes_left = (FAILURE_THRESHOLDS["cooling"] - c_temp) / c_slope
        # In simulated operations, 1 operational day = ~480 operating minutes (8 hours)
        days = max(1, min(30, int(minutes_left / 480.0) + 1))
        rul_days["cooling"] = days
    else:
        rul_days["cooling"] = None

    # 2. Battery RUL: extrapolation until battery drops to 11.2V
    b_v = record.get("battery_v", 13.8)
    b_slope = features.get("battery_slope_v_per_min", 0.0)
    if b_slope < -0.005 and b_v > FAILURE_THRESHOLDS["battery"]:
        minutes_left = (b_v - FAILURE_THRESHOLDS["battery"]) / abs(b_slope)
        days = max(1, min(30, int(minutes_left / 480.0) + 1))
        rul_days["battery"] = days
    else:
        rul_days["battery"] = None

    # 3. Tyres RUL: lowest tyre PSI approaching 22 PSI
    tyres = record.get("tyre_psi", {})
    tyre_slopes = features.get("tyre_slopes", {})
    min_tyre_rul = None
    for w in ["fl", "fr", "rl", "rr"]:
        psi = tyres.get(w, 32.0)
        slope = tyre_slopes.get(w, 0.0)
        if slope < -0.02 and psi > FAILURE_THRESHOLDS["tyres"]:
            minutes_left = (psi - FAILURE_THRESHOLDS["tyres"]) / abs(slope)
            days = max(1, min(30, int(minutes_left / 480.0) + 1))
            if min_tyre_rul is None or days < min_tyre_rul:
                min_tyre_rul = days
    rul_days["tyres"] = min_tyre_rul

    # 4. Brakes RUL
    pad_mm = record.get("brake_pad_mm", 8.0)
    if pad_mm < 3.0:
        rul_days["brakes"] = max(1, int((pad_mm - 1.5) * 5.0))
    else:
        rul_days["brakes"] = None

    return rul_days
