# AgentSphere

**A multi-tenant AI agent, knowledge and workflow automation platform — MVP**

AgentSphere is a web-based workspace for configuring AI agents, managing prompt versions and tools, uploading knowledge documents, reviewing executions, handling human approvals, and monitoring usage.

## Live Demo

- **Application:** https://project-agentsphere-web.vercel.app
- **GitHub Repository:** https://github.com/Akshatkr09/Project-AgentSphere
- **Frontend Hosting:** Vercel
- **Backend / Processor Hosting:** Render
- **Database:** PostgreSQL on Neon

> The live application is an educational MVP. Billing is simulated, and some AI/tooling capabilities are intentionally demo-level. See [Known Limitations](#known-limitations) before evaluating the implementation.

## Features

- **Workspace authentication:** JWT-based login and tenant-associated user records.
- **Agent management:** Create, edit, pause, activate, and configure agents.
- **Prompt versioning:** Add and review versioned prompt content for an agent.
- **Tool registry:** Register tools and enable or disable them for a workspace. The registry is configuration metadata; it does not run arbitrary external tools.
- **Knowledge ingestion:** Upload TXT and Markdown documents; process and split text into chunks through the Python service.
- **Knowledge search:** Search indexed chunks using keyword matching.
- **Agent executions:** Run an agent, persist execution records, and view execution history.
- **Human approvals:** Pause configured executions for an approval decision; approve or reject them from the dashboard.
- **Usage dashboard:** Review execution counts, token estimates, and estimated costs.
- **Billing view:** Display a clearly labelled simulated subscription/billing summary.
- **Operational endpoints:** API and processor health endpoints, Dockerfiles, Docker Compose, and starter automated tests.

## Screens / Modules

| Module | Purpose |
|---|---|
| Overview | Workspace activity, agents, executions, documents, and pending approvals |
| Agents | Create and manage AI agents |
| Prompts | Maintain prompt versions associated with an agent |
| Tools | Manage the workspace tool registry |
| Knowledge | Upload documents and search processed text |
| Executions | Inspect execution records and outcomes |
| Approvals | Approve or reject executions waiting for review |
| Usage | Review token estimates and execution activity |
| Billing | View simulated plan and billing information |

## Architecture

```text
                 Browser
                    |
                    v
       Next.js 14 Dashboard (Vercel)
                    |
              HTTPS + JWT
                    |
                    v
         Express REST API (Render)
             |             |
             |             +----------------------+
             v                                    v
    PostgreSQL (Neon)                   FastAPI Processor (Render)
    tenants, users, agents,              text validation and chunking
    prompts, documents, chunks,
    executions, approvals, usage
```

### Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, React 18, TypeScript |
| Backend API | Node.js, Express.js |
| Python service | Python, FastAPI, Pydantic |
| Database | PostgreSQL |
| Authentication | JWT, bcrypt |
| Validation | Zod (API), Pydantic (processor) |
| File handling | Multer; TXT and Markdown |
| Containers | Docker, Docker Compose |
| Deployment | Vercel, Render, Neon |
| Tests | Vitest (API starter tests), pytest (processor tests) |

## Repository Structure

```text
AgentSphere/
├── apps/
│   └── web/                    # Next.js dashboard
├── services/
│   ├── api/                    # Express API and PostgreSQL access
│   │   └── src/
│   │       ├── db/              # Schema and demo initialization
│   │       ├── index.js         # API routes and server setup
│   │       └── utils.test.js    # API starter tests
│   └── processor/              # FastAPI text-processing service
│       ├── app/main.py
│       └── tests/
├── .env.example
├── docker-compose.yml
├── DEPLOYMENT.md
└── POSTMAN_COLLECTION.json
```

## Run Locally

### Prerequisites

- Git
- Docker Desktop with Docker Compose

### Start the application

```bash
git clone https://github.com/Akshatkr09/Project-AgentSphere.git
cd Project-AgentSphere
cp .env.example .env
docker compose up --build
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

### Local URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Express API health | http://localhost:4000/health |
| FastAPI processor health | http://localhost:8000/health |
| FastAPI interactive docs | http://localhost:8000/docs |

### Local demo login

- **Email:** `owner@demo.com`
- **Password:** `Password123!`

These credentials are for local demo use only. Do not use them for a public or production deployment.

## Environment Configuration

Start with `.env.example` for local development. Important variables include:

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret used to sign access tokens |
| `WEB_ORIGIN` | Allowed frontend origin for CORS |
| `PROCESSOR_URL` | Base URL of the FastAPI processor |
| `PROCESSOR_API_KEY` | Shared key for API-to-processor requests |
| `SEED_DEMO_DATA` | Enables initial demo workspace seeding |
| `NEXT_PUBLIC_API_URL` | API base URL embedded in the frontend |
| `OPENAI_API_KEY` | Optional key for the external OpenAI chat-completions path |
| `OPENAI_MODEL` | Optional model name; defaults to `gpt-4o-mini` |

Never commit real `.env` files, database credentials, JWT secrets, or provider API keys.

## Tests

### Python processor

```bash
cd services/processor
pip install -r requirements.txt
pytest
```

The processor test suite currently contains four tests covering its basic processing and authorization behavior.

### Express API

```bash
cd services/api
npm install
npm test
```

The API test suite is starter-level and does not yet provide comprehensive route, integration, security, or end-to-end coverage.

## Deployment

The application is deployed using:

- **Vercel** for the Next.js frontend
- **Render** for the Express API and FastAPI processor
- **Neon** for managed PostgreSQL

See [DEPLOYMENT.md](DEPLOYMENT.md) for the service configuration, environment variables, deployment sequence, and verification checklist.

## Known Limitations

This repository is a working MVP subset of the larger assessment brief; it does **not** claim completion of all 15 mandatory assessments.

- The default agent response is deterministic demo logic. An optional OpenAI Chat Completions integration is available when configured; there is no complete multi-provider gateway.
- Knowledge processing supports TXT and Markdown text only. The processor chunks text; embeddings, semantic vector search, and vector database integration are not implemented.
- Knowledge retrieval uses keyword matching rather than vector similarity.
- The tool registry stores tool metadata and enabled state; arbitrary external tool execution and a secure tool sandbox are not implemented.
- There is no visual workflow canvas or durable multi-step orchestration engine with retries, cancellation, and idempotent tool actions.
- The application includes basic tenant-associated data access, but it does not implement the full role matrix, platform administration, scoped API keys, or complete resource-level RBAC required by the assessment.
- Provider-secret vaulting, prompt-injection defenses, and comprehensive security controls remain future work.
- Token counts and costs are estimates. Billing and subscription information are simulated; no real payments are processed.
- Redis is included in the local Docker Compose setup but is not used by the current production request path.
- Automated tests are starter-level and do not cover the complete unit, API, integration, E2E, security, load, and failure-path suite in the assessment handbook.
- The production frontend build has passed on Vercel. Full end-to-end validation of every workflow should be performed against the live deployment.

## Security and Responsible Use

- Use synthetic/demo data only.
- Use unique production secrets and HTTPS.
- Keep database and provider credentials out of source control.
- Do not treat this educational MVP as a certified or compliant production AI platform.
- The browser currently stores the access token in local storage. A hardened production implementation should move to secure HttpOnly cookies and robust refresh-token rotation/revocation.

## Project Links

- **Live application:** https://project-agentsphere-web.vercel.app
- **Source code:** https://github.com/Akshatkr09/Project-AgentSphere
- **Deployment guide:** [DEPLOYMENT.md](DEPLOYMENT.md)

---

Built as a hands-on project in AI SaaS architecture, full-stack development, document processing, API design, containerization, and cloud deployment.
