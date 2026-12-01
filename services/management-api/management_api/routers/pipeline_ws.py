"""
WebSocket endpoint for pipeline visualization.

Streams real-time pipeline events to connected clients via WebSocket.
"""

import asyncio
import json
import os

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from redis.asyncio import Redis

from common.app_logger import AppLogger
from common.providers.messaging.pipeline_events import PipelineEventSubscriber

router = APIRouter(tags=["pipeline"])
logger = AppLogger(__name__)


@router.websocket("/ws/pipeline")
async def pipeline_websocket(websocket: WebSocket):
    """
    WebSocket endpoint for real-time pipeline events.

    Connect using WebSocket:
    ```javascript
    const ws = new WebSocket('ws://localhost:8000/ws/pipeline');
    ws.onmessage = (e) => console.log(JSON.parse(e.data));
    ```
    """
    await websocket.accept()
    logger.info("WebSocket client connected to pipeline events")

    redis_url = os.environ.get("REDIS_URL", "redis://redis:6379")
    redis_client = Redis.from_url(redis_url)
    subscriber = PipelineEventSubscriber(redis_client)

    try:
        await subscriber.subscribe()

        async for event in subscriber.listen():
            await websocket.send_json(event)
    except WebSocketDisconnect:
        logger.info("WebSocket client disconnected")
    except asyncio.CancelledError:
        logger.info("WebSocket connection cancelled")
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
    finally:
        await subscriber.close()
        await redis_client.close()
