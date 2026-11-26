# 04 – Synthetic Data Simulator Spec

## Fleet
15 vehicles (`TRK-001..015`), routes as hard-coded synthetic polylines around Kolkata (no real person's location data). Mark every message `"sim": true`.

## Normal behaviour model
- speed: smooth random walk 0–80 km/h, stops at junctions.
- rpm ≈ f(speed, gear) + noise; engine_load ≈ f(accel, slope).
- coolant_temp: first-order lag toward 85–95 °C depending on load.
- oil_pressure ∝ rpm; battery_v 13.4–14.2 running; vibration ∝ rpm with noise.
- tyre_psi ~ 32 ± 0.3 noise; brake_pad_mm decays very slowly; odometer integrates speed.

## Fault scenarios (state machines with onset, ramp, severity)
1. `coolant_leak`: coolant offset += 0.05–0.3 °C/min until >110.
2. `battery_degrade`: battery_v drops 0.01 V/min, bigger sag at idle.
3. `slow_puncture(wheel)`: -0.05 PSI/min on one wheel.
4. `brake_wear`: pad_mm decays fast; brake_temp spikes on braking.
5. `bearing_wear`: vibration_g multiplier ramps 1.0 -> 3.0.
6. `low_oil`: oil_pressure -30% with rpm.
7. `random_dtc`: emit P0xxx code.
Time-compression: `SIM_SPEEDUP` env (e.g. 60x) so a "week" of degradation shows in minutes during demo.

## Control
Consume `vehicle.sim.control` `{vehicle_id, action: inject|clear, scenario, params}`.
Also provide a "demo script" mode that auto-runs: healthy 60s -> inject cooling fault on TRK-007 -> alert -> recommendation.

## Rules
Rate: 1 msg/s/vehicle max. Include occasional bad records (null, out-of-range) to demo the validation stage.
Deterministic seed via `SIM_SEED`.
