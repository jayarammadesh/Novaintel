# NOVAINTEL API

## Run locally

```powershell
cd C:\Users\jayar\novaintel\backend
npm install
npm run dev
```

The server starts at `http://localhost:4000`.

## Initial endpoints

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/signals`
- `GET /api/signals/:id`
- `GET, POST, PATCH, DELETE /api/watchlist`
- `GET, POST, PATCH, DELETE /api/briefs`
- `GET, POST, PATCH, DELETE /api/alertRules`
- `GET, POST, PATCH, DELETE /api/alerts`

When `DATABASE_URL` is configured, the API uses Supabase PostgreSQL directly. The `data/database.json` file is only a local-development fallback.

## Local account security

The local server hashes passwords with bcrypt and issues signed eight-hour access tokens. Protected workspace collections are scoped to the signed-in account. Create a local `.env` file with a long `JWT_SECRET` before using this outside of development.

## PostgreSQL migration

The Prisma PostgreSQL schema is in `prisma/schema.prisma`. Add `DATABASE_URL` and `DIRECT_URL` to a local `.env` file, then run:

```powershell
npm install
npm run db:generate
npm run db:migrate
npm run db:seed
```

Use Supabase or a local PostgreSQL instance. Do not commit `.env` or share either connection string.
