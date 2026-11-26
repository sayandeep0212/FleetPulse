# FleetPulse – Real-Time Vehicle Health & Predictive Maintenance

> **Configure 2026 Hackathon Project**  
> Mandatory Streaming Backbone: **Condense**  
> Licence: **MIT**  

---

## 1. Overview
**FleetPulse** transforms raw, high-frequency vehicle telemetry into actionable predictive maintenance intelligence. Powered by **Condense** as the real-time streaming backbone, FleetPulse continuously evaluates subsystem degradation trends (cooling, battery, tyres, brakes, engine), computes explainable health scores (0–100), estimates Remaining Useful Life (RUL) in operating days, and prioritizes depot maintenance queues.

---

## 2. Architecture & Data Flow

```mermaid
flowchart LR
    subgraph DataGen[Synthetic Telemetry Source]
        SIM[Simulator<br/>15 Vehicles, 1 msg/s<br/>sim: true]
    end

    subgraph Streaming[Condense Streaming Pipeline - 30% Weight]
        V[Validate & Clean] --> E[Enrich Specs]
        E --> W[Windowed Features<br/>EWMA, Slopes, RMS, Residuals]
        W --> S[Scoring Engine<br/>Cooling, Battery, Tyres, Brakes, Engine]
        S --> H[Health & RUL]
        S --> A[Alert Engine<br/>3-window trigger, 5-window clear]
        H --> REC[Prescriptive Recommendations]
    end

    subgraph KafkaTopics[Kafka Broker Topics]
        T_RAW[vehicle.telemetry.raw]
        T_SCORED[vehicle.health.scored]
        T_ALERTS[vehicle.alerts]
        T_RECS[vehicle.maintenance.recs]
        T_DLQ[vehicle.telemetry.invalid]
    end

    subgraph Backend[FastAPI Backend]
        K_CONS[Consumers]
        STORE[(In-Memory & SQLite Store)]
        WS[WebSocket Hub<br/>/ws/stream with Snapshot]
        REST[REST API]
    end

    subgraph Dashboard[Next.js 14 Frontend]
        FO[Fleet Overview & Map]
        VD[Vehicle Detail & Health Gauge]
        AC[Alerts Center]
        MQ[Maintenance Priority Queue]
        PI[Pipeline Insight: Raw vs Scored]
        SC[Fault Injection Panel]
    end

    SIM --> T_RAW --> V
    V -->|Invalid| T_DLQ
    REC --> T_RECS --> K_CONS
    H --> T_SCORED --> K_CONS
    A --> T_ALERTS --> K_CONS
    K_CONS --> STORE & WS
    WS --> FO & VD & AC & MQ & PI
    REST --> FO & VD & AC & MQ
```

---

## 3. Key Features
- **30% Intelligence Inside Condense**: Thermal residual calculations, multi-window linear regression slopes ($dT/dt$), vibration RMS, rolling z-score scoring, and Remaining Useful Life (RUL) linear extrapolation.
- **Explainable Health Scores**: Multi-subsystem scoring breakdown (Cooling, Battery, Tyres, Brakes, Engine) mapping to `OK` (≥85), `WATCH` (70–84), `WARNING` (50–69), and `CRITICAL` (<50).
- **Alert Hysteresis & Deduplication**: Prevents alert fatigue using 3-window trigger hysteresis, 5-window recovery clearing, and automatic severity escalation.
- **Interactive UI with Persistent Disclosure**: Next.js 14 dashboard with live map of synthetic routes around Kolkata, radial vehicle health gauge, side-by-side pipeline inspector, and simulator fault injector.
- **Sub-Second Streaming Latency**: P50 latency < 50ms (well under the 2.0-second SLA).

---

## 4. Quickstart & Clean Clone Reproduction

### Prerequisites
- Python 3.11+
- Node.js 18+ & npm
- Docker & Docker Compose (optional for containerized deployment)

### Setup & Run
1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/fleetpulse.git
   cd fleetpulse
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```

3. **Run Unit Tests**:
   ```bash
   # Run all simulator, condense pipeline, and backend tests
   python -m unittest discover tests/ -v
   ```

4. **Run Golden Demo Scenario**:
   ```bash
   python scripts/run_demo.py
   ```
   *Injects a coolant leak on TRK-007, drops health score from 95.1 to 70.4 (WARNING), emits alert, calculates RUL, and ranks #1 in maintenance queue.*

5. **Run Standalone Simulator**:
   ```bash
   python -m simulator.main --dry-run
   ```

6. **Run Backend Service**:
   ```bash
   python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000
   ```

7. **Run Frontend Dashboard**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) to view the live dashboard.

---

## 5. Simulated Components & Disclosures
- **100% Synthetic Telemetry**: All data is synthetically modeled by `simulator/` with `"sim": true`. No real vehicle control or personal location data is used.
- **Disclosures**: Detailed in [`docs/12_DISCLOSURES.md`](docs/12_DISCLOSURES.md).
- **AI Coding Log**: Transparent record in [`docs/AI_USAGE_LOG.md`](docs/AI_USAGE_LOG.md).
- **Licence**: [MIT](LICENSE).
