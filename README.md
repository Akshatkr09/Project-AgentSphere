# AgentSphere

AgentSphere is an educational multi-tenant AI workspace MVP. The repository contains a Next.js dashboard, an Express REST API, a FastAPI document processor, and PostgreSQL persistence.

> **Scope note:** the supplied assessment handbook defines 15 mandatory advanced assessments. This repository is a demonstrable MVP subset, not a completed implementation of all 15. The working areas and limitations are listed below; do not represent unimplemented assessment items as complete.

## Implemented in this MVP

- JWT login and tenant-scoped records for the seeded workspace
- Create, edit, pause, and activate AI agents
- Prompt version creation and history
- Tool registry with enable/disable controls
- TXT and Markdown ingestion, FastAPI text chunking, and keyword retrieval
- Agent execution records, basic token/cost estimates, and human approval decisions
- Usage dashboard and clearly simulated billing view
- API/processor health endpoints, Dockerfiles, Docker Compose, and basic tests

## Known limitations

- The default agent response is deterministic demo logic. An optional OpenAI Chat Completions path is available when configured; this is not a general provider gateway.
- The FastAPI service performs text chunking only. There is no embeddings pipeline or vector database.
- The tool registry stores metadata and enabled state; it does not execute arbitrary external tools.
- There is no workflow canvas or full multi-step orchestration engine, cancellation, or durable job queue.
- Roles are stored, but complete RBAC, platform administration, scoped API keys, encrypted provider-secret storage, and detailed audit review are not implemented.
- Billing is simulated. Redis is included only in local Compose and is not part of the current production request path.
- Tests are starter-level and do not constitute the full unit/API/integration/E2E/security suite in the assessment handbook.

## Architecture

```text
Next.js dashboard (Vercel)
          |
          | HTTPS + JWT
          v
Express REST API (Render) ---- PostgreSQL (Neon)
          |
          | shared processor key
          v
FastAPI text processor (Render)
```

## Run locally with Docker

Prerequisites: Git and Docker Desktop with Docker Compose.

```powershell
# Windows PowerShell
Copy-Item .env.example .env
docker compose up --build
```

Open:

- Frontend: http://localhost:3000
- API health: http://localhost:4000/health
- Processor docs: http://localhost:8000/docs

Local-only demo login:

- Email: `owner@demo.com`
- Password: `Password123!`

Do not reuse these local credentials in a public deployment.

## Deployment

See **[DEPLOYMENT.md](DEPLOYMENT.md)** for the Vercel + Render + Neon setup, required environment variables, and end-to-end verification checklist.

## Tests

Processor tests:

```bash
cd services/processor
pip install -r requirements.txt
pytest
```

API starter tests:

```bash
cd services/api
npm install
npm test
```

## Repository

Source repository: https://github.com/Akshatkr09/Project-AgentSphere

## Security notes

- Keep real environment files and provider credentials out of Git.
- Use unique production JWT, processor, and administrator secrets.
- The browser stores its access token in local storage in this MVP; a production SaaS should use secure HttpOnly cookies and refresh-token rotation/revocation.
- Use HTTPS and keep the database private.
- This is an educational MVP, not a claim of enterprise or regulatory compliance.
