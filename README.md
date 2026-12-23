# NOVAINTEL

NOVAINTEL is structured into independent folders so the frontend, backend API, and alert worker can be developed and deployed separately.

## Project structure

```text
novaintel/
├── frontend/       # React + Vite static web app (deploy independently)
│   ├── public/     # Static icons served by the app
│   └── src/        # Pages, components, context, services, and data
├── backend/        # Express API + Prisma + background alert worker
│   ├── prisma/     # PostgreSQL schema, migrations, and seed script
│   ├── scripts/    # Local data backup and import helpers
│   └── src/        # API server, worker, live source connectors, and auth
├── docs/           # Deployment guide, source policy, and project posters
│   └── posters/    # Project poster PNGs (kept out of frontend builds)
├── package.json    # Root convenience scripts
└── render.yaml     # Multi-service Render blueprint
```

## Run locally

Install dependencies in both packages (or run `npm run install:all` from the root):

```powershell
cd frontend
npm install
cd ..\backend
npm install
```

Start the API and frontend in two terminals (or use the root scripts):

```powershell
# Terminal 1 — Backend API (http://localhost:4000)
npm run dev:backend

# Terminal 2 — Frontend web app (Vite dev server)
npm run dev:frontend

# Optional Terminal 3 — Background alert worker
npm run dev:worker
```

## Deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for deploying the frontend, API, and worker together via `render.yaml` or separately across different hosts/repositories.
See [docs/SOURCE_POLICY.md](docs/SOURCE_POLICY.md) for source attribution and reuse rules.
