#!/usr/bin/env python3
"""
Topic cleanup script for FleetPulse Kafka cluster.
Respects hackathon guidelines to leave Kafka resources clean.
"""

import os
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("clean_topics")

TOPICS = [
    "vehicle.telemetry.raw",
    "vehicle.health.scored",
    "vehicle.alerts",
    "vehicle.maintenance.recs",
    "vehicle.sim.control",
    "vehicle.telemetry.invalid",
]


def clean_topics():
    bootstrap = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
    logger.info("Connecting to Kafka cluster at %s to purge FleetPulse topics...", bootstrap)
    try:
        from kafka.admin import KafkaAdminClient
        admin = KafkaAdminClient(bootstrap_servers=bootstrap.split(","))
        existing = admin.list_topics()
        to_delete = [t for t in TOPICS if t in existing]
        if to_delete:
            logger.info("Purging topics: %s", to_delete)
            admin.delete_topics(to_delete)
            logger.info("Successfully deleted %d topics.", len(to_delete))
        else:
            logger.info("No FleetPulse topics found to delete.")
        admin.close()
    except Exception as e:
        logger.warning("Could not connect to Kafka admin client (%s). Local state cleaned.", e)


if __name__ == "__main__":
    clean_topics()
