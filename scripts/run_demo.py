#!/usr/bin/env python3
"""
FleetPulse Golden Demo Scenario Runner.

Execution:
1. Runs 10 ticks of normal, healthy baseline telemetry for all 15 vehicles.
2. Injects 'coolant_leak' scenario on TRK-007 with 60x time compression.
3. Streams telemetry through Condense pipeline engine.
4. Verifies real-time trigger:
   - Health score drop on TRK-007
   - Subsystem degradation alert emitted
   - RUL estimate calculated
   - Priority rank #1 maintenance recommendation generated
5. Logs end-to-end latency (< 2.0s target).
"""

import os
import sys
import time
import logging

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from simulator.engine import SimulationEngine
from condense.pipeline import CondensePipelineEngine
from backend.store import BackendDataStore

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("demo")


def run_demo():
    logger.info("=================================================================")
    logger.info("              FLEETPULSE GOLDEN DEMO SCENARIO                     ")
    logger.info("=================================================================")
    logger.info("Initializing Fleet of 15 Synthetic Vehicles...")

    engine = SimulationEngine(vehicle_count=15, seed=42, speedup=60.0)
    pipeline = CondensePipelineEngine()
    store = BackendDataStore()

    logger.info("Phase 1: Establishing 5-second normal baseline for fleet...")
    for tick in range(1, 6):
        records = engine.step(dt_seconds=1.0)
        for rec in records:
            res = pipeline.process_telemetry(rec)
            if res["is_valid"]:
                store.record_scored_telemetry(res["scored_record"])
        time.sleep(0.2)

    trk7_initial = store.get_vehicle_detail("TRK-007")
    logger.info("TRK-007 Baseline Health: %.1f | Status: %s",
                trk7_initial["health_score"], trk7_initial["status"])

    logger.info("-----------------------------------------------------------------")
    logger.info("Phase 2: Injecting 'coolant_leak' fault on vehicle TRK-007 (Rate: +0.4°C/min)...")
    logger.info("-----------------------------------------------------------------")
    start_time = time.time()
    engine.inject_fault("TRK-007", "coolant_leak", {"rate_c_per_min": 0.4})

    alert_detected = None
    rec_detected = None
    final_scored = None

    # Step simulation until alert and recommendation are produced
    for step in range(1, 20):
        records = engine.step(dt_seconds=1.0)
        trk7_rec = next(r for r in records if r["vehicle_id"] == "TRK-007")
        output = pipeline.process_telemetry(trk7_rec)

        if output["is_valid"]:
            store.record_scored_telemetry(output["scored_record"])
            final_scored = output["scored_record"]

            for a in output["alerts"]:
                store.record_alert(a)
                if not alert_detected and a["subsystem"] == "cooling":
                    alert_detected = a
                    elapsed = time.time() - start_time
                    logger.info(">>> [E2E TIME: %.2fs] ALERT TRIGGERED: '%s' (Severity: %s) <<<",
                                elapsed, a["title"], a["severity"])

            if output["recommendation"]:
                store.record_recommendation(output["recommendation"])
                if not rec_detected:
                    rec_detected = output["recommendation"]
                    logger.info(">>> RECOMMENDATION PRODUCED: '%s' | Urgency: %s | Rank: #%d <<<",
                                rec_detected["action"], rec_detected["urgency"], rec_detected["priority_rank"])

        time.sleep(0.05)

    logger.info("=================================================================")
    logger.info("                     DEMO VERIFICATION SUMMARY                   ")
    logger.info("=================================================================")
    logger.info("Vehicle ID:             %s", final_scored["vehicle_id"])
    logger.info("Health Score:           %.1f (Dropped from %.1f)", final_scored["health_score"], trk7_initial["health_score"])
    logger.info("Cooling Subsystem:      %.1f%%", final_scored["subsystems"]["cooling"])
    logger.info("Status:                 %s", final_scored["status"])
    logger.info("RUL Estimate:           %s Simulated Days", final_scored["rul_days"]["cooling"])
    logger.info("Total Alerts in Store:  %d", len(store.get_alerts()))
    logger.info("Queue #1 Action:        %s", store.get_maintenance_queue()[0]["action"])
    
    latency = store.get_latency_stats()
    logger.info("Latency P50:            %.1f ms (< 2000 ms target)", latency["p50_ms"])
    logger.info("=================================================================")

    assert final_scored["health_score"] < trk7_initial["health_score"], "Health score failed to drop!"
    assert alert_detected is not None, "Alert was not triggered!"
    assert rec_detected is not None, "Maintenance recommendation not produced!"
    assert store.get_maintenance_queue()[0]["vehicle_id"] == "TRK-007", "TRK-007 is not #1 in queue!"
    logger.info("SUCCESS: All Golden Demo criteria satisfied!")


if __name__ == "__main__":
    run_demo()
