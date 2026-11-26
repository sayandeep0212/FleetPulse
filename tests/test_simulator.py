import unittest
from simulator.engine import SimulationEngine
from simulator.schema import TelemetryRecord


class TestSimulator(unittest.TestCase):
    def test_simulation_initialization(self):
        engine = SimulationEngine(vehicle_count=15, seed=42)
        self.assertEqual(len(engine.vehicles), 15)
        self.assertIn("TRK-001", engine.vehicles)
        self.assertIn("TRK-015", engine.vehicles)

    def test_simulation_normal_step_schema(self):
        engine = SimulationEngine(vehicle_count=15, seed=42)
        records = engine.step(dt_seconds=1.0)
        self.assertEqual(len(records), 15)
        for rec in records:
            validated = TelemetryRecord(**rec)
            self.assertTrue(validated.sim)
            self.assertGreaterEqual(validated.speed_kmph, 0.0)
            self.assertLessEqual(validated.speed_kmph, 100.0)
            self.assertGreaterEqual(validated.coolant_temp_c, 70.0)
            self.assertLessEqual(validated.coolant_temp_c, 115.0)
            self.assertGreaterEqual(validated.battery_v, 11.0)
            self.assertLessEqual(validated.battery_v, 15.0)
            self.assertGreaterEqual(validated.tyre_psi.fl, 20.0)

    def test_coolant_leak_fault_injection(self):
        engine = SimulationEngine(vehicle_count=5, seed=42, speedup=60.0)
        engine.inject_fault("TRK-001", "coolant_leak", {"rate_c_per_min": 0.5})

        initial_temp = engine.vehicles["TRK-001"].coolant_temp_c
        for _ in range(10):
            engine.step(dt_seconds=1.0)

        final_temp = engine.vehicles["TRK-001"].coolant_temp_c
        self.assertGreater(final_temp, initial_temp + 3.0)

    def test_slow_puncture_fault_injection(self):
        engine = SimulationEngine(vehicle_count=5, seed=42, speedup=60.0)
        engine.inject_fault("TRK-002", "slow_puncture", {"wheel": "fl", "leak_psi_per_min": 0.2})

        initial_psi = engine.vehicles["TRK-002"].tyre_psi["fl"]
        for _ in range(10):
            engine.step(dt_seconds=1.0)

        final_psi = engine.vehicles["TRK-002"].tyre_psi["fl"]
        self.assertLess(final_psi, initial_psi - 1.0)

    def test_bad_record_injection(self):
        engine = SimulationEngine(vehicle_count=5, seed=42)
        records = engine.step(dt_seconds=1.0, inject_bad_record=True)
        bad_found = any(r["coolant_temp_c"] > 500 for r in records)
        self.assertTrue(bad_found)


if __name__ == "__main__":
    unittest.main()
