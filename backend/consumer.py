import asyncio
import json
import logging
import os
from typing import Optional
from backend.store import BackendDataStore
from backend.ws import WebSocketHub

logger = logging.getLogger("backend.consumer")


class KafkaConsumerService:
    """Consumes the 3 Condense output topics and broadcasts to WebSockets.
    
    If Kafka is unreachable or in mock/standalone mode, runs an internal pipeline
    adapter so the backend can function end-to-end locally.
    """

    def __init__(self, store: BackendDataStore, hub: WebSocketHub):
        self.store = store
        self.hub = hub
        self.running = False
        self.task: Optional[asyncio.Task] = None
        self.bootstrap_servers = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")

    async def start(self):
        self.running = True
        self.task = asyncio.create_task(self._consume_loop())
        logger.info("Kafka consumer service started")

    async def stop(self):
        self.running = False
        if self.task:
            self.task.cancel()
            try:
                await self.task
            except asyncio.CancelledError:
                pass
        logger.info("Kafka consumer service stopped")

    async def _consume_loop(self):
        """Attempts aiokafka connection; if unavailable, falls back to polling or waiting."""
        aiokafka_available = False
        try:
            from aiokafka import AIOKafkaConsumer
            aiokafka_available = True
        except ImportError:
            logger.info("aiokafka not installed; running in local pipeline dispatch mode.")

        if aiokafka_available:
            try:
                consumer = AIOKafkaConsumer(
                    "vehicle.health.scored",
                    "vehicle.alerts",
                    "vehicle.maintenance.recs",
                    bootstrap_servers=self.bootstrap_servers,
                    group_id="fleetpulse-backend-group",
                    auto_offset_reset="latest",
                    value_deserializer=lambda v: json.loads(v.decode("utf-8")),
                )
                await consumer.start()
                logger.info("AIOKafkaConsumer connected to %s", self.bootstrap_servers)
                try:
                    async for msg in consumer:
                        if not self.running:
                            break
                        await self.handle_message(msg.topic, msg.value)
                finally:
                    await consumer.stop()
                return
            except Exception as e:
                logger.warning("Could not connect to Kafka broker (%s). Running internal loop.", e)

        # Standby loop for local / API driven ingestion
        while self.running:
            await asyncio.sleep(1.0)

    async def handle_message(self, topic: str, payload: dict):
        if topic == "vehicle.health.scored":
            self.store.record_scored_telemetry(payload)
            await self.hub.broadcast("SCORED_TELEMETRY", payload)
        elif topic == "vehicle.alerts":
            self.store.record_alert(payload)
            await self.hub.broadcast("NEW_ALERT", payload)
        elif topic == "vehicle.maintenance.recs":
            self.store.record_recommendation(payload)
            await self.hub.broadcast("NEW_RECOMMENDATION", payload)
