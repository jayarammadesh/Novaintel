# NOVAINTEL Frontend

React + Vite web application for NOVAINTEL.

## Run locally

```powershell
cd C:\Users\jayar\novaintel\frontend
npm install
npm run dev
```

By default in development, the app calls the backend at `http://localhost:4000/api`.

## Production build & deployment

Set the public environment variable before building:

```text
VITE_API_BASE_URL=https://your-api-domain/api
```

Then build with:

```powershell
npm ci
npm run build
```

Deploy the generated `dist/` directory to any static host (Render Static Site, Vercel, Netlify, etc.). Never put database URLs, JWT secrets, or private API keys in frontend variables.
