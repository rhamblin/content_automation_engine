import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { motion } from 'framer-motion';
import type { ServiceStatus } from '../types/pipeline';

export interface ServiceNodeData {
  label: string;
  status: ServiceStatus;
  queueDepth: number;
  lastActivity: string | null;
  currentJobId?: string;
}

function ServiceNodeComponent({ data }: NodeProps<ServiceNodeData>) {
  const isProcessing = data.status === 'processing';
  const isError = data.status === 'error';

  return (
    <motion.div
      className="service-node"
      data-status={data.status}
      animate={{
        scale: isProcessing ? [1, 1.02, 1] : 1,
      }}
      transition={{
        duration: 0.5,
        repeat: isProcessing ? Infinity : 0,
      }}
    >
      <Handle type="target" position={Position.Top} className="node-handle" />

      <div className="node-header">
        <span className="node-title">{data.label}</span>
        <span className={`node-indicator ${data.status}`} />
      </div>

      <div className="node-body">
        <div className="node-stat">
          <span className="stat-label">Status</span>
          <span className={`stat-value status-${data.status}`}>
            {isProcessing ? 'Processing' : isError ? 'Error' : 'Idle'}
          </span>
        </div>

        {data.queueDepth > 0 && (
          <div className="node-stat">
            <span className="stat-label">Queue</span>
            <span className="stat-value">{data.queueDepth}</span>
          </div>
        )}

        {data.currentJobId && (
          <div className="node-stat">
            <span className="stat-label">Job</span>
            <span className="stat-value job-id">{data.currentJobId}</span>
          </div>
        )}
      </div>

      <Handle type="source" position={Position.Bottom} className="node-handle" />
    </motion.div>
  );
}

export const ServiceNode = memo(ServiceNodeComponent);
