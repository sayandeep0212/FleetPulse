import unittest
from backend.store import BackendDataStore


class TestBackendDataStore(unittest.TestCase):
    def setUp(self):
        self.store = BackendDataStore()

    def test_initial_fleet_population(self):
        fleet = self.store.get_fleet_overview()
        self.assertEqual(len(fleet), 15)
        self.assertEqual(fleet[0]["vehicle_id"], "TRK-001")
        self.assertTrue(fleet[0]["sim"])
        self.assertEqual(fleet[0]["status"], "OK")

    def test_record_scored_telemetry_and_latency(self):
        scored_payload = {
            "vehicle_id": "TRK-007",
            "ts": "2026-11-26T10:00:00.000Z",
            "health_score": 62.0,
            "subsystems": {"cooling": 55.0, "battery": 95.0, "tyres": 90.0, "brakes": 88.0, "engine": 85.0},
            "status": "WARNING",
            "rul_days": {"cooling": 9},
            "features": {"coolant_slope_c_per_min": 0.8, "coolant_residual_c": 12.0},
            "speed_kmph": 50.0,
            "sim": True,
        }
        self.store.record_scored_telemetry(scored_payload)

        # Check vehicle detail updated
        v = self.store.get_vehicle_detail("TRK-007")
        self.assertIsNotNone(v)
        self.assertEqual(v["health_score"], 62.0)
        self.assertEqual(v["status"], "WARNING")

        # Check history recorded
        history = self.store.get_vehicle_history("TRK-007")
        self.assertGreater(len(history), 0)
        self.assertEqual(history[-1]["health_score"], 62.0)

        # Check latency statistics calculation
        stats = self.store.get_latency_stats()
        self.assertIn("p50_ms", stats)
        self.assertIn("p95_ms", stats)
        self.assertIn("avg_ms", stats)

    def test_alerts_lifecycle_and_acknowledgement(self):
        alert_payload = {
            "alert_id": "test-alert-123",
            "vehicle_id": "TRK-007",
            "ts": "2026-11-26T10:00:00.000Z",
            "subsystem": "cooling",
            "severity": "CRITICAL",
            "title": "Coolant temp rising abnormally",
            "evidence": {"slope": 0.8},
            "state": "OPEN",
        }
        self.store.record_alert(alert_payload)

        open_alerts = self.store.get_alerts(state="OPEN")
        self.assertEqual(len(open_alerts), 1)
        self.assertEqual(open_alerts[0]["alert_id"], "test-alert-123")

        # Acknowledge alert
        success = self.store.acknowledge_alert("test-alert-123")
        self.assertTrue(success)

        open_alerts_after = self.store.get_alerts(state="OPEN")
        self.assertEqual(len(open_alerts_after), 0)

        acked_alerts = self.store.get_alerts(state="ACKNOWLEDGED")
        self.assertEqual(len(acked_alerts), 1)

    def test_maintenance_recommendations_ranking(self):
        rec1 = {
            "vehicle_id": "TRK-002",
            "ts": "2026-11-26T10:00:00.000Z",
            "action": "Inspect tyres",
            "urgency": "WITHIN_48H",
            "priority_rank": 2,
            "current_score": 65.0,
        }
        rec2 = {
            "vehicle_id": "TRK-007",
            "ts": "2026-11-26T10:00:00.000Z",
            "action": "Replace radiator hose",
            "urgency": "IMMEDIATE",
            "priority_rank": 1,
            "current_score": 45.0,
        }
        self.store.record_recommendation(rec1)
        self.store.record_recommendation(rec2)

        queue = self.store.get_maintenance_queue()
        self.assertEqual(len(queue), 2)
        # TRK-007 should be rank 1 (highest priority)
        self.assertEqual(queue[0]["vehicle_id"], "TRK-007")
        self.assertEqual(queue[1]["vehicle_id"], "TRK-002")


if __name__ == "__main__":
    unittest.main()
