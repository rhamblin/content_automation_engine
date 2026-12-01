import { useEffect, useRef } from 'react';
import { usePipelineStore } from './usePipelineState';
import type { PipelineEvent } from '../types/pipeline';

export function usePipelineWebSocket() {
  const { addEvent, setConnected, transport } = usePipelineStore();
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (transport !== 'websocket') {
      // Close existing connection if switching away from WebSocket
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
        setConnected(false);
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      return;
    }

    function connect() {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws/pipeline`;

      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnected(true);
      };

      ws.onmessage = (e) => {
        try {
          const event: PipelineEvent = JSON.parse(e.data);
          addEvent(event);
        } catch (err) {
          console.error('Failed to parse WebSocket event:', err);
        }
      };

      ws.onclose = () => {
        setConnected(false);
        // Reconnect after 2 seconds
        reconnectTimeoutRef.current = window.setTimeout(() => {
          if (transport === 'websocket') {
            connect();
          }
        }, 2000);
      };

      ws.onerror = () => {
        ws.close();
      };
    }

    connect();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      setConnected(false);
    };
  }, [transport, addEvent, setConnected]);
}
