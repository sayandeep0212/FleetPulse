import random
from typing import Dict, Any, Optional
from simulator.physics import VehiclePhysicalState


class FaultScenario:
    """Base class for fault scenarios with onset, ramp, and severity."""
    def __init__(self, name: str, params: Optional[Dict[str, Any]] = None):
        self.name = name
        self.params = params or {}
        self.active = False
        self.elapsed_sim_minutes = 0.0

    def start(self):
        self.active = True
        self.elapsed_sim_minutes = 0.0

    def clear(self):
        self.active = False
        self.elapsed_sim_minutes = 0.0

    def apply(self, state: VehiclePhysicalState, dt_minutes: float, rng: random.Random) -> None:
        if not self.active:
            return
        self.elapsed_sim_minutes += dt_minutes
        self._apply_effect(state, dt_minutes, rng)

    def _apply_effect(self, state: VehiclePhysicalState, dt_minutes: float, rng: random.Random) -> None:
        raise NotImplementedError


class CoolantLeakFault(FaultScenario):
    """Coolant leak: temperature offset climbs +0.1 to +0.3 °C/min until > 110 °C."""
    def __init__(self, params: Optional[Dict[str, Any]] = None):
        super().__init__("coolant_leak", params)
        self.rate = self.params.get("rate_c_per_min", 0.2)

    def _apply_effect(self, state: VehiclePhysicalState, dt_minutes: float, rng: random.Random) -> None:
        increment = self.rate * dt_minutes
        state.coolant_temp_c += increment


class BatteryDegradeFault(FaultScenario):
    """Battery degradation: voltage drops 0.01V/min, larger sag at idle."""
    def __init__(self, params: Optional[Dict[str, Any]] = None):
        super().__init__("battery_degrade", params)
        self.drop_rate = self.params.get("drop_v_per_min", 0.015)

    def _apply_effect(self, state: VehiclePhysicalState, dt_minutes: float, rng: random.Random) -> None:
        sag = 0.4 if state.rpm < 900 else 0.1
        state.battery_v = max(10.5, state.battery_v - (self.drop_rate * dt_minutes) - sag * 0.05)


class SlowPunctureFault(FaultScenario):
    """Slow puncture: loss of ~0.05 PSI/min on target wheel."""
    def __init__(self, params: Optional[Dict[str, Any]] = None):
        super().__init__("slow_puncture", params)
        self.target_wheel = self.params.get("wheel", "fl")
        self.leak_rate = self.params.get("leak_psi_per_min", 0.06)

    def _apply_effect(self, state: VehiclePhysicalState, dt_minutes: float, rng: random.Random) -> None:
        if self.target_wheel in state.tyre_psi:
            current = state.tyre_psi[self.target_wheel]
            state.tyre_psi[self.target_wheel] = max(14.0, current - self.leak_rate * dt_minutes)


class BrakeWearFault(FaultScenario):
    """Brake wear: pad_mm decays rapidly, brake temp spikes on braking."""
    def __init__(self, params: Optional[Dict[str, Any]] = None):
        super().__init__("brake_wear", params)
        self.wear_rate = self.params.get("wear_mm_per_min", 0.02)

    def _apply_effect(self, state: VehiclePhysicalState, dt_minutes: float, rng: random.Random) -> None:
        state.brake_pad_mm = max(1.0, state.brake_pad_mm - self.wear_rate * dt_minutes)
        state.brake_temp_c = min(400.0, state.brake_temp_c + 15.0 * dt_minutes)


class BearingWearFault(FaultScenario):
    """Bearing wear: vibration_g multiplier ramps up from 1.0 to 3.0."""
    def __init__(self, params: Optional[Dict[str, Any]] = None):
        super().__init__("bearing_wear", params)

    def _apply_effect(self, state: VehiclePhysicalState, dt_minutes: float, rng: random.Random) -> None:
        mult = min(3.2, 1.0 + (self.elapsed_sim_minutes * 0.15))
        state.vibration_g *= mult


class LowOilFault(FaultScenario):
    """Low oil pressure: oil pressure drops ~30% with RPM."""
    def __init__(self, params: Optional[Dict[str, Any]] = None):
        super().__init__("low_oil", params)

    def _apply_effect(self, state: VehiclePhysicalState, dt_minutes: float, rng: random.Random) -> None:
        state.oil_pressure_psi = max(12.0, state.oil_pressure_psi * 0.70)


class RandomDtcFault(FaultScenario):
    """Random diagnostic trouble code emitted."""
    CODES = ["P0117", "P0300", "P0420", "P0171", "P0500"]

    def __init__(self, params: Optional[Dict[str, Any]] = None):
        super().__init__("random_dtc", params)

    def _apply_effect(self, state: VehiclePhysicalState, dt_minutes: float, rng: random.Random) -> None:
        if not state.dtc:
            state.dtc = self.params.get("dtc_code", rng.choice(self.CODES))


def create_fault_scenario(name: str, params: Optional[Dict[str, Any]] = None) -> FaultScenario:
    scenarios = {
        "coolant_leak": CoolantLeakFault,
        "battery_degrade": BatteryDegradeFault,
        "slow_puncture": SlowPunctureFault,
        "brake_wear": BrakeWearFault,
        "bearing_wear": BearingWearFault,
        "low_oil": LowOilFault,
        "random_dtc": RandomDtcFault,
    }
    cls = scenarios.get(name)
    if not cls:
        raise ValueError(f"Unknown fault scenario: {name}")
    return cls(params)
