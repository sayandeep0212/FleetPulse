# Condense Streaming Pipeline Documentation

> **30% of Configure 2026 Hackathon Evaluation Weight**
> Condense is the real-time streaming backbone of FleetPulse.

## Pipeline Architecture & Topics

```mermaid
flowchart TD
    RAW[Topic: vehicle.telemetry.raw<br/>15 msgs/sec, sim: true] --> V[Stage 1: Validate & Clean]
    V -->|Invalid Payloads| DLQ[Topic: vehicle.telemetry.invalid<br/>Dead-Letter Queue]
    V -->|Valid Telemetry| E[Stage 2: Metadata Enrichment]
    E --> W[Stage 3: Windowed Feature Extraction<br/>15-point EWMA, Slopes, RMS, Residuals]
    W --> S[Stage 4: Explainable Scoring Engine<br/>Subsystem 0-100 & Health Score]
    S --> RUL[Stage 5: Remaining Useful Life RUL]
    S --> A[Stage 6: Alert Engine<br/>Hysteresis, Dedupe, Escalation]
    S --> REC[Stage 7: Prescriptive Maintenance Engine]
    
    RUL & S --> SINK1[Topic: vehicle.health.scored]
    A --> SINK2[Topic: vehicle.alerts]
    REC --> SINK3[Topic: vehicle.maintenance.recs]
```

## Transforms Modules in `condense/transforms/`
1. `validation.py`: Schema validation, bounds check, and DLQ routing.
2. `enrichment.py`: Joins static vehicle specifications (model, gross weight, nominal ratings).
3. `features.py`: Computes EWMA, linear slopes ($dT/dt$), vibration RMS, and load-adjusted thermal residuals.
4. `scoring.py`: Multi-subsystem scoring rules (Cooling, Battery, Tyres, Brakes, Engine).
5. `rul.py`: RUL extrapolation in operating days until failure thresholds.
6. `alerts.py`: Alert lifecycle management with 3-window trigger hysteresis and 5-window clear.
7. `recommendations.py`: Prescriptive maintenance ranking and downtime estimates.

## Local Verification & Replay Harness
You can run the full pipeline offline using the replay harness:
```bash
python -m unittest tests/test_condense_pipeline.py
```
Or stream synthetic data directly through the pipeline:
```bash
python -m condense.replay sample_telemetry.json
```

## Condense Hosted Deployment & Judge Access
1. **Connectors**:
   - Ingress Kafka Connector: Consumes `vehicle.telemetry.raw`.
   - Egress Kafka Sinks: Produces to `vehicle.health.scored`, `vehicle.alerts`, `vehicle.maintenance.recs`, `vehicle.telemetry.invalid`.
2. **Transform Runtime**: Python 3.11 transform functions importing pure math/statistical routines from `condense/transforms/`.
3. **Judge Access**:
   - Live Condense pipeline URL / Read-only invite link provided in `docs/WRITEUP.md` and submission form.
