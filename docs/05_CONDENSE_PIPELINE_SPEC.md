# 05 – Condense Pipeline Spec  (30% of score – make it the centerpiece)

> Verify exact Condense features (connectors, transform runtime, state/windowing, deployment, judge access) in the official docs / #condense-help before building. Adapt stages below to what's supported.

## Stages
1. **Ingest** `vehicle.telemetry.raw`.
2. **Validate/clean**: schema check, range check (e.g. coolant -40..160), drop/route invalid to `vehicle.telemetry.invalid`, fill short gaps.
3. **Enrich**: join static vehicle metadata (type, age, service history, thresholds).
4. **Windowed features** per vehicle (tumbling/sliding 1 min & 10 min): EWMA, linear-regression slope, min/max, RMS (vibration), load-adjusted temperature residual, PSI delta per wheel.
5. **Scoring**
   - Rule layer: hard thresholds -> CRITICAL.
   - Trend layer: slope + residual -> early warning.
   - Anomaly layer: rolling z-score / Isolation-Forest-style score (lightweight, no heavy deps).
6. **Health score**: weighted subsystem scores (0–100) -> vehicle score; status OK/WATCH/WARNING/CRITICAL.
7. **RUL estimate**: time until metric crosses failure threshold via slope extrapolation (cap, with confidence).
8. **Alert engine**: dedupe per (vehicle, subsystem), hysteresis, escalation after N minutes, auto-clear.
9. **Recommendations**: rule table -> action, urgency, est. downtime; fleet priority rank.
10. **Sink** to `vehicle.health.scored`, `vehicle.alerts`, `vehicle.maintenance.recs`.

## Deliverables
- Pipeline config/export committed in `condense/` (or screenshots + judge access instructions if export isn't possible).
- Transform code in `condense/transforms/` with unit tests.
- Doc of pipeline link / judge access for the form.
- Pipeline screenshot for architecture & demo video.

## Demo evidence
Show raw event -> pipeline running -> transformed event side-by-side (required by video rules).
