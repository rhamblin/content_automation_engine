# Pipeline Demo Dashboard - Implementation Plan

## Overview

A React + TypeScript frontend that visualizes real-time message flow between your Docker services. Perfect for job interviews to demonstrate distributed systems knowledge.

**Key Features:**
- No login required
- Real-time visualization via WebSocket
- Shows actual Redis pub/sub message flow
- Demo control panel to trigger sample jobs

---

## Architecture

```
┌─────────────────────┐       SSE         ┌─────────────────────┐
│   React Frontend    │◄──────────────────│   management-api    │
│   (port 3000)       │                   │   (port 8000)       │
│                     │   REST (trigger)  │                     │
│                     │──────────────────►│                     │
└─────────────────────┘                   └─────────┬───────────┘
                                                    │ subscribes
                                          ┌─────────▼───────────┐
                                          │   Redis pub/sub     │
                                          │  "pipeline_events"  │
                                          └─────────────────────┘
                                                    ▲
                            ┌───────────────────────┼───────────────────────┐
                            │                       │                       │
                    ┌───────┴───────┐       ┌───────┴───────┐       ┌───────┴───────┐
                    │   scheduler   │       │channel-worker │       │  analytics    │
                    └───────────────┘       └───────────────┘       └───────────────┘
                    (all workers publish events when processing)
```

**SSE vs WebSocket - Implement Both**

We'll implement both transport methods so you can compare and pick:

| Factor | SSE | WebSocket |
|--------|-----|-----------|
| Direction | Server → Client only | Bidirectional |
| Complexity | Simple (just HTTP) | Protocol upgrade |
| Reconnect | Auto (built-in) | Manual |
| Proxies | Works seamlessly | Can be blocked |
| Browser API | `EventSource` | `WebSocket` |

Frontend will have a toggle: `[SSE] [WebSocket]` to switch between them live.

---

## Pipeline Visualization Layout

```
                         ┌──────────────┐
                         │  SCHEDULER   │
                         └──────┬───────┘
                                │
        ┌───────────────────────┼───────────────────────┐
        │                       │                       │
        ▼                       ▼                       ▼
┌───────────────┐      ┌───────────────┐      ┌───────────────┐
│CHANNEL-WORKER │      │  PROMOTION-   │      │  ANALYTICS-   │
│  (3 stages)   │      │  ORCHESTRATOR │      │  COLLECTOR    │
└───────────────┘      └───────────────┘      └───────────────┘
                                │
                                ▼
                       ┌───────────────┐
                       │   ACTIVITY-   │
                       │   REPORTER    │
                       └───────────────┘
```

---

## Visual Style Options

We'll implement **3 visual themes** so you can compare and keep your favorite:

### Style A: Circuit Board (PCB)

```
┌─────────────────────────────────────────────────────────────────┐
│  Background: Dark green (#0a1f0a) with copper trace grid        │
│  Nodes: IC chip style with metallic pins                        │
│  Connections: Copper/gold traces with solder points             │
│  Active: Green LED glow + trace illumination                    │
│  Palette: #0a1f0a, #c9a227 (gold), #00ff88 (LED green)         │
└─────────────────────────────────────────────────────────────────┘

┌─●─●─●─────────────────●─●─●─┐
│      ╔═══════════════╗      │
│  ●   ║  SCHEDULER    ║   ●  │  ← IC chip with pins
│      ║  ● ACTIVE     ║      │  ← LED indicator
│  ●   ║  Queue: 3     ║   ●  │
│      ╚═══════════════╝      │
└─●─●─●─────────────────●─●─●─┘
        ║ ║ ║
        ═══════════════════════  ← copper traces
```

**Vibe:** Hardware engineering, embedded systems, retro-tech

---

### Style B: Neon Cyberpunk

```
┌─────────────────────────────────────────────────────────────────┐
│  Background: Pure black (#000) with subtle hex grid             │
│  Nodes: Glowing neon outlines, no fill                          │
│  Connections: Pulsing neon lines with particle trails           │
│  Active: Bright pulse + afterglow blur                          │
│  Palette: #000, #0ff (cyan), #f0f (magenta), #ff0 (warning)    │
└─────────────────────────────────────────────────────────────────┘

    ╭──────────────────╮
    │                  │  ← thin neon cyan border
    │   SCHEDULER      │
    │   ◉ processing   │  ← glowing dot
    │   ░░░░░░░░░░ 3   │  ← neon progress bar
    │                  │
    ╰──────────────────╯
           │
           ╰─ ─ ─ ● ─ ─ ─ ●  ← particle trail animation
```

**Vibe:** Sci-fi, futuristic, Blade Runner / Tron

---

### Style C: Clean Modern (Material/Linear)

```
┌─────────────────────────────────────────────────────────────────┐
│  Background: Off-white (#fafafa) or dark (#1a1a2e)              │
│  Nodes: Rounded cards with subtle shadows                       │
│  Connections: Smooth bezier curves, animated dots               │
│  Active: Soft blue highlight + ripple                           │
│  Palette: #1a1a2e, #4f46e5 (indigo), #10b981 (success green)   │
└─────────────────────────────────────────────────────────────────┘

    ┌────────────────────┐
    │  ⚙️ Scheduler      │  ← clean card with icon
    │                    │
    │  Status: Active    │
    │  Queue depth: 3    │
    │  ━━━━━━━━━━━━━━━━ │  ← subtle progress bar
    └────────────────────┘
            │
            ●────────────●  ← animated dots on path
```

**Vibe:** Professional, enterprise SaaS, polished demo

---

### Style D: Terminal/Hacker

```
┌─────────────────────────────────────────────────────────────────┐
│  Background: Black with scanlines + CRT curve                   │
│  Nodes: ASCII box-drawing characters                            │
│  Connections: Dashed lines with blinking cursors                │
│  Active: Green text flicker + typing animation                  │
│  Palette: #000, #00ff00 (matrix green), #ff0000 (error)        │
└─────────────────────────────────────────────────────────────────┘

    ┌──────────────────────────┐
    │ $ scheduler             │
    │ > status: RUNNING       │
    │ > queue_depth: 3        │
    │ > last_job: 2s ago      │
    │ > _                     │  ← blinking cursor
    └──────────────────────────┘
              │
              └──────▶  ← ASCII arrow

```

**Vibe:** Dev tools, hacker aesthetic, terminal vibes

---

## Implementation Approach for Styles

We'll build a **theme system** with CSS variables so switching is instant:

```typescript
// theme-selector in top-right corner
const themes = ['circuit', 'cyberpunk', 'modern', 'terminal'];

// Each theme is a CSS file:
// - circuit-theme.css
// - cyberpunk-theme.css
// - modern-theme.css
// - terminal-theme.css
```

You can toggle between styles during the demo and pick your favorite.

---

## Files to Create

### Backend (management-api)

| File | Purpose |
|------|---------|
| `services/management-api/management_api/routers/pipeline_sse.py` | SSE endpoint `GET /api/pipeline/events` - streams events via HTTP |
| `services/management-api/management_api/routers/pipeline_ws.py` | WebSocket endpoint `/ws/pipeline` - streams events via WebSocket |
| `services/management-api/management_api/routers/pipeline.py` | REST endpoints: `GET /api/pipeline/state`, `POST /api/pipeline/demo/trigger` |
| `common/src/common/providers/messaging/pipeline_events.py` | Utility for workers to publish events to `pipeline_events` channel |

### Frontend

```
frontend/
├── src/
│   ├── components/
│   │   ├── PipelineCanvas.tsx       # Main React Flow canvas
│   │   ├── ServiceNode.tsx          # Custom node (adapts to theme)
│   │   ├── MessageEdge.tsx          # Animated edge (adapts to theme)
│   │   ├── JobDetailPanel.tsx       # Side panel for selected job
│   │   ├── DemoControlPanel.tsx     # Trigger demo jobs
│   │   └── ThemeSelector.tsx        # Toggle between 4 styles
│   ├── hooks/
│   │   ├── usePipelineSSE.ts        # SSE connection via EventSource
│   │   ├── usePipelineWebSocket.ts  # WebSocket connection
│   │   ├── usePipelineState.ts      # State management
│   │   ├── useTransport.ts          # Toggle SSE vs WebSocket
│   │   └── useTheme.ts              # Theme state
│   ├── styles/
│   │   ├── themes/
│   │   │   ├── circuit.css
│   │   │   ├── cyberpunk.css
│   │   │   ├── modern.css
│   │   │   └── terminal.css
│   │   └── base.css
│   ├── types/
│   │   └── pipeline.ts
│   └── App.tsx
├── package.json
├── vite.config.ts
└── Dockerfile
```

### Configuration

| File | Change |
|------|--------|
| `docker-compose.yaml` | Add `pipeline-dashboard` service |
| `config/local/variables.env` | Add `PIPELINE_EVENTS_ENABLED=true` |
| `Makefile` | Add `dashboard` and `demo` targets |

---

## Files to Modify

| File | Change |
|------|--------|
| `services/management-api/management_api/app.py` | Register pipeline routers |
| `services/scheduler/scheduler/worker.py` | Publish events when triggering jobs |
| `services/channel-worker/channel_worker/worker.py` | Publish events at each stage |
| `services/promotion-orchestrator/...` | Publish events |
| `services/analytics-collector/...` | Publish events |
| `services/activity-reporter/...` | Publish events |

---

## Key Libraries

| Library | Purpose |
|---------|---------|
| `@xyflow/react` | Pipeline graph visualization |
| `tailwindcss` | Base styling |
| `framer-motion` | Animations (glow, pulse, particles) |
| `zustand` | State management |

---

## Event Schema (Redis → WebSocket → Frontend)

```typescript
interface PipelineEvent {
  event_type: "received" | "processing" | "completed" | "error";
  service_name: string;
  message_type: string;
  job_id: string;
  correlation_id: string;
  timestamp: string;
  payload_preview?: object;
}
```

---

## Makefile Commands

```makefile
dashboard:        ## Start pipeline demo dashboard only
demo:             ## Start full demo (infra + services + dashboard)
demo-trigger:     ## Inject a sample job to see the pipeline light up
```

---

## Verification

1. `make demo` - Start all services + dashboard
2. Open `http://localhost:3000` - See pipeline UI
3. Use theme selector to try all 4 styles
4. Click "Trigger Demo Job" button
5. Watch nodes light up in sequence: Scheduler → Channel-Worker → Publication
6. Pick your favorite theme
7. Delete the other theme CSS files if desired

---

## Implementation Order

1. **Backend SSE** - Add `GET /api/pipeline/events` to management-api
2. **Backend WebSocket** - Add `/ws/pipeline` to management-api
3. **Event publishing** - Add to each worker service
4. **Frontend scaffold** - React + Vite + React Flow setup
5. **Base components** - Nodes, edges, canvas
6. **Transport toggle** - SSE vs WebSocket selector
7. **Theme system** - CSS variables + theme files
8. **Style A: Circuit** - First complete theme
9. **Style B: Cyberpunk** - Second theme
10. **Style C: Modern** - Third theme
11. **Style D: Terminal** - Fourth theme
12. **Demo controls** - Trigger button + job panel
13. **Docker integration** - Add to compose, update Makefile
