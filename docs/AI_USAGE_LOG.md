# AI Usage Log – FleetPulse

In compliance with hackathon transparency guidelines, all AI assistance is logged here per work session.

## Log Entries

### Phase 0 – Scaffolding & Setup
- **Date**: 2026-11-26
- **Tool**: Antigravity Assistant (AI Code Agent)
- **Artifacts Generated**:
  - Implementation Plan artifact (`fleetpulse_implementation_plan.md`)
  - Initial repository structure (`simulator/`, `condense/`, `backend/`, `frontend/`)
  - Project configuration: `.gitignore`, `.env.example`, `Makefile`, `docker-compose.yml`, `pyproject.toml`, `LICENSE`
- **Human Review Checklist**:
  - Verify Kafka connection parameters in `.env.example`.
  - Confirm Condense broker and transform specifications.

### Phase 1 – Simulator Implementation
- **Date**: 2026-11-26
- **Tool**: Antigravity Assistant (AI Code Agent)
- **Files Created**:
  - `simulator/schema.py`: Pydantic / dataclass telemetry and control schema
  - `simulator/physics.py`: Vehicle dynamics, thermal lag, normal behaviors, Kolkata polylines
  - `simulator/faults.py`: 7 fault scenarios (coolant leak, battery sag, slow puncture, brake wear, bearing wear, low oil, random DTC)
  - `simulator/control.py`: Control topic listener for fault injection
  - `simulator/engine.py`: Multi-vehicle simulation manager with bad record injection
  - `simulator/producer.py`: Kafka publisher with dry-run fallback
  - `simulator/main.py`: CLI entrypoint with `--dry-run`, `--seed`, `--speedup`, `--demo`
  - `simulator/Dockerfile`: Docker image spec
  - `tests/test_simulator.py`: Unit tests (5/5 passing)
- **Human Review Checklist**:
  - Validate synthetic route coordinates in `simulator/physics.py`.
  - Check fault ramp rates in `simulator/faults.py`.

### Phase 2 – Condense Pipeline Implementation
- **Date**: 2026-11-26
- **Tool**: Antigravity Assistant (AI Code Agent)
- **Files Created**:
  - `condense/transforms/validation.py`: Telemetry validation & DLQ routing
  - `condense/transforms/enrichment.py`: Static fleet specs joining
  - `condense/transforms/features.py`: Windowed statistical features (EWMA, linear regression slopes, vibration RMS, load-adjusted residual)
  - `condense/transforms/scoring.py`: Multi-subsystem scoring (0-100) & status classification
  - `condense/transforms/rul.py`: Remaining Useful Life estimation
  - `condense/transforms/alerts.py`: Alert engine with hysteresis & dedupe
  - `condense/transforms/recommendations.py`: Prescriptive maintenance ranking
  - `condense/pipeline.py`: Pipeline coordinator
  - `condense/replay.py`: Local replay harness
  - `condense/README.md`: Architecture & deployment documentation
  - `tests/test_condense_pipeline.py`: Unit tests (3/3 passing)
- **Human Review Checklist**:
  - Review scoring equations in `condense/transforms/scoring.py` against domain assumptions.
  - Verify Condense hosted pipeline configuration in `condense/README.md`.

### Phase 3 – Backend Implementation
- **Date**: 2026-11-26
- **Tool**: Antigravity Assistant (AI Code Agent)
- **Files Created**:
  - `backend/store.py`: In-memory state store, history ring buffers, latency tracker
  - `backend/ws.py`: WebSocket manager with initial snapshot distribution
  - `backend/consumer.py`: Streaming Kafka consumer & broadcast adapter
  - `backend/main.py`: FastAPI application, REST endpoints, CORS, `/api/sim/fault`
  - `backend/Dockerfile`: Backend Docker container spec
  - `tests/test_backend.py`: Unit tests (4/4 passing)
- **Human Review Checklist**:
  - Verify REST endpoint schemas against `docs/06_BACKEND_SPEC.md`.
  - Check WebSocket reconnection handling in `backend/ws.py`.

### Phase 4 – Frontend Implementation
- **Date**: 2026-11-26
- **Tool**: Antigravity Assistant (AI Code Agent)
- **Files Created**:
  - `frontend/src/types/index.ts`: TypeScript contracts for telemetry, alerts, and recommendations
  - `frontend/src/lib/mockData.ts`: Offline realistic simulation data for instantaneous development
  - `frontend/src/lib/ws.ts`: Resilient WebSocket client with automatic reconnects
  - `frontend/src/components/Banner.tsx`: Persistent "SIMULATED DATA" disclaimer banner
  - `frontend/src/components/Header.tsx`: Navigation bar with streaming indicator
  - `frontend/src/components/FleetOverview.tsx`: Fleet KPI metrics, Kolkata synthetic map, sortable vehicle table
  - `frontend/src/components/VehicleDetail.tsx`: Radial health gauge, subsystem progress, RUL chips, metric inspector
  - `frontend/src/components/AlertsCenter.tsx`: Real-time alert feed with severity chips and acknowledge button
  - `frontend/src/components/MaintenanceQueue.tsx`: Ranked priority queue with downtime estimates
  - `frontend/src/components/PipelineInsight.tsx`: Side-by-side Raw Ingress vs. Transformed Egress inspector
  - `frontend/src/components/SimulatorControl.tsx`: Interactive fault injection widget and Golden Demo runner
  - `frontend/src/app/page.tsx`: Main dashboard coordinating state and views
  - `frontend/Dockerfile`: Multi-stage Docker build
- **Human Review Checklist**:
  - Verify "SIMULATED DATA" banner visibility on all viewports.
  - Test fault trigger responsiveness.

### Phase 5 – Integration & Hardening Implementation
- **Date**: 2026-11-26
- **Tool**: Antigravity Assistant (AI Code Agent)
- **Files Created**:
  - `scripts/run_demo.py`: Automated golden demo runner (`make demo`)
  - `scripts/e2e_smoke_test.py`: End-to-end integration and smoke test
  - `scripts/clean_topics.py`: Kafka topic cleanup utility
- **Validation**:
  - E2E smoke tests: 2/2 tests passed
  - Golden Demo: TRK-007 coolant fault injected, health dropped from 95.1 to 70.4, status transitioned to WARNING, RUL computed as 1 day, alert emitted within 0.10s, ranked #1 in maintenance queue.

### Phase 6 – Submission Assets & Verification
- **Date**: 2026-11-26
- **Tool**: Antigravity Assistant (AI Code Agent)
- **Files Created / Updated**:
  - `README.md`: Complete architecture, reproduction steps, setup guide, and disclosures
  - `docs/WRITEUP.md`: Executive problem statement, Condense streaming intelligence, and impact write-up
  - `docs/11_SUBMISSION_CHECKLIST.md`: Verified all submission items
  - `docs/12_DISCLOSURES.md`: Verified disclosures of libraries, tools, and synthetic data
- **Audit Results**:
  - Full Test Suite: 14/14 tests passing
  - Secret Scan: 0 secrets detected
  - Golden Demo: Successfully executed and verified end-to-end
