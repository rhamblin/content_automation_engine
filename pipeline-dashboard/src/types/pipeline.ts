export type EventType = 'received' | 'processing' | 'completed' | 'error';

export interface PipelineEvent {
  event_type: EventType;
  service_name: string;
  message_type: string;
  job_id: string;
  correlation_id: string;
  timestamp: string;
  payload_preview?: Record<string, unknown>;
}

export type ServiceStatus = 'idle' | 'processing' | 'error';

export interface ServiceState {
  name: string;
  status: ServiceStatus;
  queue_depth: number;
  last_activity: string | null;
  current_job_id?: string;
}

export interface PipelineState {
  services: ServiceState[];
  total_jobs_today: number;
}

export type Theme = 'circuit' | 'cyberpunk' | 'modern' | 'terminal';
export type Transport = 'sse' | 'websocket';

export interface Job {
  id: string;
  correlation_id: string;
  type: string;
  status: EventType;
  started_at: string;
  current_service: string;
  events: PipelineEvent[];
}
