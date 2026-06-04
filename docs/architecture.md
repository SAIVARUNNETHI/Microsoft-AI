# AI Team Coordination Copilot Architecture

## 1. Architecture

An enterprise-grade project coordination product with a modern SaaS frontend and an AI-enabled backend.

- Frontend: Next.js + TypeScript + Tailwind CSS + shadcn/ui
- Backend: FastAPI serving project intelligence endpoints
- Data storage: JSON files for prototyping and sample data
- AI integration: Gemini API for natural language understanding, task extraction, report synthesis, and question answering

### Core capabilities

- Extract tasks, owners, deadlines, decisions, and dependencies from meeting notes.
- Collect progress updates and surface risks.
- Detect blockers, delays, and project risks.
- Generate follow-up actions and project reports.
- Answer contextual project queries.

## 2. Folder structure

- `apps/web/` — frontend application
- `apps/api/` — backend service code
- `data/dummy/` — sample JSON data for meetings, tasks, and reports
- `docs/` — architecture and design documentation

## 3. Frontend design

The UI is inspired by Linear, Notion, and Asana with a clean enterprise dashboard.

Pages:
- Dashboard: KPI summaries, risk signals, active blockers, and project health cards.
- Projects: Project status, milestone timelines, dependency graphs, and task heatmaps.
- Team Coordination: Meeting note ingestion, action items, owner alignment, and collaborative updates.
- AI Command Center: AI prompts, recommended follow-ups, and conversational project assistant.
- Reports: Daily/weekly summaries, risk reports, and executive-ready project snapshots.

Focus:
- High visibility of current priorities
- AI-generated insights and follow-up actions
- Fast access to project context and status

## 4. Backend design

The backend exposes one service layer for project intelligence.

Core API areas:
- `/api/status` — health and version
- `/api/context` — load project context and team state
- `/api/extract` — extract tasks, deadlines, owners, and decisions from notes
- `/api/risk` — detect blockers, delays, and risk signals
- `/api/reports` — generate project reports and summaries
- `/api/ai-query` — answer project questions with context

Implementation details:
- JSON storage is the prototype persistence layer.
- AI service wraps the Gemini API and handles prompt construction.
- Data models include meetings, tasks, updates, blockers, and reports.

## 5. AI workflow

1. Ingest meeting notes and project updates.
2. Extract structured items: tasks, owners, deadlines, decisions, dependencies.
3. Normalize and persist project facts to JSON.
4. Analyze progress updates and compare against deadlines.
5. Detect blockers, delays, and risk signals.
6. Generate follow-up messages and report drafts.
7. Answer questions using the current project context.

AI responsibilities:
- Task extraction
- Progress analysis
- Risk detection
- Follow-up generation
- Report synthesis
- Contextual question answering

## 6. Data flow

1. User submits meeting notes or status updates from the frontend.
2. Frontend calls FastAPI endpoints.
3. FastAPI persists raw input and stores extracted project facts in JSON.
4. Backend AI service sends structured prompts to Gemini.
5. Gemini returns extracted entities, summaries, follow-ups, or answers.
6. Frontend displays live dashboards, coordination insights, and reports.

> Note: This architecture intentionally avoids database integration and authentication in the first iteration. JSON storage allows proof-of-concept development while preserving data shape for future migration.
