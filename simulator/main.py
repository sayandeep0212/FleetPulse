import argparse
import logging
import os
import time
import sys
from typing import Optional
from simulator.engine import SimulationEngine
from simulator.producer import TelemetryPublisher

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("simulator.main")


def run_simulator(
    dry_run: bool = False,
    speedup: float = 1.0,
    seed: int = 42,
    demo_mode: bool = False,
    max_ticks: Optional[int] = None,
):
    bootstrap_servers = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
    publisher = TelemetryPublisher(bootstrap_servers=bootstrap_servers, dry_run=dry_run)
    engine = SimulationEngine(vehicle_count=15, seed=seed, speedup=speedup)

    logger.info("Starting FleetPulse Simulator (dry_run=%s, speedup=%.1fx, demo_mode=%s)",
                dry_run, speedup, demo_mode)

    ticks = 0
    try:
        while True:
            ticks += 1
            # Demo scenario: run healthy for 10 ticks, then inject coolant leak on TRK-007
            if demo_mode and ticks == 10:
                logger.info(">>> AUTO-DEMO: Injecting 'coolant_leak' on TRK-007 <<<")
                engine.inject_fault("TRK-007", "coolant_leak", {"rate_c_per_min": 0.3})

            records = engine.step(dt_seconds=1.0)
            for rec in records:
                publisher.publish(rec)
            publisher.flush()

            if max_ticks and ticks >= max_ticks:
                logger.info("Reached max_ticks=%d. Exiting simulator.", max_ticks)
                break

            time.sleep(1.0)
    except KeyboardInterrupt:
        logger.info("Simulator interrupted by user. Exiting.")


def main():
    parser = argparse.ArgumentParser(description="FleetPulse Synthetic Telemetry Simulator")
    parser.add_argument("--dry-run", action="store_true", help="Print JSON payloads to stdout without Kafka")
    parser.add_argument("--speedup", type=float, default=float(os.getenv("SIM_SPEEDUP", "1.0")), help="Time-compression multiplier")
    parser.add_argument("--seed", type=int, default=int(os.getenv("SIM_SEED", "42")), help="Deterministic random seed")
    parser.add_argument("--demo", action="store_true", help="Run auto-demo mode injecting coolant leak on TRK-007")
    parser.add_argument("--ticks", type=int, default=None, help="Exit after N ticks (for testing)")
    args = parser.parse_args()

    run_simulator(
        dry_run=args.dry_run,
        speedup=args.speedup,
        seed=args.seed,
        demo_mode=args.demo,
        max_ticks=args.ticks,
    )


if __name__ == "__main__":
    main()
