"""
Pipeline Events Publisher

Utility for workers to publish events to the `pipeline_events` Redis pub/sub channel.
These events are consumed by the management-api SSE/WebSocket endpoints for real-time
dashboard visualization.
"""

import json
from datetime import datetime
from enum import Enum
from typing import Any, Optional

from redis.asyncio import Redis

from common.app_logger import AppLogger


class EventType(str, Enum):
    RECEIVED = "received"
    PROCESSING = "processing"
    COMPLETED = "completed"
    ERROR = "error"


class PipelineEventPublisher:
    """Publishes pipeline events to Redis pub/sub for real-time visualization."""

    CHANNEL = "pipeline_events"

    def __init__(self, redis_client: Redis, service_name: str):
        self.logger = AppLogger(__name__)
        self.redis = redis_client
        self.service_name = service_name

    async def publish(
        self,
        event_type: EventType,
        message_type: str,
        job_id: str,
        correlation_id: Optional[str] = None,
        payload_preview: Optional[dict[str, Any]] = None,
    ) -> None:
        """Publish a pipeline event."""
        event = {
            "event_type": event_type.value,
            "service_name": self.service_name,
            "message_type": message_type,
            "job_id": job_id,
            "correlation_id": correlation_id or job_id,
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "payload_preview": payload_preview or {},
        }
        try:
            await self.redis.publish(self.CHANNEL, json.dumps(event))
            self.logger.debug(f"Published pipeline event: {event_type.value} for {message_type}")
        except Exception as e:
            self.logger.warning(f"Failed to publish pipeline event: {e}")


class PipelineEventSubscriber:
    """Subscribes to pipeline events from Redis pub/sub."""

    CHANNEL = "pipeline_events"

    def __init__(self, redis_client: Redis):
        self.logger = AppLogger(__name__)
        self.redis = redis_client
        self.pubsub = None

    async def subscribe(self):
        """Subscribe to the pipeline events channel."""
        self.pubsub = self.redis.pubsub()
        await self.pubsub.subscribe(self.CHANNEL)
        self.logger.info(f"Subscribed to {self.CHANNEL}")

    async def listen(self):
        """Async generator yielding pipeline events."""
        if not self.pubsub:
            await self.subscribe()

        async for message in self.pubsub.listen():
            if message["type"] == "message":
                try:
                    data = json.loads(message["data"])
                    yield data
                except json.JSONDecodeError as e:
                    self.logger.warning(f"Failed to parse pipeline event: {e}")

    async def close(self):
        """Close the subscription."""
        if self.pubsub:
            await self.pubsub.unsubscribe(self.CHANNEL)
            await self.pubsub.close()
