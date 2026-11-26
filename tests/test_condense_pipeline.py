import unittest
from condense.pipeline import CondensePipelineEngine
from simulator.engine import SimulationEngine


class TestCondensePipeline(unittest.TestCase):
    def setUp(self):
        self.pipeline = CondensePipelineEngine()

    def test_pipeline_normal_telemetry(self):
        engine = SimulationEngine(vehicle_count=3, seed=42)
        records = engine.step(dt_seconds=1.0)
        for rec in records:
            res = self.pipeline.process_telemetry(rec)
            self.assertTrue(res["is_valid"])
            self.assertIsNotNone(res["scored_record"])
            scored = res["scored_record"]
            self.assertIn("health_score", scored)
            self.assertIn("subsystems", scored)
            self.assertGreaterEqual(scored["health_score"], 80.0)
            self.assertIn(scored["status"], ["OK", "WATCH"])

    def test_pipeline_dlq_routing_for_invalid_records(self):
        engine = SimulationEngine(vehicle_count=3, seed=42)
        records = engine.step(dt_seconds=1.0, inject_bad_record=True)
        bad_record = next(r for r in records if r["coolant_temp_c"] > 500)
        
        res = self.pipeline.process_telemetry(bad_record)
        self.assertFalse(res["is_valid"])
        self.assertIsNotNone(res["dlq_record"])
        self.assertIn("out of physical bounds", res["dlq_record"]["reason"])

    def test_pipeline_coolant_leak_scenario(self):
        """Proves coolant leak on TRK-007 produces health drop, alert, RUL, and recommendation."""
        engine = SimulationEngine(vehicle_count=8, seed=42, speedup=60.0)
        engine.inject_fault("TRK-007", "coolant_leak", {"rate_c_per_min": 0.4})

        alerts_seen = []
        recs_seen = []
        final_scored = None

        # Run 15 simulation steps (equivalent to 15 simulated minutes)
        for _ in range(15):
            records = engine.step(dt_seconds=1.0)
            trk7 = next(r for r in records if r["vehicle_id"] == "TRK-007")
            res = self.pipeline.process_telemetry(trk7)
            if res["scored_record"]:
                final_scored = res["scored_record"]
            alerts_seen.extend(res["alerts"])
            if res["recommendation"]:
                recs_seen.append(res["recommendation"])

        self.assertIsNotNone(final_scored)
        # Cooling subsystem should be degraded
        self.assertLess(final_scored["subsystems"]["cooling"], 70.0)
        self.assertIn(final_scored["status"], ["WARNING", "CRITICAL"])
        
        # RUL estimate should be calculated for cooling
        self.assertIsNotNone(final_scored["rul_days"]["cooling"])
        self.assertGreaterEqual(final_scored["rul_days"]["cooling"], 1)

        # Alerts should have been triggered
        self.assertTrue(any(a["subsystem"] == "cooling" for a in alerts_seen))

        # Recommendation should be created with priority
        self.assertTrue(len(recs_seen) > 0)
        latest_rec = recs_seen[-1]
        self.assertEqual(latest_rec["subsystem"], "cooling")
        self.assertIn("radiator", latest_rec["action"].lower())


if __name__ == "__main__":
    unittest.main()
