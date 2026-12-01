import { useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  type Node,
  type Edge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { ServiceNode, type ServiceNodeData } from './ServiceNode';
import { MessageEdge, type MessageEdgeData } from './MessageEdge';
import { usePipelineStore } from '../hooks/usePipelineState';

const nodeTypes = {
  service: ServiceNode,
};

const edgeTypes = {
  message: MessageEdge,
};

// Fixed positions for pipeline layout
const NODE_POSITIONS = {
  'scheduler': { x: 400, y: 50 },
  'channel-worker': { x: 150, y: 200 },
  'promotion-orchestrator': { x: 400, y: 200 },
  'analytics-collector': { x: 650, y: 200 },
  'activity-reporter': { x: 400, y: 350 },
};

// Define the pipeline connections
const PIPELINE_EDGES: Array<{ source: string; target: string }> = [
  { source: 'scheduler', target: 'channel-worker' },
  { source: 'scheduler', target: 'promotion-orchestrator' },
  { source: 'scheduler', target: 'analytics-collector' },
  { source: 'promotion-orchestrator', target: 'activity-reporter' },
];

export function PipelineCanvas() {
  const services = usePipelineStore((s) => s.services);

  const nodes: Node<ServiceNodeData>[] = useMemo(() => {
    return Array.from(services.values()).map((service) => ({
      id: service.name,
      type: 'service',
      position: NODE_POSITIONS[service.name as keyof typeof NODE_POSITIONS] || { x: 0, y: 0 },
      data: {
        label: service.name,
        status: service.status,
        queueDepth: service.queue_depth,
        lastActivity: service.last_activity,
        currentJobId: service.current_job_id,
      },
      draggable: false,
    }));
  }, [services]);

  const edges: Edge<MessageEdgeData>[] = useMemo(() => {
    return PIPELINE_EDGES.map(({ source, target }) => {
      const sourceService = services.get(source);
      const targetService = services.get(target);
      const isActive =
        sourceService?.status === 'processing' ||
        targetService?.status === 'processing';

      return {
        id: `${source}-${target}`,
        source,
        target,
        type: 'message',
        data: { isActive },
        animated: isActive,
      };
    });
  }, [services]);

  return (
    <div className="pipeline-canvas">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        proOptions={{ hideAttribution: true }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        panOnScroll
        zoomOnScroll
        minZoom={0.5}
        maxZoom={1.5}
      >
        <Background />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
