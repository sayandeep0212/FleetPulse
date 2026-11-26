import json
import logging
from typing import Optional, Callable
from simulator.schema import SimControlCommand

logger = logging.getLogger("simulator.control")


class ControlTopicHandler:
    """Parses and applies control commands from `vehicle.sim.control` topic."""

    def __init__(self, fault_injector_callback: Callable[[str, str, Optional[str], Optional[dict]], None]):
        self.callback = fault_injector_callback

    def handle_message(self, raw_bytes: bytes) -> bool:
        try:
            payload = json.loads(raw_bytes.decode("utf-8"))
            cmd = SimControlCommand(**payload)
            logger.info("Received control command: vehicle=%s action=%s scenario=%s",
                        cmd.vehicle_id, cmd.action, cmd.scenario)
            self.callback(cmd.vehicle_id, cmd.action, cmd.scenario, cmd.params)
            return True
        except Exception as e:
            logger.error("Failed to parse control message: %s", e)
            return False
