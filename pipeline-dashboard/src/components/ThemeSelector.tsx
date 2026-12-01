import { motion } from 'framer-motion';
import { usePipelineStore } from '../hooks/usePipelineState';
import type { Theme, Transport } from '../types/pipeline';

const THEMES: { value: Theme; label: string }[] = [
  { value: 'circuit', label: 'Circuit' },
  { value: 'cyberpunk', label: 'Cyberpunk' },
  { value: 'modern', label: 'Modern' },
  { value: 'terminal', label: 'Terminal' },
];

const TRANSPORTS: { value: Transport; label: string }[] = [
  { value: 'sse', label: 'SSE' },
  { value: 'websocket', label: 'WebSocket' },
];

export function ThemeSelector() {
  const { theme, setTheme, transport, setTransport, isConnected } = usePipelineStore();

  return (
    <div className="theme-selector">
      <div className="selector-group">
        <span className="selector-label">Theme</span>
        <div className="toggle-group">
          {THEMES.map(({ value, label }) => (
            <motion.button
              key={value}
              className={`toggle-button ${theme === value ? 'active' : ''}`}
              onClick={() => setTheme(value)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {label}
            </motion.button>
          ))}
        </div>
      </div>

      <div className="selector-group">
        <span className="selector-label">Transport</span>
        <div className="toggle-group">
          {TRANSPORTS.map(({ value, label }) => (
            <motion.button
              key={value}
              className={`toggle-button ${transport === value ? 'active' : ''}`}
              onClick={() => setTransport(value)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {label}
            </motion.button>
          ))}
        </div>
      </div>

      <div className="connection-status">
        <span className={`status-dot ${isConnected ? 'connected' : 'disconnected'}`} />
        <span className="status-text">{isConnected ? 'Connected' : 'Disconnected'}</span>
      </div>
    </div>
  );
}
