# Path Chat

Minimal starter workspace for the **Path Chat** multi-tenant SaaS.

## Structure

```
path-chat/
├─ apps/
│  ├─ web/          # Vite + React + Tailwind CSS landing page (AR/EN, RTL/LTR)
│  └─ api/          # Node.js + Express API with /health
├─ packages/
│  └─ shared/       # Shared conversation states
├─ supabase/
│  └─ migrations/   # SQL schema and security rules, run in name order
├─ .env.example
├─ .gitignore
└─ package.json
```

## Getting started

```bash
npm install
```

Copy `.env.example` to `.env` if you want to customize ports or origins.

Run the web app and API in separate terminals:

```bash
npm run dev:web
```

```bash
npm run dev:api
```

- Web: http://localhost:5173
- API health check: http://localhost:3000/health

## Supabase

The API needs Node 22 or newer. Set `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in `.env`, then check the connection:

```bash
npm run check:db
```

## Shared conversation states

`@path-chat/shared` exports `CONVERSATION_STATES`:

`bot`, `waiting_human`, `human`, `closed`
