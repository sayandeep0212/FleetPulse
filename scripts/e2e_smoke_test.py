#!/usr/bin/env python3
"""
End-to-End Smoke Test for FleetPulse.
Verifies simulator generation, pipeline transformations, and backend data store.
"""

import os
import sys
import unittest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from simulator.engine import SimulationEngine
from condense.pipeline import CondensePipelineEngine
from backend.store import BackendDataStore


class FleetPulseE2ESmokeTest(unittest.TestCase):
    def test_end_to_end_data_flow(self):
        engine = SimulationEngine(vehicle_count=15, seed=123)
        pipeline = CondensePipelineEngine()
        store = BackendDataStore()

        # Generate telemetry for all 15 vehicles
        records = engine.step(dt_seconds=1.0)
        self.assertEqual(len(records), 15)

        # Ingest into pipeline and record in store
        for rec in records:
            res = pipeline.process_telemetry(rec)
            self.assertTrue(res["is_valid"])
            store.record_scored_telemetry(res["scored_record"])

        # Check backend store state
        fleet = store.get_fleet_overview()
        self.assertEqual(len(fleet), 15)
        for v in fleet:
            self.assertTrue(v["sim"])
            self.assertIn("health_score", v)
            self.assertIn("subsystems", v)

    def test_fault_injection_flow(self):
        engine = SimulationEngine(vehicle_count=5, seed=123, speedup=60.0)
        pipeline = CondensePipelineEngine()
        store = BackendDataStore()

        # Inject slow puncture on TRK-003
        engine.inject_fault("TRK-003", "slow_puncture", {"wheel": "fl", "leak_psi_per_min": 0.3})

        alerts = []
        for _ in range(15):
            records = engine.step(dt_seconds=1.0)
            trk3 = next(r for r in records if r["vehicle_id"] == "TRK-003")
            out = pipeline.process_telemetry(trk3)
            if out["is_valid"]:
                store.record_scored_telemetry(out["scored_record"])
                for a in out["alerts"]:
                    store.record_alert(a)
                    alerts.append(a)
                if out["recommendation"]:
                    store.record_recommendation(out["recommendation"])

        # Tyres should be degraded and alert logged
        trk3_final = store.get_vehicle_detail("TRK-003")
        self.assertLess(trk3_final["subsystems"]["tyres"], 70.0)
        self.assertGreater(len(alerts), 0)


if __name__ == "__main__":
    unittest.main()
