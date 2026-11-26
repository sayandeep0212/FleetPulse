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
