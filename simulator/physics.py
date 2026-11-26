import math
import random
from dataclasses import dataclass, field
from typing import List, Tuple, Dict, Any, Optional

# Synthetic route polylines around Kolkata (strictly synthetic waypoints)
KOLKATA_ROUTES: Dict[str, List[Tuple[float, float]]] = {
    f"TRK-{i:03d}": [
        (22.5726 + (i * 0.005) + math.sin(j * 0.4) * 0.02, 
         88.3639 + (i * 0.005) + math.cos(j * 0.4) * 0.02)
        for j in range(20)
    ]
    for i in range(1, 16)
}


@dataclass
class VehiclePhysicalState:
    vehicle_id: str
    route_index: int = 0
    route_progress: float = 0.0
    lat: float = 22.5726
    lon: float = 88.3639
    speed_kmph: float = 0.0
    rpm: int = 800
    engine_load_pct: float = 20.0
    coolant_temp_c: float = 85.0
    oil_pressure_psi: float = 40.0
    battery_v: float = 13.8
    vibration_g: float = 0.15
    tyre_psi: Dict[str, float] = field(default_factory=lambda: {"fl": 32.0, "fr": 32.0, "rl": 32.0, "rr": 32.0})
    brake_pad_mm: float = 10.0
    brake_temp_c: float = 65.0
    odometer_km: float = 50000.0
    dtc: Optional[str] = None
    is_stopping: bool = False
    stop_ticks: int = 0


def create_initial_vehicle_state(vehicle_id: str, rng: random.Random) -> VehiclePhysicalState:
    route = KOLKATA_ROUTES.get(vehicle_id, KOLKATA_ROUTES["TRK-001"])
    initial_odo = 40000.0 + rng.uniform(0, 50000.0)
    initial_brake_pad = 7.0 + rng.uniform(0, 3.0)
    return VehiclePhysicalState(
        vehicle_id=vehicle_id,
        lat=route[0][0],
        lon=route[0][1],
        odometer_km=initial_odo,
        brake_pad_mm=initial_brake_pad,
    )


def step_physics(
    state: VehiclePhysicalState,
    dt_seconds: float,
    rng: random.Random,
    speedup: float = 1.0,
) -> None:
    """Updates vehicle physics over dt_seconds, taking speedup factor into account."""
    effective_dt = dt_seconds * speedup

    # Handle traffic stops
    if state.is_stopping:
        state.stop_ticks -= 1
        state.speed_kmph = max(0.0, state.speed_kmph - 15.0 * dt_seconds)
        if state.stop_ticks <= 0:
            state.is_stopping = False
    else:
        # Periodic stops (traffic signal simulation)
        if rng.random() < 0.02:
            state.is_stopping = True
            state.stop_ticks = int(rng.uniform(5, 15) / dt_seconds)
        else:
            # Smooth speed random walk between 20 and 75 km/h
            accel = rng.uniform(-4.0, 4.0)
            state.speed_kmph = min(80.0, max(0.0, state.speed_kmph + accel * dt_seconds))

    # Calculate RPM based on speed and gear approximation
    if state.speed_kmph < 2.0:
        state.rpm = int(800 + rng.uniform(-20, 20))
        state.engine_load_pct = 15.0 + rng.uniform(-2, 2)
    else:
        ratio = 35.0
        state.rpm = int(min(3200, max(1100, state.speed_kmph * ratio + rng.uniform(-50, 50))))
        state.engine_load_pct = min(95.0, max(20.0, 30.0 + (state.speed_kmph / 80.0) * 45.0 + rng.uniform(-5, 5)))

    # First-order thermal lag for coolant temperature (target: 85 - 95 °C based on load)
    target_temp = 83.0 + (state.engine_load_pct / 100.0) * 12.0
    alpha = min(1.0, (effective_dt / 60.0) * 0.1)
    state.coolant_temp_c += (target_temp - state.coolant_temp_c) * alpha + rng.uniform(-0.05, 0.05)

    # Oil pressure proportional to RPM (idle ~25 PSI, max ~55 PSI)
    base_oil = 25.0 + (state.rpm / 3200.0) * 30.0
    state.oil_pressure_psi = base_oil + rng.uniform(-0.5, 0.5)

    # Battery voltage (idle slight sag, running 13.6 - 14.2V)
    if state.rpm < 900:
        state.battery_v = 13.2 + rng.uniform(-0.1, 0.1)
    else:
        state.battery_v = 13.8 + rng.uniform(-0.1, 0.1)

    # Vibration proportional to RPM with noise
    state.vibration_g = max(0.05, (state.rpm / 3200.0) * 0.35 + rng.uniform(-0.02, 0.02))

    # Odometer and position updates
    dist_km = (state.speed_kmph * (effective_dt / 3600.0))
    state.odometer_km += dist_km

    # Brake pad slow wear
    state.brake_pad_mm = max(0.5, state.brake_pad_mm - (dist_km * 0.00005))
    if state.speed_kmph > 10 and state.is_stopping:
        state.brake_temp_c = min(350.0, state.brake_temp_c + 2.5 * dt_seconds)
    else:
        state.brake_temp_c = max(50.0, state.brake_temp_c - 0.5 * dt_seconds)

    # Update GPS polyline coordinates
    route = KOLKATA_ROUTES.get(state.vehicle_id, KOLKATA_ROUTES["TRK-001"])
    state.route_progress += (state.speed_kmph / 100.0) * (dt_seconds / 20.0)
    idx = int(state.route_progress) % len(route)
    next_idx = (idx + 1) % len(route)
    frac = state.route_progress - int(state.route_progress)
    state.lat = route[idx][0] + (route[next_idx][0] - route[idx][0]) * frac
    state.lon = route[idx][1] + (route[next_idx][1] - route[idx][1]) * frac
