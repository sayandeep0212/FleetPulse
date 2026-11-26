# 06 – Backend Spec (FastAPI)

## Responsibilities
- Consume the 3 Condense output topics (aiokafka), persist to DB, fan-out via WebSocket.
- REST for history/queries; control endpoint that publishes to `vehicle.sim.control`.
- Never exposes anything that controls real vehicles.

## Endpoints
| Method | Path | Purpose |
|---|---|---|
| GET | /api/fleet | latest health per vehicle |
| GET | /api/vehicles/{id} | detail + subsystem scores |
| GET | /api/vehicles/{id}/history?metric=&minutes= | time series |
| GET | /api/alerts?state=&severity= | alerts |
| POST | /api/alerts/{id}/ack | acknowledge |
| GET | /api/maintenance/queue | prioritised recs |
| GET | /api/metrics/latency | e2e latency stats |
| POST | /api/sim/fault | inject/clear scenario (simulated only) |
| GET | /healthz | liveness |
| WS | /ws/stream | push health/alerts/recs |

## Tables
vehicles, health_snapshots, alerts, recommendations, telemetry_sample (downsampled).

## Quality
Pydantic models mirror schemas in 02; structured logging; env config; pytest for parsers & endpoints; CORS for frontend.
