# 08 – Scoring & RUL Logic

Keep it explainable (judges like it) and light.

## Subsystem score (0–100)
`score = 100 - w_thr*threshold_penalty - w_trend*trend_penalty - w_anom*anomaly_penalty`, clamped.

## Examples
- Cooling: residual = coolant_temp - (80 + 0.25*engine_load). Penalty from residual and slope (°C/min over 10 min).
- Battery: sag = 14.0 - battery_v at idle; trend = dV/dt.
- Tyres: per-wheel ΔPSI vs fleet median and own 10-min slope; leak if slope < -0.03 PSI/min.
- Brakes: pad_mm thresholds (<4 warn, <2 critical) + temp spikes.
- Engine: vibration RMS vs baseline x ratio; oil pressure vs rpm expected curve.

## Status
>=85 OK, 70–84 WATCH, 50–69 WARNING, <50 CRITICAL. Any hard-limit breach forces CRITICAL.

## RUL
`rul = (threshold - current) / slope` if slope toward failure and R² > 0.6; else null. Cap at 30 days; convert simulated minutes via SIM_SPEEDUP; label "estimate".

## Alert hysteresis
Open when status worsens for 3 consecutive windows; clear after 5 healthy windows; escalate severity if unresolved >N min.
