import { PipelineCanvas } from './components/PipelineCanvas';
import { DemoControlPanel } from './components/DemoControlPanel';
import { ThemeSelector } from './components/ThemeSelector';
import { JobDetailPanel } from './components/JobDetailPanel';
import { usePipelineSSE } from './hooks/usePipelineSSE';
import { usePipelineWebSocket } from './hooks/usePipelineWebSocket';
import { useTheme } from './hooks/useTheme';

function App() {
  // Initialize connections
  usePipelineSSE();
  usePipelineWebSocket();
  useTheme();

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">Pipeline Dashboard</h1>
        <ThemeSelector />
      </header>

      <main className="app-main">
        <div className="canvas-container">
          <PipelineCanvas />
        </div>

        <aside className="sidebar">
          <DemoControlPanel />
          <JobDetailPanel />
        </aside>
      </main>
    </div>
  );
}

export default App;
