# System Architecture: Path Chat

## 1. High-Level Architecture
Path Chat uses a decoupled **Client–Server SaaS** architecture designed for a 3-week MVP with strict multi-tenant workspace isolation:

- **Frontend (`client/`):** React + Vite + Tailwind CSS single-page application handling authentication, bilingual EN/AR (`RTL`/`LTR`) layout parity, the visual Flow Builder, and the Unified Inbox.
- **Backend (`server/`):** Node.js + Express REST API managing webhook ingestion, flow execution, conversation state transitions (`bot` -> `waiting_human` -> `human` -> `closed`), outbound channel dispatch, and authorization checks.
- **Database & Auth (`Supabase`):** PostgreSQL for structured multi-tenant data and JSON flow graphs, plus Supabase Auth for user identity and session tokens.
- **Extensible Channel Adapters:** Platform-specific ingestion/dispatch logic is isolated behind adapter modules (`whatsapp`, `telegram` in MVP; `instagram`, `tiktok` ready to plug in post-MVP without modifying core flow or conversation logic).

```text
[WhatsApp / Telegram Webhooks]
              │
              ▼
   [Express API - server/]
   ├── Channel Adapters (normalize payloads & send replies)
   ├── Flow Engine & AI Intent Router
   ├── State Machine (bot -> waiting_human -> human -> closed)
   └── Auth & Workspace Isolation Middleware
              │
              ▼
    [Supabase (PostgreSQL & Auth)]
    workspaces | workspace_members | channels | flows | conversations | messages | surveys
              ▲
              │ (REST API + Auth JWT)
   [React Dashboard - client/]
   ├── Flow Builder (JSON graph editor, #06B6D4 / #8B5CF6)
   └── Unified Inbox (full history + #F59E0B handover alerts)
```

---

## 2. File Structure

```text
path-chat/
├── docs/
│   ├── Product-overview.md
│   ├── product-analysis.md
│   ├── MVP-Scope.md
│   ├── System-architecture.md
│   ├── database.md              # Next doc
│   └── api.md                   # Next doc
│
├── client/                      # Frontend (React + Vite + Tailwind CSS)
│   ├── public/
│   ├── src/
│   │   ├── api/                 # API client & endpoint wrappers
│   │   │   ├── http.js
│   │   │   ├── flowsApi.js
│   │   │   ├── inboxApi.js
│   │   │   └── channelsApi.js
│   │   ├── components/
│   │   │   ├── common/          # Shared UI (Buttons, Badges, Modals, LanguageToggle)
│   │   │   ├── layout/          # Sidebar, Topbar, WorkspaceSwitcher
│   │   │   ├── flow-builder/    # Canvas, NodeCard, AI_IntentNode, Edge, Inspector
│   │   │   └── inbox/           # ConversationList, MessageThread, HandoverBanner
│   │   ├── context/             # AuthContext, WorkspaceContext, LocaleContext (RTL/LTR)
│   │   ├── hooks/               # Custom hooks (useFlows, useConversations, useDir)
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── FlowBuilderPage.jsx
│   │   │   ├── InboxPage.jsx
│   │   │   ├── ChannelsPage.jsx
│   │   │   └── SettingsPage.jsx
│   │   ├── styles/
│   │   │   └── tokens.css       # #0B0D12, #06B6D4, #8B5CF6, #F59E0B
│   │   ├── utils/               # Formatters, constants, validators
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
└── server/                      # Backend (Node.js + Express)
    ├── src/
    │   ├── adapters/            # Channel-agnostic webhook & outbound layer
    │   │   ├── index.js         # Adapter registry by channel_type
    │   │   ├── whatsapp.js      # MVP
    │   │   └── telegram.js      # MVP
    │   ├── config/
    │   │   ├── env.js           # Validated environment variables
    │   │   └── supabase.js      # Supabase client initialization
    │   ├── controllers/         # Thin HTTP handlers (parse req, call service, send res)
    │   │   ├── webhooksController.js
    │   │   ├── flowsController.js
    │   │   ├── conversationsController.js
    │   │   ├── channelsController.js
    │   │   └── surveysController.js
    │   ├── middleware/
    │   │   ├── requireAuth.js       # Verify Supabase JWT
    │   │   ├── requireWorkspace.js  # Enforce owner/admin membership & tenant scope
    │   │   └── errorHandler.js      # Centralized error response formatting
    │   ├── routes/
    │   │   ├── webhooks.routes.js
    │   │   ├── flows.routes.js
    │   │   ├── conversations.routes.js
    │   │   ├── channels.routes.js
    │   │   └── surveys.routes.js
    │   ├── services/            # Core business logic
    │   │   ├── flowEngine.service.js    # Traverse JSON graph & evaluate AI intent nodes
    │   │   ├── handover.service.js      # bot -> waiting_human -> human -> closed
    │   │   ├── message.service.js       # Persist full transcript (customer/bot/human)
    │   │   └── survey.service.js
    │   ├── utils/               # Logger, asyncHandler, API error classes
    │   ├── app.js               # Express app setup (CORS, JSON, routes, error handler)
    │   └── server.js            # HTTP server bootstrap
    ├── .env.example
    └── package.json
```

---

## 3. Clean Code Standards & Architectural Rules

1. **Layered Backend Separation:**
   - **Routes** only map URLs to middleware and controllers.
   - **Controllers** handle request validation and HTTP status codes—no raw SQL or business logic inside controllers.
   - **Services** own all business rules (flow traversal, handover state transitions, transcript persistence).
   - **Adapters** isolate WhatsApp/Telegram payload formats so future channels (`instagram`, `tiktok`) plug in cleanly without touching `services/`.
2. **Strict Multi-Tenant Isolation:**
   - Every protected API query **must** filter by `workspace_id` verified from the authenticated user's membership (`owner` or `admin` only).
3. **Single-Thread Transcript Integrity:**
   - Never split bot and human messages into separate tables or sessions. Every message is appended to `messages` with the same `conversation_id` and `sender_type` (`customer` | `bot` | `human`).
4. **Centralized State Transitions:**
   - Conversation status updates must go through `handover.service.js` to enforce valid transitions (`bot` -> `waiting_human` -> `human` -> `closed`).
5. **Frontend Consistency & RTL/LTR Parity:**
   - Use Tailwind logical properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `text-end`) instead of hardcoded `left`/`right` so switching between English (`ltr`) and Arabic (`rtl`) requires no duplicate layouts.
   - Consume colors strictly from `tokens.css` (`#0B0D12` canvas, `#06B6D4` primary accent, `#8B5CF6` AI intent nodes, `#F59E0B` reserved exclusively for `waiting_human` handover alerts).
6. **Naming & Error Handling:**
   - Clear, consistent naming: `PascalCase` for React components, `camelCase` for functions/variables, and `kebab-case` / `.routes.js` / `.service.js` for backend modules.
   - Never swallow errors silently; use `asyncHandler` and a single `errorHandler` middleware on the backend with consistent JSON error shapes.

---

## 4. Tools & Technology Stack

| Category | Tool / Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | React + Vite | Fast SPA development and build |
| **Styling & Theme** | Tailwind CSS + `tokens.css` | Dark Obsidian UI (`#0B0D12`) with RTL/LTR logical utilities |
| **Backend Runtime** | Node.js + Express | REST API, webhook pipelines, and flow execution |
| **Database & Auth** | Supabase (PostgreSQL, Auth) | Multi-tenant storage, JSON flows, message logs, JWT auth |
| **Messaging Channels (MVP)** | WhatsApp Cloud API, Telegram Bot API | Incoming webhooks and outbound replies |
| **Future Channels (Post-MVP)** | Instagram Graph API, TikTok API | Extensible via `server/src/adapters/` |
| **Version Control** | Git & GitHub | Branching, commits, and project tracking |
| **API Testing** | Postman / Thunder Client | Testing webhooks, auth headers, and handover transitions |
| **Tunneling (Local Webhooks)** | ngrok / Cloudflare Tunnel | Exposing local Express server to WhatsApp/Telegram webhooks |
| **Code Quality** | ESLint + Prettier | Consistent formatting and linting across `client` and `server` |