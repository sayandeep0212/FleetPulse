import math
from typing import Dict, List, Any


def compute_linear_slope(values: List[float], dt_minutes: float = 0.1667) -> float:
    """Calculates linear regression slope (change per minute) over sequential observations."""
    n = len(values)
    if n < 2:
        return 0.0
    x = [i * dt_minutes for i in range(n)]
    mean_x = sum(x) / n
    mean_y = sum(values) / n
    denom = sum((xi - mean_x) ** 2 for xi in x)
    if denom == 0:
        return 0.0
    numer = sum((xi - mean_x) * (yi - mean_y) for xi, yi in zip(x, values))
    return numer / denom


class VehicleFeatureWindow:
    """Maintains sliding observations and extracts windowed statistical features per vehicle."""

    def __init__(self, window_size: int = 15):
        self.window_size = window_size
        self.coolant_temps: List[float] = []
        self.battery_voltages: List[float] = []
        self.vibrations: List[float] = []
        self.tyre_pressures: Dict[str, List[float]] = {
            "fl": [], "fr": [], "rl": [], "rr": []
        }

    def update(self, record: Dict[str, Any]) -> Dict[str, Any]:
        c_temp = record.get("coolant_temp_c", 85.0)
        b_volt = record.get("battery_v", 13.8)
        vib = record.get("vibration_g", 0.15)
        load = record.get("engine_load_pct", 30.0)
        tyres = record.get("tyre_psi", {})

        # Append to buffers
        self.coolant_temps.append(c_temp)
        if len(self.coolant_temps) > self.window_size:
            self.coolant_temps.pop(0)

        self.battery_voltages.append(b_volt)
        if len(self.battery_voltages) > self.window_size:
            self.battery_voltages.pop(0)

        self.vibrations.append(vib)
        if len(self.vibrations) > self.window_size:
            self.vibrations.pop(0)

        for w in ["fl", "fr", "rl", "rr"]:
            self.tyre_pressures[w].append(tyres.get(w, 32.0))
            if len(self.tyre_pressures[w]) > self.window_size:
                self.tyre_pressures[w].pop(0)

        # Feature 1: Coolant slope (°C/min) & load-adjusted temperature residual
        coolant_slope = compute_linear_slope(self.coolant_temps)
        expected_temp = 80.0 + 0.25 * load
        coolant_residual = c_temp - expected_temp

        # Feature 2: Battery slope (V/min)
        battery_slope = compute_linear_slope(self.battery_voltages)

        # Feature 3: Vibration RMS
        vib_rms = math.sqrt(sum(v ** 2 for v in self.vibrations) / len(self.vibrations))

        # Feature 4: Tyre PSI slopes and delta vs mean
        current_tyres = [tyres.get(w, 32.0) for w in ["fl", "fr", "rl", "rr"]]
        mean_tyre_psi = sum(current_tyres) / 4.0
        tyre_slopes = {w: compute_linear_slope(self.tyre_pressures[w]) for w in ["fl", "fr", "rl", "rr"]}
        tyre_deltas = {w: tyres.get(w, 32.0) - mean_tyre_psi for w in ["fl", "fr", "rl", "rr"]}

        return {
            "coolant_slope_c_per_min": round(coolant_slope, 3),
            "coolant_residual_c": round(coolant_residual, 2),
            "battery_slope_v_per_min": round(battery_slope, 4),
            "vibration_rms_g": round(vib_rms, 3),
            "tyre_slopes": {w: round(s, 3) for w, s in tyre_slopes.items()},
            "tyre_deltas_psi": {w: round(d, 2) for w, d in tyre_deltas.items()},
            "mean_tyre_psi": round(mean_tyre_psi, 1),
        }
