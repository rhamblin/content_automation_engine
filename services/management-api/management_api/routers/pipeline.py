"""
Pipeline REST endpoints for dashboard.

Provides state information and demo triggers for the pipeline visualization.
"""

import os
import uuid
from datetime import datetime
from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel
from redis.asyncio import Redis

from common.app_logger import AppLogger
from common.providers.messaging.pipeline_events import EventType, PipelineEventPublisher

router = APIRouter(prefix="/api/pipeline", tags=["pipeline"])
logger = AppLogger(__name__)


class ServiceState(BaseModel):
    name: str
    status: Literal["idle", "processing", "error"]
    queue_depth: int
    last_activity: str | None


class PipelineState(BaseModel):
    services: list[ServiceState]
    total_jobs_today: int


class DemoTriggerRequest(BaseModel):
    job_type: Literal["content_generation", "promotion", "analytics", "activity_report"]


class DemoTriggerResponse(BaseModel):
    job_id: str
    message: str


# Service definitions for the pipeline visualization
SERVICES = [
    "scheduler",
    "channel-worker",
    "promotion-orchestrator",
    "analytics-collector",
    "activity-reporter",
]


@router.get("/state", response_model=PipelineState)
async def get_pipeline_state():
    """
    Get current pipeline state for initial dashboard render.

    Returns service statuses and queue depths.
    """
    # In a real implementation, this would query actual service states
    # For demo purposes, return mock idle states
    services = [
        ServiceState(
            name=name,
            status="idle",
            queue_depth=0,
            last_activity=None,
        )
        for name in SERVICES
    ]
    return PipelineState(services=services, total_jobs_today=0)


@router.post("/demo/trigger", response_model=DemoTriggerResponse)
async def trigger_demo_job(request: DemoTriggerRequest):
    """
    Trigger a demo job to visualize the pipeline in action.

    This publishes synthetic events that simulate a job flowing through the pipeline.
    """
    job_id = str(uuid.uuid4())[:8]
    correlation_id = str(uuid.uuid4())

    redis_url = os.environ.get("REDIS_URL", "redis://redis:6379")
    redis_client = Redis.from_url(redis_url)

    try:
        # Map job types to their flow through services
        flows = {
            "content_generation": [
                ("scheduler", "ContentGenerationRequested"),
                ("channel-worker", "ContentGenerationRequested"),
            ],
            "promotion": [
                ("scheduler", "PromotionOrchestratorRequested"),
                ("promotion-orchestrator", "PromotionOrchestratorRequested"),
                ("activity-reporter", "ActivityReportRequested"),
            ],
            "analytics": [
                ("scheduler", "CollectAnalyticsRequested"),
                ("analytics-collector", "CollectAnalyticsRequested"),
            ],
            "activity_report": [
                ("scheduler", "ActivityReportRequested"),
                ("activity-reporter", "ActivityReportRequested"),
            ],
        }

        flow = flows.get(request.job_type, flows["content_generation"])

        # Simulate the job flowing through services with delays
        import asyncio

        for service_name, message_type in flow:
            publisher = PipelineEventPublisher(redis_client, service_name)

            # Received
            await publisher.publish(
                event_type=EventType.RECEIVED,
                message_type=message_type,
                job_id=job_id,
                correlation_id=correlation_id,
                payload_preview={"demo": True, "type": request.job_type},
            )
            await asyncio.sleep(0.3)

            # Processing
            await publisher.publish(
                event_type=EventType.PROCESSING,
                message_type=message_type,
                job_id=job_id,
                correlation_id=correlation_id,
            )
            await asyncio.sleep(0.5)

            # Completed
            await publisher.publish(
                event_type=EventType.COMPLETED,
                message_type=message_type,
                job_id=job_id,
                correlation_id=correlation_id,
            )
            await asyncio.sleep(0.2)

        return DemoTriggerResponse(
            job_id=job_id,
            message=f"Demo {request.job_type} job triggered successfully",
        )
    finally:
        await redis_client.close()
