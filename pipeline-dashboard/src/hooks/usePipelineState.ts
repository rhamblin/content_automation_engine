import { create } from 'zustand';
import type { PipelineEvent, ServiceState, Job, Theme, Transport } from '../types/pipeline';

interface PipelineStore {
  // Service states
  services: Map<string, ServiceState>;
  updateService: (name: string, state: Partial<ServiceState>) => void;

  // Jobs
  jobs: Map<string, Job>;
  addEvent: (event: PipelineEvent) => void;
  selectedJobId: string | null;
  selectJob: (id: string | null) => void;

  // Event log
  events: PipelineEvent[];

  // Settings
  theme: Theme;
  setTheme: (theme: Theme) => void;
  transport: Transport;
  setTransport: (transport: Transport) => void;

  // Connection
  isConnected: boolean;
  setConnected: (connected: boolean) => void;
}

const INITIAL_SERVICES: [string, ServiceState][] = [
  ['scheduler', { name: 'scheduler', status: 'idle', queue_depth: 0, last_activity: null }],
  ['channel-worker', { name: 'channel-worker', status: 'idle', queue_depth: 0, last_activity: null }],
  ['promotion-orchestrator', { name: 'promotion-orchestrator', status: 'idle', queue_depth: 0, last_activity: null }],
  ['analytics-collector', { name: 'analytics-collector', status: 'idle', queue_depth: 0, last_activity: null }],
  ['activity-reporter', { name: 'activity-reporter', status: 'idle', queue_depth: 0, last_activity: null }],
];

export const usePipelineStore = create<PipelineStore>((set, get) => ({
  services: new Map(INITIAL_SERVICES),

  updateService: (name, state) => {
    set((s) => {
      const services = new Map(s.services);
      const current = services.get(name) || { name, status: 'idle', queue_depth: 0, last_activity: null };
      services.set(name, { ...current, ...state });
      return { services };
    });
  },

  jobs: new Map(),

  addEvent: (event) => {
    set((s) => {
      // Update events log (keep last 100)
      const events = [event, ...s.events].slice(0, 100);

      // Update service state
      const services = new Map(s.services);
      const service = services.get(event.service_name);
      if (service) {
        services.set(event.service_name, {
          ...service,
          status: event.event_type === 'processing' ? 'processing' :
                  event.event_type === 'error' ? 'error' : 'idle',
          last_activity: event.timestamp,
          current_job_id: event.event_type === 'processing' ? event.job_id : undefined,
        });
      }

      // Update or create job
      const jobs = new Map(s.jobs);
      const existingJob = jobs.get(event.job_id);
      if (existingJob) {
        jobs.set(event.job_id, {
          ...existingJob,
          status: event.event_type,
          current_service: event.service_name,
          events: [...existingJob.events, event],
        });
      } else {
        jobs.set(event.job_id, {
          id: event.job_id,
          correlation_id: event.correlation_id,
          type: event.message_type,
          status: event.event_type,
          started_at: event.timestamp,
          current_service: event.service_name,
          events: [event],
        });
      }

      return { events, services, jobs };
    });
  },

  selectedJobId: null,
  selectJob: (id) => set({ selectedJobId: id }),

  events: [],

  theme: 'cyberpunk',
  setTheme: (theme) => set({ theme }),

  transport: 'sse',
  setTransport: (transport) => set({ transport }),

  isConnected: false,
  setConnected: (isConnected) => set({ isConnected }),
}));
