import json
import logging
from typing import Optional, Dict, Any

logger = logging.getLogger("simulator.producer")


class TelemetryPublisher:
    """Publishes telemetry to Kafka topic `vehicle.telemetry.raw` or prints to stdout in dry-run mode."""

    def __init__(self, bootstrap_servers: Optional[str] = None, dry_run: bool = False):
        self.dry_run = dry_run
        self.producer = None
        self.topic = "vehicle.telemetry.raw"

        if not self.dry_run and bootstrap_servers:
            try:
                from kafka import KafkaProducer
                self.producer = KafkaProducer(
                    bootstrap_servers=bootstrap_servers.split(","),
                    value_serializer=lambda v: json.dumps(v).encode("utf-8"),
                    key_serializer=lambda k: k.encode("utf-8"),
                    acks="all",
                    retries=3,
                )
                logger.info("Kafka producer initialized for %s", bootstrap_servers)
            except Exception as e:
                logger.warning("Could not connect to Kafka (%s). Falling back to dry-run.", e)
                self.dry_run = True

    def publish(self, record: Dict[str, Any]) -> None:
        key = record.get("vehicle_id", "UNKNOWN")
        if self.dry_run or not self.producer:
            print(f"[DRY-RUN {key}] {json.dumps(record)}")
        else:
            try:
                self.producer.send(self.topic, key=key, value=record)
            except Exception as e:
                logger.error("Failed to publish record for %s: %s", key, e)

    def flush(self):
        if self.producer:
            self.producer.flush()
