# 02 – Architecture

```mermaid
flowchart LR
  SIM[Simulator<br/>synthetic fleet + fault scenarios] -->|vehicle.telemetry.raw| C
  subgraph C[Condense Pipeline]
    V[Validate & clean] --> E[Enrich: vehicle metadata]
    E --> F[Windowed features<br/>EWMA, slope, RMS]
    F --> S[Scoring: rules + anomaly]
    S --> H[Health score + RUL]
    S --> A[Alert engine<br/>dedupe/escalate]
    H --> R[Recommendations]
  end
  C -->|vehicle.health.scored| B
  C -->|vehicle.alerts| B
  C -->|vehicle.maintenance.recs| B
  B[Backend API<br/>FastAPI] -->|WebSocket + REST| UI[Dashboard<br/>Next.js]
  B --> DB[(Postgres/SQLite<br/>history)]
  UI -->|POST /sim/fault| B -->|vehicle.sim.control| SIM
```

## Topics (all synthetic)
| Topic | Producer | Consumer | Key |
|---|---|---|---|
| vehicle.telemetry.raw | simulator | Condense | vehicle_id |
| vehicle.health.scored | Condense | backend | vehicle_id |
| vehicle.alerts | Condense | backend | vehicle_id |
| vehicle.maintenance.recs | Condense | backend | vehicle_id |
| vehicle.sim.control | backend | simulator | vehicle_id |

Partition by vehicle_id so per-vehicle state/windows stay ordered.

## Message schemas
`vehicle.telemetry.raw`
```json
{"vehicle_id":"TRK-007","ts":"2026-11-28T10:15:30.123Z","lat":22.57,"lon":88.36,
 "speed_kmph":62.4,"rpm":1850,"engine_load_pct":58,"coolant_temp_c":93.1,
 "oil_pressure_psi":42.0,"battery_v":13.6,"vibration_g":0.21,
 "tyre_psi":{"fl":32.1,"fr":32.0,"rl":31.8,"rr":32.2},
 "brake_pad_mm":7.4,"brake_temp_c":160,"odometer_km":84210.5,"dtc":null,
 "sim":true}
```
`vehicle.health.scored`
```json
{"vehicle_id":"TRK-007","ts":"...","health_score":78,
 "subsystems":{"cooling":62,"battery":95,"tyres":90,"brakes":88,"engine":85},
 "status":"WARNING","rul_days":{"cooling":9},"features":{"coolant_slope_c_per_min":0.8}}
```
`vehicle.alerts`
```json
{"alert_id":"uuid","vehicle_id":"TRK-007","ts":"...","subsystem":"cooling",
 "severity":"HIGH","title":"Coolant temp rising abnormally",
 "evidence":{"slope":0.8,"load_adj_temp":101},"state":"OPEN"}
```
`vehicle.maintenance.recs`
```json
{"vehicle_id":"TRK-007","ts":"...","action":"Inspect coolant hoses & radiator",
 "urgency":"WITHIN_48H","est_downtime_h":3,"priority_rank":1}
```

## Non-functional
- Target end-to-end latency < 2 s (measure & show in UI).
- Fleet size 10–20 vehicles at 1 msg/s each (respect shared Kafka limits).
- Idempotent consumers; DLQ topic `vehicle.telemetry.invalid` for bad records.
