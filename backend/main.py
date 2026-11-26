import os
import json
import logging
from contextlib import asynccontextmanager
from typing import Optional, Dict, Any

try:
    from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, Query
    from fastapi.middleware.cors import CORSMiddleware
    from pydantic import BaseModel
except ImportError:
    # Minimal fallback stubs if run in test environments without fastapi installed
    FastAPI = None

from backend.store import BackendDataStore
from backend.ws import WebSocketHub
from backend.consumer import KafkaConsumerService

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("backend.main")

store = BackendDataStore()
hub = WebSocketHub()
consumer_service = KafkaConsumerService(store=store, hub=hub)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting FleetPulse Backend Service")
    await consumer_service.start()
    yield
    # Shutdown
    logger.info("Stopping FleetPulse Backend Service")
    await consumer_service.stop()


def create_app() -> FastAPI:
    app = FastAPI(
        title="FleetPulse Backend API",
        description="Real-Time Vehicle Health & Predictive Maintenance Platform",
        version="0.1.0",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/healthz")
    async def healthz():
        return {"status": "ok", "service": "fleetpulse-backend"}

    @app.get("/api/fleet")
    async def get_fleet():
        """Returns latest health snapshot for all 15 fleet vehicles."""
        return store.get_fleet_overview()

    @app.get("/api/vehicles/{vehicle_id}")
    async def get_vehicle(vehicle_id: str):
        """Returns detail and subsystem scores for a specific vehicle."""
        v = store.get_vehicle_detail(vehicle_id)
        if not v:
            raise HTTPException(status_code=404, detail=f"Vehicle {vehicle_id} not found")
        return v

    @app.get("/api/vehicles/{vehicle_id}/history")
    async def get_vehicle_history(
        vehicle_id: str,
        metric: Optional[str] = Query(None),
        minutes: int = Query(15, ge=1, le=120)
    ):
        """Returns recent time-series telemetry for charts."""
        limit = minutes * 10
        return store.get_vehicle_history(vehicle_id, limit=limit)

    @app.get("/api/alerts")
    async def get_alerts(
        state: Optional[str] = Query(None),
        severity: Optional[str] = Query(None)
    ):
        """Returns alerts with optional state or severity filters."""
        return store.get_alerts(state=state, severity=severity)

    @app.post("/api/alerts/{alert_id}/ack")
    async def acknowledge_alert(alert_id: str):
        """Acknowledges an active alert."""
        success = store.acknowledge_alert(alert_id)
        if not success:
            raise HTTPException(status_code=404, detail="Alert not found")
        return {"status": "success", "alert_id": alert_id}

    @app.get("/api/maintenance/queue")
    async def get_maintenance_queue():
        """Returns prioritised maintenance recommendations."""
        return store.get_maintenance_queue()

    @app.get("/api/metrics/latency")
    async def get_latency_metrics():
        """Returns end-to-end streaming latency statistics."""
        return store.get_latency_stats()

    @app.post("/api/sim/fault")
    async def inject_sim_fault(payload: Dict[str, Any]):
        """Injects or clears fault scenarios on simulated vehicles."""
        vehicle_id = payload.get("vehicle_id")
        action = payload.get("action", "inject")
        scenario = payload.get("scenario")
        params = payload.get("params", {})

        if not vehicle_id:
            raise HTTPException(status_code=400, detail="vehicle_id is required")

        control_message = {
            "vehicle_id": vehicle_id,
            "action": action,
            "scenario": scenario,
            "params": params,
            "sim": True,
        }

        # Publish control message via Kafka if available
        try:
            from kafka import KafkaProducer
            bootstrap = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
            producer = KafkaProducer(
                bootstrap_servers=bootstrap.split(","),
                value_serializer=lambda v: json.dumps(v).encode("utf-8"),
                key_serializer=lambda k: k.encode("utf-8"),
            )
            producer.send("vehicle.sim.control", key=vehicle_id, value=control_message)
            producer.flush()
            logger.info("Published fault control to Kafka for %s", vehicle_id)
        except Exception as e:
            logger.warning("Could not publish to Kafka directly (%s). Logged locally.", e)

        return {"status": "command_dispatched", "command": control_message}

    @app.websocket("/ws/stream")
    async def websocket_endpoint(websocket: WebSocket):
        """Streaming WebSocket pushing health, alerts, and recommendations."""
        snapshot = {
            "fleet": store.get_fleet_overview(),
            "alerts": store.get_alerts(),
            "queue": store.get_maintenance_queue(),
            "latency": store.get_latency_stats(),
        }
        await hub.connect(websocket, snapshot)
        try:
            while True:
                # Keep connection alive; client can send pings
                data = await websocket.receive_text()
                if data == "ping":
                    await websocket.send_text("pong")
        except WebSocketDisconnect:
            hub.disconnect(websocket)
        except Exception:
            hub.disconnect(websocket)

    return app


app = create_app() if FastAPI else None
