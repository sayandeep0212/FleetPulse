from typing import Dict, Any, Tuple


def score_subsystems(record: Dict[str, Any], features: Dict[str, Any]) -> Tuple[Dict[str, float], float, str]:
    """Computes explainable 0-100 subsystem scores and overall vehicle status.
    
    Returns:
        (subsystem_scores, overall_health_score, status)
    """
    # 1. Cooling Subsystem
    # Normal: residual near 0, slope near 0. Fault: residual > 8, slope > 0.15 °C/min
    c_temp = record.get("coolant_temp_c", 85.0)
    c_residual = features.get("coolant_residual_c", 0.0)
    c_slope = features.get("coolant_slope_c_per_min", 0.0)
    
    cooling_penalty = 0.0
    if c_temp >= 105.0:
        cooling_penalty += 50.0 + (c_temp - 105.0) * 5.0
    elif c_temp >= 98.0:
        cooling_penalty += 20.0 + (c_temp - 98.0) * 4.0
        
    if c_residual > 5.0:
        cooling_penalty += min(30.0, (c_residual - 5.0) * 3.0)
    if c_slope > 0.1:
        cooling_penalty += min(40.0, c_slope * 60.0)
        
    score_cooling = max(0.0, min(100.0, 100.0 - cooling_penalty))

    # 2. Battery Subsystem
    b_v = record.get("battery_v", 13.8)
    b_slope = features.get("battery_slope_v_per_min", 0.0)
    battery_penalty = 0.0
    if b_v < 11.8:
        battery_penalty += 50.0 + (11.8 - b_v) * 25.0
    elif b_v < 12.8:
        battery_penalty += (12.8 - b_v) * 20.0
    if b_slope < -0.01:
        battery_penalty += min(30.0, abs(b_slope) * 1000.0)
    score_battery = max(0.0, min(100.0, 100.0 - battery_penalty))

    # 3. Tyres Subsystem
    tyre_slopes = features.get("tyre_slopes", {})
    tyre_deltas = features.get("tyre_deltas_psi", {})
    tyres_penalty = 0.0
    for w in ["fl", "fr", "rl", "rr"]:
        slope = tyre_slopes.get(w, 0.0)
        delta = tyre_deltas.get(w, 0.0)
        if slope < -0.03:
            tyres_penalty = max(tyres_penalty, min(50.0, abs(slope) * 500.0))
        if delta < -4.0:
            tyres_penalty = max(tyres_penalty, min(60.0, abs(delta) * 10.0))
    score_tyres = max(0.0, min(100.0, 100.0 - tyres_penalty))

    # 4. Brakes Subsystem
    pad_mm = record.get("brake_pad_mm", 8.0)
    brake_temp = record.get("brake_temp_c", 65.0)
    brakes_penalty = 0.0
    if pad_mm < 2.0:
        brakes_penalty += 60.0
    elif pad_mm < 4.0:
        brakes_penalty += 30.0 + (4.0 - pad_mm) * 15.0
    if brake_temp > 250.0:
        brakes_penalty += min(30.0, (brake_temp - 250.0) * 0.2)
    score_brakes = max(0.0, min(100.0, 100.0 - brakes_penalty))

    # 5. Engine Subsystem
    vib_rms = features.get("vibration_rms_g", 0.15)
    oil_psi = record.get("oil_pressure_psi", 35.0)
    engine_penalty = 0.0
    if vib_rms > 0.4:
        engine_penalty += min(50.0, (vib_rms - 0.4) * 100.0)
    if oil_psi < 20.0:
        engine_penalty += 40.0 + (20.0 - oil_psi) * 2.0
    if record.get("dtc"):
        engine_penalty += 25.0
    score_engine = max(0.0, min(100.0, 100.0 - engine_penalty))

    subsystems = {
        "cooling": round(score_cooling, 1),
        "battery": round(score_battery, 1),
        "tyres": round(score_tyres, 1),
        "brakes": round(score_brakes, 1),
        "engine": round(score_engine, 1),
    }

    # Minimum subsystem score drives overall health (weakest link principle)
    # Weighted composite: 0.5 * min_subsystem + 0.5 * mean_subsystem
    min_sub = min(subsystems.values())
    avg_sub = sum(subsystems.values()) / len(subsystems)
    overall_health = round(0.6 * min_sub + 0.4 * avg_sub, 1)

    # Status classification per docs/08
    min_sub = min(subsystems.values())
    if min_sub < 50.0 or overall_health < 50.0:
        status = "CRITICAL"
    elif min_sub < 70.0 or overall_health < 70.0:
        status = "WARNING"
    elif min_sub < 85.0 or overall_health < 85.0:
        status = "WATCH"
    else:
        status = "OK"

    # Any hard limit breach forces CRITICAL
    if c_temp >= 110.0 or b_v < 11.2 or min(record.get("tyre_psi", {}).values() or [32]) < 20.0 or pad_mm < 1.5:
        status = "CRITICAL"

    return subsystems, overall_health, status
