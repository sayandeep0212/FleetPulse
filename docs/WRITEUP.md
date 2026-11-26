# FleetPulse – Configure 2026 Hackathon Write-Up

## 1. Executive Summary & Mobility Problem
In commercial fleet operations (logistics hauling, public transit, delivery networks), vehicle breakdowns account for over $15,000 per vehicle annually in direct repair costs, unplanned downtime, and SLA penalties. Traditional fleet management relies either on:
1. **Reactive Breakdowns**: Responding only after engine seizure, tyre blowout, or battery failure occurs on the highway.
2. **Fixed-Interval Maintenance**: Replacing expensive parts based purely on calendar time or odometer milestones, which either replaces healthy components prematurely or misses accelerated degradation.

**FleetPulse** bridges this gap by turning high-frequency vehicle telemetry into **streaming predictive intelligence**. Using **Condense** as the real-time streaming backbone, FleetPulse continuously evaluates subsystem health, detects degradation trends before threshold breaches occur, calculates Remaining Useful Life (RUL) in operating days, and generates prioritized prescriptive work orders for maintenance depots.

---

## 2. Architecture & Condense Streaming Backbone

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

## 3. The Intelligence Inside Condense (30% Evaluation Focus)
Rather than offloading intelligence to batch databases or backend workers, FleetPulse puts its predictive logic directly inside **Condense streaming transforms**:
- **Thermal Residual Scoring**: Instead of a naive temperature ceiling, Condense computes load-adjusted coolant residual:
  $$\text{Residual} = T_{coolant} - (80.0 + 0.25 \times \text{EngineLoad})$$
  A rising residual indicates cooling system failure even while temperature is below standard alarm thresholds.
- **Dynamic Slope Extrapolation (RUL)**: Computes 10-point linear regression slopes ($dT/dt$, $dV/dt$, $dP/dt$). When a degradation trajectory is detected, Condense estimates Remaining Useful Life in operating days before the critical boundary is crossed:
  $$\text{RUL}_{\text{days}} = \frac{\text{FailureThreshold} - \text{CurrentValue}}{\text{Slope}} \times \text{OperationalFactor}$$
- **Hysteresis & Alert Lifecycle**: Prevents alert fatigue through 3-consecutive-window degradation triggers and 5-consecutive-window healthy clearing, with automatic severity escalation if unaddressed.
- **Prescriptive Maintenance Ranking**: Evaluates the most severely degraded subsystem across the entire fleet and generates prioritized work orders with estimated downtime hours.

---

## 4. Key Results & Demo Validation
During live scenario injection on vehicle `TRK-007`:
- Coolant leak fault injected at rate $+0.4^\circ\text{C/min}$ (60x time compression).
- Pipeline detected thermal slope anomaly within **0.10 seconds** of data arrival.
- Health score dropped from **95.1** to **70.4**, triggering a `WARNING` status.
- Remaining Useful Life computed as **1 simulated day**.
- Prescriptive recommendation generated: *"Inspect coolant hoses & radiator; check for leaks or pump failure"*, automatically ranking `TRK-007` as **#1** in the workshop maintenance queue.
- End-to-end streaming latency: **5.0 ms P50**, comfortably below the 2.0-second SLA.

---

## 5. Declarations & Compliance
- **Simulated Data**: 100% of telemetry is generated synthetically with `"sim": true`. No real vehicle control or personal location data is ever accessed.
- **Licence**: MIT Licence.
- **AI Coding Transparency**: Complete record of generations and human reviews logged in `docs/AI_USAGE_LOG.md`.
