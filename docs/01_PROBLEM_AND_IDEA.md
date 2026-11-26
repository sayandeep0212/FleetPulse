# 01 – Problem & Idea

## Mobility problem
Unplanned vehicle downtime. Reactive maintenance is costly and unsafe; fixed-interval maintenance wastes money. Telemetry exists but is not turned into actionable, early signals.

## Solution
Streaming predictive maintenance: continuously score each vehicle's subsystem health, detect degradation *trends* (not just threshold breaches), estimate time-to-failure, and recommend action with urgency.

## Subsystems & fault scenarios (simulated)
| Subsystem | Signals | Scenario | Early signal |
|---|---|---|---|
| Cooling | coolant_temp_c, engine_load | Coolant leak -> overheating | rising slope at same load |
| Battery/Electrical | battery_v, alternator_v | Battery degradation | low voltage under cranking/idle, downward trend |
| Tyres | tyre_psi_fl/fr/rl/rr, speed | Slow puncture | steady PSI drop in one wheel |
| Brakes | brake_pad_mm, brake_temp_c | Pad wear / overheating | thickness < threshold, temp spikes |
| Engine/Drivetrain | vibration_g, rpm, oil_pressure_psi | Bearing wear / low oil | vibration RMS rising, oil pressure drop |
| Fault codes | dtc_code | Random DTCs | new DTC appears |

## Differentiators (innovation 15%)
- Trend + context-aware scoring (temp vs load), not static thresholds.
- Remaining Useful Life (RUL) style "days/km to service" estimate.
- Alert de-duplication and severity escalation.
- Fleet-level prioritised maintenance queue (who to service first).
- "What-if" fault injection panel for live demo.

## Non-goals
Real OBD hardware, real vehicle control, personal location data, heavy deep learning.
