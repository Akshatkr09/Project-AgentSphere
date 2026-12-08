# AgentSphere — Deployment Guide

## Production deployment (Vercel + Render + Neon)

This deployment separates the public Next.js site, the Express API, the Python processor, and PostgreSQL. Use the same GitHub repository for all three application services.

### Service layout

| Component | Host | Root directory | Runtime |
|---|---|---|---|
| Frontend | Vercel | `apps/web` | Next.js |
| Express API | Render Web Service | `services/api` | Docker |
| FastAPI processor | Render Web Service | `services/processor` | Docker |
| PostgreSQL | Neon | managed database | PostgreSQL |

Redis is not needed for this MVP's current application flow. Do not deploy it unless you later add a real queue/cache consumer.

### Step A — Push the project to GitHub

1. Extract the deployment-ready ZIP.
2. Open PowerShell in the extracted `AgentSphere` folder.
3. The target repository is `https://github.com/Akshatkr09/Project-AgentSphere`.
4. Run the following only when the repository is empty (otherwise clone it and merge the files rather than initializing a second history):

```bash
git init
git add .
git commit -m "Initial AgentSphere implementation"
git branch -M main
git remote add origin https://github.com/Akshatkr09/Project-AgentSphere.git
git push -u origin main
```

Do not commit `.env`. It is excluded by `.gitignore`.

### Step B — Create the production PostgreSQL database on Neon

1. Create a Neon account and a new project.
2. Select a region reasonably close to your Render services.
3. Open the project's **Connect** dialog.
4. Select the production branch, database, and role.
5. Copy the connection string. Prefer the pooled connection string for a web service.
6. Keep it private. It contains database credentials.

It will look similar to:

```text
postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require
```

Do not paste the real URL into GitHub or this README. You will add it as the Render `DATABASE_URL` environment variable. Neon connection details are available from its Connect dialog; pooled connections can be selected there.

### Step C — Deploy the Python processor on Render

1. Sign in to Render and connect your GitHub account.
2. Select **New → Web Service** and choose the AgentSphere repository.
3. Set:
   - Name: `agentsphere-processor`
   - Branch: `main`
   - Docker build context: `services/processor`
   - Runtime: `Docker`
   - Dockerfile Path (repo-relative): `services/processor/Dockerfile`
   - Instance type: choose an available plan suitable for your demo
4. Under **Health Check Path**, enter `/health`.
5. Add an environment variable:
   - `PROCESSOR_API_KEY` = generate a long random secret (at least 32 characters)
   - `NODE_ENV` = `production`
6. Create the service and wait until Render reports it as live.
7. Copy its public URL, for example `https://agentsphere-processor.onrender.com`.
8. Test `https://YOUR-PROCESSOR-URL/health` in a browser. It should return JSON with `status: ok`.

The `/chunk` endpoint requires the shared processor key. Keep the key private.

### Step D — Deploy the Express API on Render

1. In Render, select **New → Web Service** again and choose the same GitHub repository.
2. Set:
   - Name: `agentsphere-api`
   - Branch: `main`
   - Docker build context: `services/api`
   - Runtime: `Docker`
   - Dockerfile Path (repo-relative): `services/api/Dockerfile`
3. Set Health Check Path to `/health`.
4. Add these environment variables:

| Key | Value |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | Neon connection string copied in Step B |
| `PGSSL` | `true` |
| `JWT_SECRET` | A unique random secret, at least 32 characters |
| `WEB_ORIGIN` | `https://YOUR-VERCEL-DOMAIN.vercel.app` (set after Step E; update and redeploy later) |
| `PROCESSOR_URL` | Processor URL from Step C, with no trailing slash |
| `PROCESSOR_API_KEY` | Exactly the same secret configured on the processor |
| `SEED_DEMO_DATA` | `true` for the first deployment |
| `DEMO_TENANT_NAME` | `AgentSphere Demo` |
| `DEMO_ADMIN_NAME` | `Workspace Owner` |
| `DEMO_ADMIN_EMAIL` | Your chosen login email |
| `DEMO_ADMIN_PASSWORD` | A unique password of at least 14 characters |
| `OPENAI_API_KEY` | Optional; leave unset for local demo model |
| `OPENAI_MODEL` | `gpt-4o-mini` (used only if an API key is configured) |

Generate a JWT secret in PowerShell:

```powershell
[Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(48))
```

Generate a processor key the same way, and use the same value in both Render services. Generate a separate strong password for the demo admin.

5. Create the service. On startup, the container creates the schema and seeds the configured demo workspace because `SEED_DEMO_DATA=true`.
6. Wait for the deployment to become live.
7. Open `https://YOUR-API-URL/health`. It should return `status: ok` and `database: connected`.
8. Keep the generated login credentials safe. You will use them on the frontend.

**After the first successful seed:** you can set `SEED_DEMO_DATA=false` in Render and redeploy. The existing user and data remain in PostgreSQL; this prevents seed logic from running on later restarts. If you change the admin email/password environment variables after seeding, the existing account is not automatically changed.

### Step E — Deploy the Next.js frontend on Vercel

1. Sign in to Vercel using GitHub.
2. Select **Add New → Project** and import the AgentSphere repository.
3. Configure:
   - Framework Preset: `Next.js`
   - Root Directory: `apps/web`
   - Build Command: `npm run build` (or the detected default)
   - Output Directory: leave the default
   - Install Command: `npm install` (or the detected default)
4. Before deploying, add this environment variable:

```text
NEXT_PUBLIC_API_URL=https://YOUR-API-URL.onrender.com/api
```

5. Deploy the project.
6. Copy the production Vercel URL, for example `https://agentsphere-demo.vercel.app`.

`NEXT_PUBLIC_API_URL` is embedded into the browser bundle at build time. If you change it later, trigger a new Vercel deployment.

### Step F — Connect CORS and finish the deployment

1. Return to the Render `agentsphere-api` service.
2. Open **Environment**.
3. Set `WEB_ORIGIN` to the exact Vercel production origin, with no trailing slash:

```text
https://YOUR-VERCEL-DOMAIN.vercel.app
```

4. Save and redeploy the API.
5. Open the Vercel website and sign in using `DEMO_ADMIN_EMAIL` and `DEMO_ADMIN_PASSWORD` configured in Step D.

### Step G — Verify all deployed functionality

Use this checklist before submitting:

- [ ] Frontend URL opens over HTTPS.
- [ ] Login works with the configured admin credentials.
- [ ] Overview loads data from the API.
- [ ] Create an agent, edit it, pause it, and activate it.
- [ ] Create a prompt version and view prompt history.
- [ ] Enable/disable a registered tool.
- [ ] Upload a small `.txt` or `.md` file and confirm it becomes indexed.
- [ ] Search for a phrase from the uploaded file.
- [ ] Run an agent and confirm an execution trace is created.
- [ ] Enable approval on an agent, run it, and approve/reject the request.
- [ ] Usage page displays execution/token records.
- [ ] Billing page clearly identifies billing as simulated.
- [ ] API health endpoint returns `status: ok`.
- [ ] Processor health endpoint returns `status: ok`.

### Common deployment errors

| Symptom | What to check |
|---|---|
| Browser shows a network/CORS error | `NEXT_PUBLIC_API_URL` points to the API URL; `WEB_ORIGIN` exactly matches the Vercel origin; redeploy both after changes |
| API exits during startup | Check Render logs and verify `DATABASE_URL`, `JWT_SECRET`, and the processor environment variables |
| API health returns 500 | Check the Neon URL, password, database name, SSL requirement, and database availability |
| Login says invalid credentials | Confirm the admin email/password used for first seeding; changing env vars later does not change an existing password |
| Document upload returns 502 | Check `PROCESSOR_URL`, `PROCESSOR_API_KEY` on both services, and processor health |
| First request is slow | Free hosting tiers may sleep when idle; allow the service to wake and retry |
| Frontend still calls localhost | Set `NEXT_PUBLIC_API_URL` in Vercel and redeploy; it is a build-time public variable |

---

