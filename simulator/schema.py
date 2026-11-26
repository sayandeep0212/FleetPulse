from datetime import datetime, timezone
from typing import Dict, Optional, Any

try:
    from pydantic import BaseModel, Field

    class TyrePressure(BaseModel):
        fl: float
        fr: float
        rl: float
        rr: float

    class TelemetryRecord(BaseModel):
        vehicle_id: str
        ts: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
        lat: float
        lon: float
        speed_kmph: float
        rpm: int
        engine_load_pct: float
        coolant_temp_c: float
        oil_pressure_psi: float
        battery_v: float
        vibration_g: float
        tyre_psi: TyrePressure
        brake_pad_mm: float
        brake_temp_c: float
        odometer_km: float
        dtc: Optional[str] = None
        sim: bool = True

    class SimControlCommand(BaseModel):
        vehicle_id: str
        action: str
        scenario: Optional[str] = None
        params: Optional[Dict[str, float]] = None

except ImportError:
    # Lightweight pure-Python fallback when Pydantic is not installed
    class TyrePressure:
        def __init__(self, fl: float, fr: float, rl: float, rr: float):
            self.fl = float(fl)
            self.fr = float(fr)
            self.rl = float(rl)
            self.rr = float(rr)

        def model_dump(self) -> Dict[str, float]:
            return {"fl": self.fl, "fr": self.fr, "rl": self.rl, "rr": self.rr}

    class TelemetryRecord:
        def __init__(
            self,
            vehicle_id: str,
            lat: float,
            lon: float,
            speed_kmph: float,
            rpm: int,
            engine_load_pct: float,
            coolant_temp_c: float,
            oil_pressure_psi: float,
            battery_v: float,
            vibration_g: float,
            tyre_psi: Any,
            brake_pad_mm: float,
            brake_temp_c: float,
            odometer_km: float,
            ts: Optional[str] = None,
            dtc: Optional[str] = None,
            sim: bool = True,
        ):
            self.vehicle_id = str(vehicle_id)
            self.ts = ts or datetime.now(timezone.utc).isoformat()
            self.lat = float(lat)
            self.lon = float(lon)
            self.speed_kmph = float(speed_kmph)
            self.rpm = int(rpm)
            self.engine_load_pct = float(engine_load_pct)
            self.coolant_temp_c = float(coolant_temp_c)
            self.oil_pressure_psi = float(oil_pressure_psi)
            self.battery_v = float(battery_v)
            self.vibration_g = float(vibration_g)
            if isinstance(tyre_psi, dict):
                self.tyre_psi = TyrePressure(**tyre_psi)
            elif isinstance(tyre_psi, TyrePressure):
                self.tyre_psi = tyre_psi
            else:
                self.tyre_psi = TyrePressure(32.0, 32.0, 32.0, 32.0)
            self.brake_pad_mm = float(brake_pad_mm)
            self.brake_temp_c = float(brake_temp_c)
            self.odometer_km = float(odometer_km)
            self.dtc = dtc
            self.sim = bool(sim)

        def model_dump(self) -> Dict[str, Any]:
            return {
                "vehicle_id": self.vehicle_id,
                "ts": self.ts,
                "lat": self.lat,
                "lon": self.lon,
                "speed_kmph": self.speed_kmph,
                "rpm": self.rpm,
                "engine_load_pct": self.engine_load_pct,
                "coolant_temp_c": self.coolant_temp_c,
                "oil_pressure_psi": self.oil_pressure_psi,
                "battery_v": self.battery_v,
                "vibration_g": self.vibration_g,
                "tyre_psi": self.tyre_psi.model_dump() if hasattr(self.tyre_psi, "model_dump") else self.tyre_psi,
                "brake_pad_mm": self.brake_pad_mm,
                "brake_temp_c": self.brake_temp_c,
                "odometer_km": self.odometer_km,
                "dtc": self.dtc,
                "sim": self.sim,
            }

    class SimControlCommand:
        def __init__(self, vehicle_id: str, action: str, scenario: Optional[str] = None, params: Optional[Dict[str, float]] = None):
            self.vehicle_id = str(vehicle_id)
            self.action = str(action)
            self.scenario = scenario
            self.params = params or {}
