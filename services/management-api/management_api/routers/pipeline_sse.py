"""
SSE (Server-Sent Events) endpoint for pipeline visualization.

Streams real-time pipeline events to connected clients via standard HTTP streaming.
"""

import asyncio
import os
from typing import AsyncGenerator

from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from redis.asyncio import Redis

from common.app_logger import AppLogger
from common.providers.messaging.pipeline_events import PipelineEventSubscriber

router = APIRouter(prefix="/api/pipeline", tags=["pipeline"])
logger = AppLogger(__name__)


async def event_generator() -> AsyncGenerator[str, None]:
    """Generate SSE events from Redis pub/sub."""
    redis_url = os.environ.get("REDIS_URL", "redis://redis:6379")
    redis_client = Redis.from_url(redis_url)
    subscriber = PipelineEventSubscriber(redis_client)

    try:
        await subscriber.subscribe()
        logger.info("SSE client connected to pipeline events")

        async for event in subscriber.listen():
            # SSE format: data: <json>\n\n
            yield f"data: {str(event).replace(\"'\", '\"')}\n\n"
    except asyncio.CancelledError:
        logger.info("SSE client disconnected")
    finally:
        await subscriber.close()
        await redis_client.close()


@router.get("/events")
async def pipeline_events():
    """
    Stream real-time pipeline events via Server-Sent Events.

    Connect using EventSource:
    ```javascript
    const es = new EventSource('/api/pipeline/events');
    es.onmessage = (e) => console.log(JSON.parse(e.data));
    ```
    """
    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",  # Disable nginx buffering
        },
    )
