# AI Team Coordination Copilot

A scaffold for an enterprise-grade AI-powered Team Coordination Copilot built with Next.js, TypeScript, Tailwind CSS, shadcn/ui, FastAPI, and Gemini API integration.

## What is included

- Architecture and design documentation
- Frontend and backend scaffold
- Dummy JSON storage for sample project data
- AI workflow and data flow definitions

## Notes

- No authentication, deployment, or production database integration is included.
- The current backend uses JSON storage and stubbed AI integration for easy prototyping.

## Run locally

### Quick Setup
```bash
# On Windows:
.\setup.ps1

# On Mac/Linux:
bash setup.sh
```

### Manual Setup
- Backend: `cd apps/api && pip install -r requirements.txt && uvicorn main:app --reload --host 127.0.0.1 --port 8000`
- Frontend: `cd apps/web && npm install && npm run dev`

### Environment Variables
Copy `.env.example` to `.env.local` (frontend) and configure if needed.
