import { useEffect, useRef } from 'react';
import { usePipelineStore } from './usePipelineState';
import type { PipelineEvent } from '../types/pipeline';

export function usePipelineSSE() {
  const { addEvent, setConnected, transport } = usePipelineStore();
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (transport !== 'sse') {
      // Close existing connection if switching away from SSE
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
        setConnected(false);
      }
      return;
    }

    const es = new EventSource('/api/pipeline/events');
    eventSourceRef.current = es;

    es.onopen = () => {
      setConnected(true);
    };

    es.onmessage = (e) => {
      try {
        const event: PipelineEvent = JSON.parse(e.data);
        addEvent(event);
      } catch (err) {
        console.error('Failed to parse SSE event:', err);
      }
    };

    es.onerror = () => {
      setConnected(false);
      // EventSource automatically reconnects
    };

    return () => {
      es.close();
      setConnected(false);
    };
  }, [transport, addEvent, setConnected]);
}
