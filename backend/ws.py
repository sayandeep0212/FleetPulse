import asyncio
import json
import logging
from typing import Set, Dict, Any
from fastapi import WebSocket

logger = logging.getLogger("backend.ws")


class WebSocketHub:
    """Manages active browser connections and broadcasts streaming updates with snapshot on connect."""

    def __init__(self):
        self.active_connections: Set[WebSocket] = set()

    async def connect(self, websocket: WebSocket, snapshot_data: Dict[str, Any]) -> None:
        await websocket.accept()
        self.active_connections.add(websocket)
        logger.info("WebSocket client connected. Total clients: %d", len(self.active_connections))
        # Immediately send snapshot for instant reconnect rendering
        try:
            await websocket.send_text(json.dumps({
                "type": "SNAPSHOT",
                "payload": snapshot_data,
            }))
        except Exception as e:
            logger.error("Failed to send initial snapshot: %s", e)

    def disconnect(self, websocket: WebSocket) -> None:
        self.active_connections.discard(websocket)
        logger.info("WebSocket client disconnected. Total clients: %d", len(self.active_connections))

    async def broadcast(self, message_type: str, payload: Any) -> None:
        if not self.active_connections:
            return

        message = json.dumps({"type": message_type, "payload": payload})
        dead_connections = set()

        for conn in self.active_connections:
            try:
                await conn.send_text(message)
            except Exception:
                dead_connections.add(conn)

        for dead in dead_connections:
            self.active_connections.discard(dead)
