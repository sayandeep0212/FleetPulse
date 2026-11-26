import logging
import random
from datetime import datetime, timezone
from typing import Dict, List, Optional, Any
from simulator.schema import TelemetryRecord, TyrePressure
from simulator.physics import (
    VehiclePhysicalState,
    create_initial_vehicle_state,
    step_physics,
)
from simulator.faults import FaultScenario, create_fault_scenario

logger = logging.getLogger("simulator.engine")


class SimulationEngine:
    """Manages multi-vehicle simulation states, active fault scenarios, and record generation."""

    def __init__(self, vehicle_count: int = 15, seed: int = 42, speedup: float = 1.0):
        self.vehicle_count = min(15, vehicle_count)
        self.speedup = speedup
        self.rng = random.Random(seed)
        self.vehicles: Dict[str, VehiclePhysicalState] = {}
        self.active_faults: Dict[str, List[FaultScenario]] = {}

        for i in range(1, self.vehicle_count + 1):
            vid = f"TRK-{i:03d}"
            self.vehicles[vid] = create_initial_vehicle_state(vid, self.rng)
            self.active_faults[vid] = []

    def inject_fault(self, vehicle_id: str, scenario_name: str, params: Optional[Dict[str, Any]] = None):
        if vehicle_id not in self.vehicles:
            logger.warning("Attempted to inject fault into unknown vehicle: %s", vehicle_id)
            return
        scenario = create_fault_scenario(scenario_name, params)
        scenario.start()
        self.active_faults[vehicle_id].append(scenario)
        logger.info("Injected fault %s into %s", scenario_name, vehicle_id)

    def clear_faults(self, vehicle_id: str, scenario_name: Optional[str] = None):
        if vehicle_id not in self.vehicles:
            return
        if scenario_name:
            self.active_faults[vehicle_id] = [
                f for f in self.active_faults[vehicle_id] if f.name != scenario_name
            ]
        else:
            self.active_faults[vehicle_id] = []
        # Clear DTC if any
        self.vehicles[vehicle_id].dtc = None
        logger.info("Cleared faults on %s", vehicle_id)

    def step(self, dt_seconds: float = 1.0, inject_bad_record: bool = False) -> List[Dict[str, Any]]:
        """Advances physics by dt_seconds and generates one telemetry record per vehicle."""
        dt_minutes = (dt_seconds * self.speedup) / 60.0
        records = []

        for vid, state in self.vehicles.items():
            # Step natural physics
            step_physics(state, dt_seconds, self.rng, self.speedup)

            # Apply active fault scenarios
            for fault in self.active_faults[vid]:
                fault.apply(state, dt_minutes, self.rng)

            # Bad record injection (1 in 500 or forced) to demonstrate validation DLQ
            if inject_bad_record or self.rng.random() < 0.002:
                bad_rec = {
                    "vehicle_id": vid,
                    "ts": datetime.now(timezone.utc).isoformat(),
                    "lat": 999.0,  # Invalid lat
                    "lon": 88.36,
                    "speed_kmph": -50.0,  # Invalid speed
                    "rpm": 99999,
                    "engine_load_pct": 200.0,
                    "coolant_temp_c": 999.0,  # Out of range
                    "oil_pressure_psi": -10.0,
                    "battery_v": 0.0,
                    "vibration_g": -5.0,
                    "tyre_psi": {"fl": -1.0, "fr": 32.0, "rl": 32.0, "rr": 32.0},
                    "brake_pad_mm": -1.0,
                    "brake_temp_c": 1200.0,
                    "odometer_km": -100.0,
                    "dtc": None,
                    "sim": True,
                }
                records.append(bad_rec)
                continue

            rec = TelemetryRecord(
                vehicle_id=vid,
                ts=datetime.now(timezone.utc).isoformat(),
                lat=round(state.lat, 5),
                lon=round(state.lon, 5),
                speed_kmph=round(state.speed_kmph, 1),
                rpm=state.rpm,
                engine_load_pct=round(state.engine_load_pct, 1),
                coolant_temp_c=round(state.coolant_temp_c, 1),
                oil_pressure_psi=round(state.oil_pressure_psi, 1),
                battery_v=round(state.battery_v, 2),
                vibration_g=round(state.vibration_g, 3),
                tyre_psi=TyrePressure(
                    fl=round(state.tyre_psi["fl"], 1),
                    fr=round(state.tyre_psi["fr"], 1),
                    rl=round(state.tyre_psi["rl"], 1),
                    rr=round(state.tyre_psi["rr"], 1),
                ),
                brake_pad_mm=round(state.brake_pad_mm, 2),
                brake_temp_c=round(state.brake_temp_c, 1),
                odometer_km=round(state.odometer_km, 1),
                dtc=state.dtc,
                sim=True,
            )
            records.append(rec.model_dump())

        return records
