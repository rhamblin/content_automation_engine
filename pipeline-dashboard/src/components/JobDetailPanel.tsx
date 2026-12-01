import { usePipelineStore } from '../hooks/usePipelineState';

export function JobDetailPanel() {
  const { events, jobs } = usePipelineStore();

  return (
    <div className="job-detail-panel">
      <h3 className="panel-title">Event Log</h3>

      <div className="event-list">
        {events.length === 0 ? (
          <div className="empty-state">
            No events yet. Trigger a demo job to see events flow.
          </div>
        ) : (
          events.slice(0, 20).map((event, idx) => (
            <div key={`${event.job_id}-${event.timestamp}-${idx}`} className="event-item">
              <div className="event-header">
                <span className={`event-type ${event.event_type}`}>
                  {event.event_type.toUpperCase()}
                </span>
                <span className="event-service">{event.service_name}</span>
              </div>
              <div className="event-details">
                <span className="event-job">Job: {event.job_id}</span>
                <span className="event-time">
                  {new Date(event.timestamp).toLocaleTimeString()}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {jobs.size > 0 && (
        <>
          <h3 className="panel-title">Recent Jobs</h3>
          <div className="job-list">
            {Array.from(jobs.values())
              .slice(-5)
              .reverse()
              .map((job) => (
                <div key={job.id} className="job-item">
                  <div className="job-header">
                    <code className="job-id">{job.id}</code>
                    <span className={`job-status ${job.status}`}>
                      {job.status}
                    </span>
                  </div>
                  <div className="job-info">
                    <span>Type: {job.type}</span>
                    <span>Events: {job.events.length}</span>
                  </div>
                </div>
              ))}
          </div>
        </>
      )}
    </div>
  );
}
