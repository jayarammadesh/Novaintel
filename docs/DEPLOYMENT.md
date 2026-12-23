# Deploy NOVAINTEL

NOVAINTEL is ready for a three-service deployment: a public web app, a private API, and one alert worker. The API and worker both use the existing Supabase PostgreSQL database.

## Deployment design

```text
Browser → NOVAINTEL web app → NOVAINTEL API → Supabase PostgreSQL
                                      ↑
                              Alert worker checks sources
```

The worker is separate so alerts are evaluated once, even when the API grows to multiple copies.

## Recommended host: Render

The included `render.yaml` creates the service layout automatically after this project is in a GitHub repository. It uses `frontend/` for the static web app and `backend/` for the Express API and alert worker, and does not contain passwords or keys.

1. Create a **private** GitHub repository and upload `C:\Users\jayar\novaintel`.
2. In Render, choose **New → Blueprint** and select that GitHub repository.
3. Render discovers `render.yaml` and shows three services:
   - `novaintel-api` — Express API (`rootDir: backend`)
   - `novaintel-alert-worker` — background source and alert checker (`rootDir: backend`)
   - `novaintel-web` — React website (`rootDir: frontend`)
4. Before creating services, add the private environment values below to the matching service. Never add them to GitHub.
5. Deploy the API first. Copy its public URL, then set the web app’s `VITE_API_BASE_URL` to `https://your-api-domain/api`.
6. Deploy the web app. Copy its public URL into API `CLIENT_ORIGIN` and `APP_URL`, then redeploy the API.

## Deploying frontend on Vercel + backend separately

Because `frontend/` and `backend/` are completely self-contained (each has its own `package.json`, `package-lock.json`, `.env.example`, and `.gitignore`), you can deploy them independently:

### Frontend (`frontend/`) on Vercel

1. Go to Vercel and choose **Add New → Project**.
2. Sign in with GitHub and import `jayarammadesh/Novaintel`.
3. Set **Root Directory** to `frontend` (`frontend/vercel.json` automatically configures Vite, `dist/`, and SPA route rewrites).
4. Add environment variable:
   - `VITE_API_BASE_URL` = `https://your-api-domain/api`
5. Click **Deploy**.
6. After Vercel gives you the live frontend URL (e.g. `https://novaintel.vercel.app`), set `CLIENT_ORIGIN` and `APP_URL` on your backend API to that exact URL (no trailing slash) and redeploy the backend.

### Backend API & Alert Worker (`backend/`) on Render / Railway

- **Backend API (`backend/`):** Node web service — root directory `backend`, build command `npm ci && npx prisma generate && npx prisma migrate deploy`, start command `npm start`, health check `/api/health`.
- **Alert Worker (`backend/`):** Node background worker — root directory `backend`, build command `npm ci && npx prisma generate`, start command `npm run start:worker`.

> **Note:** Keep `backend/` on a persistent Node host (like Render or Railway) rather than Vercel serverless functions, because the Express API runs `app.listen()` and the alert worker runs a continuous polling loop.

## Private API environment values

Set these in the Render dashboard for **novaintel-api**:

```text
DATABASE_URL=<Supabase pooler connection string>
DIRECT_URL=<Supabase direct connection string>
CLIENT_ORIGIN=https://your-web-domain
APP_URL=https://your-web-domain
JWT_SECRET=<at least 32 random characters; Render can generate this>
```

Optional values: `SENTRY_DSN`, `RESEND_API_KEY`, `EMAIL_FROM`, `USPTO_API_KEY`, and `REGULATIONS_GOV_API_KEY`.

For **novaintel-alert-worker**, add `DATABASE_URL`, `DIRECT_URL`, plus any email, Slack, Teams, and live-data provider keys it needs. Add the same source keys to both API and worker if the API live-search feature should use them.

For **novaintel-web**, add:

```text
VITE_API_BASE_URL=https://your-api-domain/api
```

`VITE_API_BASE_URL` is public by design. Do not put database URLs, JWT secrets, email keys, or webhooks in the frontend service.

## Source-control safety check

Before pushing to GitHub, confirm that these local-only files do **not** appear in `git status`:

```text
backend/.env
backend/.env.txt
backend/data/database.json
backend/backups/
```

The included `.gitignore` excludes these files, along with all `.env.*` variants and private-key files. Commit only `.env.example` templates; they contain placeholders, never real credentials.

## Supabase connection check

In Supabase, open **Connect → ORMs → Prisma** and copy the current URLs for this exact project. Set `DATABASE_URL` to the pooler URL and `DIRECT_URL` to the direct URL in Render's API and worker environment-variable screens. Do not paste either URL into GitHub or frontend variables.

## Final live test

After deployment, register a test account, sign in, create a watchlist item and an alert rule, run an alert check, and verify that the record is visible only to that account. Check the API URL plus `/api/health` for the service health response.

## Before sharing the public URL

- Configure a real custom `EMAIL_FROM` address before enabling password-reset email.
- Set up Sentry if you want automatic error notifications.
- Review Supabase backups and database access controls.
- Keep the GitHub repository private while credentials and configuration are being finalized.
