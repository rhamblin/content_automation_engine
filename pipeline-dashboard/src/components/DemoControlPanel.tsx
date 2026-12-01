import { useState } from 'react';
import { motion } from 'framer-motion';

type JobType = 'content_generation' | 'promotion' | 'analytics' | 'activity_report';

const JOB_TYPES: { value: JobType; label: string; description: string }[] = [
  {
    value: 'content_generation',
    label: 'Content Generation',
    description: 'Scheduler -> Channel Worker',
  },
  {
    value: 'promotion',
    label: 'Promotion',
    description: 'Scheduler -> Promotion -> Activity Reporter',
  },
  {
    value: 'analytics',
    label: 'Analytics',
    description: 'Scheduler -> Analytics Collector',
  },
  {
    value: 'activity_report',
    label: 'Activity Report',
    description: 'Scheduler -> Activity Reporter',
  },
];

export function DemoControlPanel() {
  const [isLoading, setIsLoading] = useState(false);
  const [lastJobId, setLastJobId] = useState<string | null>(null);

  async function triggerJob(jobType: JobType) {
    setIsLoading(true);
    setLastJobId(null);

    try {
      const response = await fetch('/api/pipeline/demo/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ job_type: jobType }),
      });

      if (response.ok) {
        const data = await response.json();
        setLastJobId(data.job_id);
      }
    } catch (error) {
      console.error('Failed to trigger demo job:', error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="demo-control-panel">
      <h3 className="panel-title">Demo Controls</h3>

      <div className="job-buttons">
        {JOB_TYPES.map(({ value, label, description }) => (
          <motion.button
            key={value}
            className="job-button"
            onClick={() => triggerJob(value)}
            disabled={isLoading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <span className="button-label">{label}</span>
            <span className="button-description">{description}</span>
          </motion.button>
        ))}
      </div>

      {lastJobId && (
        <div className="last-job">
          <span className="last-job-label">Last triggered:</span>
          <code className="last-job-id">{lastJobId}</code>
        </div>
      )}
    </div>
  );
}
