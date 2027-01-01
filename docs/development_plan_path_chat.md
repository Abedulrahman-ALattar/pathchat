# Development Plan: Path Chat (3-Week MVP)

**Goal:** Deliver a testable, multi-tenant MVP of **Path Chat** using React + Vite + Tailwind CSS (`client/`), Node.js + Express (`server/`), and Supabase (PostgreSQL & Auth).  
**Scope Alignment:** `owner` and `admin` roles only, WhatsApp & Telegram in MVP (extensible for Instagram & TikTok), full conversation transcript continuity across handover, EN/AR (`RTL`/`LTR`) parity, and the design tokens in `tokens.css` (dark and light themes).

---

## 1. Database (`Supabase / PostgreSQL`)

### `DB-01` — Initialize Core Multi-Tenant Tables
- **Task Title:** Create `workspaces` and `workspace_members` tables
- **Description:** Set up the tenant root table (`workspaces`) and membership mapping (`workspace_members`) referencing `auth.users` with MVP roles restricted to `owner` and `admin`.
- **Priority:** P0 (Critical)
- **Dependencies:** None
- **Acceptance Criteria:**
  - `workspaces` contains `id`, `name`, `slug` (`UNIQUE`), `default_locale`, `created_at`, `updated_at`.
  - `workspace_members` enforces `UNIQUE (workspace_id, user_id)` and `CHECK (role IN ('owner', 'admin'))`.

### `DB-02` — Create Extensible `channels` Table
- **Task Title:** Set up `channels` schema for MVP & future social platforms
- **Description:** Create the `channels` table linked to `workspaces` with `channel_type` supporting `whatsapp` and `telegram` now and ready for `instagram` and `tiktok` later.
- **Priority:** P0 (Critical)
- **Dependencies:** `DB-01`
- **Acceptance Criteria:**
  - Enforces `UNIQUE (channel_type, external_account_id)` and `workspace_id` foreign key.
  - Supports encrypted credentials JSONB and status (`active` | `disconnected` | `error`).

### `DB-03` — Create `flows` Table
- **Task Title:** Set up visual flow storage (`graph_json`)
- **Description:** Create the `flows` table to persist node-and-edge JSON graphs, `AI Intent Node` configurations, and publish status per workspace.
- **Priority:** P0 (Critical)
- **Dependencies:** `DB-01`
- **Acceptance Criteria:**
  - `graph_json` uses `JSONB NOT NULL`.
  - `is_published` defaults to `false`, and `created_by` references `auth.users.id`.

### `DB-04` — Create Unified `conversations` and `messages` Tables
- **Task Title:** Build single-thread conversation & full transcript schema
- **Description:** Create `conversations` (with state machine column `bot` -> `waiting_human` -> `human` -> `closed`) and `messages` (`customer`, `bot`, `human`) sharing a single `conversation_id` to preserve 100% of handover history.
- **Priority:** P0 (Critical)
- **Dependencies:** `DB-01`, `DB-02`, `DB-03`
- **Acceptance Criteria:**
  - Both tables include `workspace_id` for strict tenant isolation.
  - `messages` tracks `sender_type`, optional `sender_user_id` (for human replies), `content`, `metadata`, `external_message_id`, and `created_at`.

### `DB-05` — Create `surveys` Table
- **Task Title:** Set up end-of-session survey schema
- **Description:** Create the `surveys` table storing post-conversation ratings (`1–5`) and optional feedback linked 1:1 to a closed conversation.
- **Priority:** P1 (High)
- **Dependencies:** `DB-04`
- **Acceptance Criteria:**
  - Enforces `UNIQUE (conversation_id)` and `CHECK (rating BETWEEN 1 AND 5)`.
  - Includes `workspace_id` and `submitted_at`.

### `DB-06` — Configure Row-Level Security (RLS) & Indexes
- **Task Title:** Apply tenant-isolation RLS policies and query indexes
- **Description:** Enable RLS on all tenant-scoped tables and add indexes on `workspace_id`, `conversation_id`, and `last_message_at` for fast inbox sorting.
- **Priority:** P0 (Critical)
- **Dependencies:** `DB-01`, `DB-02`, `DB-03`, `DB-04`, `DB-05`
- **Acceptance Criteria:**
  - Cross-workspace reads/writes are blocked at the database layer.
  - Inbox queries sort by `last_message_at DESC` using an index.

---

## 2. Backend (`Node.js / Express`)

### `BE-01` — Server Bootstrap & Core Middleware
- **Task Title:** Scaffold Express app, Supabase client, and error handling
- **Description:** Set up `server/src/app.js`, `server.js`, `config/env.js`, `config/supabase.js`, `GET /health`, and centralized `errorHandler` middleware following the standard JSON error format.
- **Priority:** P0 (Critical)
- **Dependencies:** `DB-01`
- **Acceptance Criteria:**
  - `GET /health` returns `200 OK` with `{ status: "ok", service: "path-chat-api" }`.
  - Unhandled errors return consistent `{ error: { code, message } }` JSON responses.

### `BE-02` — Authentication & Workspace Isolation Middleware
- **Task Title:** Implement `requireAuth` and `requireWorkspace` middleware
- **Description:** Verify Supabase JWT tokens and validate that the authenticated user is an `owner` or `admin` of the workspace specified in `x-workspace-id` or route params.
- **Priority:** P0 (Critical)
- **Dependencies:** `BE-01`, `DB-01`
- **Acceptance Criteria:**
  - Missing/invalid tokens return `401 Unauthorized`.
  - Users without membership in the target workspace receive `403 Forbidden`.

### `BE-03` — Workspaces & Channels CRUD API
- **Task Title:** Build `/workspaces` and `/channels` endpoints
- **Description:** Implement workspace creation/listing, member (`admin`) invitation (`owner` only), and channel CRUD endpoints without exposing raw credentials in responses.
- **Priority:** P0 (Critical)
- **Dependencies:** `BE-02`, `DB-02`
- **Acceptance Criteria:**
  - `POST /workspaces` creates the workspace and assigns the creator as `owner`.
  - `GET /channels` returns connected channels with masked/omitted secrets.

### `BE-04` — Visual Flows CRUD & Publish API
- **Task Title:** Build `/flows` endpoints and publish toggle
- **Description:** Implement `GET /flows`, `GET /flows/:id`, `POST /flows`, `PUT /flows/:id`, `PATCH /flows/:id/publish`, and `DELETE /flows/:id` scoped to `workspace_id`.
- **Priority:** P0 (Critical)
- **Dependencies:** `BE-02`, `DB-03`
- **Acceptance Criteria:**
  - `graph_json` saves and reloads identically.
  - Only members of the owning workspace can edit or publish flows.

### `BE-05` — Channel Adapter Layer & Webhooks Pipeline
- **Task Title:** Implement `whatsapp` & `telegram` adapters and `/webhooks` routes
- **Description:** Build `server/src/adapters/` registry with `whatsapp.js` and `telegram.js` (normalizing inbound payloads and dispatching outbound replies), wired to `GET/POST /webhooks/:channelType/:channelId`.
- **Priority:** P0 (Critical)
- **Dependencies:** `BE-03`, `DB-04`
- **Acceptance Criteria:**
  - `GET /webhooks/:channelType/:channelId` handles verification handshakes.
  - `POST /webhooks/:channelType/:channelId` persists incoming customer messages under the correct `workspace_id` and `conversation_id`.
  - Architecture supports adding `instagram.js` / `tiktok.js` without modifying services.

### `BE-06` — Flow Engine & AI Intent Node Routing
- **Task Title:** Build `flowEngine.service.js`
- **Description:** Traverse the active flow's `graph_json` when `conversation.state === 'bot'`, evaluate standard message/branch nodes and `AI Intent Nodes`, persist bot replies, and trigger escalation nodes when matched.
- **Priority:** P1 (High)
- **Dependencies:** `BE-04`, `BE-05`
- **Acceptance Criteria:**
  - Incoming customer message advances `current_node_id` and sends the corresponding bot reply.
  - Handover trigger node transitions the chat to `waiting_human` with a `handover_reason`.

### `BE-07` — Direct Handover State Machine & Inbox API
- **Task Title:** Build `handover.service.js` and `/conversations` endpoints
- **Description:** Implement `GET /conversations`, `GET /conversations/:id` (returning full chronological transcript), `POST /conversations/:id/messages` (`sender_type: 'human'`), and `PATCH /conversations/:id/state`.
- **Priority:** P0 (Critical)
- **Dependencies:** `BE-05`, `DB-04`
- **Acceptance Criteria:**
  - Invalid state transitions return `409 Conflict`.
  - Human replies dispatch through the channel adapter and append to the same `conversation_id`.
  - Bot stops replying once state is `waiting_human` or `human`.

### `BE-08` — Surveys API
- **Task Title:** Build `GET /surveys` and `POST /surveys` endpoints
- **Description:** Expose workspace-scoped survey listing for owners/admins and public survey submission tied to a closed `conversation_id`.
- **Priority:** P1 (High)
- **Dependencies:** `BE-02`, `DB-05`
- **Acceptance Criteria:**
  - Duplicate survey submission for the same `conversation_id` is rejected (`409`).
  - Ratings outside `1–5` return `400 Bad Request`.

---

## 3. Frontend (`React / Vite / Tailwind CSS`)

### `FE-01` — Design System, Tokens & Bilingual Shell
- **Task Title:** Set up `tokens.css`, Tailwind config, and `RTL`/`LTR` App Shell
- **Description:** Implement the dark and light color tokens in `tokens.css`, the `IBM Plex Sans Arabic` font, `LocaleContext` (`dir="ltr"` / `dir="rtl"`), sidebar, and topbar.
- **Priority:** P0 (Critical)
- **Dependencies:** None
- **Acceptance Criteria:**
  - All components consume tokens from `tokens.css` (no hardcoded hex values).
  - Toggling EN/AR flips `dir` cleanly using Tailwind logical properties (`ms-*`, `me-*`, `text-start`).

### `FE-02` — Authentication & Workspace Switcher
- **Task Title:** Build `LoginPage.jsx`, `AuthContext`, and `WorkspaceContext`
- **Description:** Integrate Supabase Auth login/logout and workspace selection/creation, attaching `Authorization: Bearer <token>` and `x-workspace-id` to API requests.
- **Priority:** P0 (Critical)
- **Dependencies:** `FE-01`, `BE-02`, `BE-03`
- **Acceptance Criteria:**
  - Unauthenticated users are redirected to `LoginPage`.
  - Switching workspaces refreshes Flows, Inbox, and Channels data cleanly.

### `FE-03` — Channels Management Page
- **Task Title:** Build `ChannelsPage.jsx`
- **Description:** Display a clean card grid of connected WhatsApp and Telegram channels with status indicator dots (`--status-online` active / `--status-error` error) and a modal form to connect new channels.
- **Priority:** P1 (High)
- **Dependencies:** `FE-02`, `BE-03`
- **Acceptance Criteria:**
  - `owner`/`admin` can connect, view, and update channels.
  - Empty state guides users to connect their first WhatsApp or Telegram channel.

### `FE-04` — Visual Flow Builder Canvas & Inspector
- **Task Title:** Build `FlowBuilderPage.jsx` with AI Intent & Handover nodes
- **Description:** Create the canvas (`--bg-canvas`) with node cards (`--bg-surface`), gold edges and selection (`--accent-gold`), `AI Intent Nodes`, handover nodes (`--status-waiting`), slide-over node inspector, and Save/Publish controls.
- **Priority:** P0 (Critical)
- **Dependencies:** `FE-02`, `BE-04`
- **Acceptance Criteria:**
  - Users can add, connect, edit, save, reload, and publish flows as JSON.
  - Subtle inline status shows `Saving...` -> `Saved`.

### `FE-05` — Unified Inbox & Direct Handover UX
- **Task Title:** Build `InboxPage.jsx` with full transcript continuity
- **Description:** Implement split-pane Inbox with conversation filtering (`state`, `channel`), `--status-waiting` badge/banner exclusively for `waiting_human`, chronological message thread (`customer`, `bot`, `human`), composer, and one-click `Claim Chat` / `Close & Send Survey` actions.
- **Priority:** P0 (Critical)
- **Dependencies:** `FE-02`, `BE-07`
- **Acceptance Criteria:**
  - Opening a `waiting_human` chat displays 100% of prior `customer` and `bot` messages.
  - Replying sends the message via Express and updates the thread immediately.

### `FE-06` — Surveys View & Settings Page
- **Task Title:** Build basic survey list & workspace `SettingsPage.jsx`
- **Description:** Display submitted session ratings/feedback and allow `owner` users to invite/manage `admin` members.
- **Priority:** P2 (Medium)
- **Dependencies:** `FE-02`, `BE-03`, `BE-08`
- **Acceptance Criteria:**
  - Survey ratings and comments load accurately for the active workspace.
  - Only `owner` sees controls to invite or remove `admin` members.

---

## 4. Testing & Validation (`QA`)

### `QA-01` — Multi-Tenant Isolation & Auth Security Tests
- **Task Title:** Verify cross-workspace isolation and role enforcement
- **Description:** Test API endpoints using two separate workspaces and users to ensure no data leaks across tenants and `admin` cannot perform `owner`-only actions.
- **Priority:** P0 (Critical)
- **Dependencies:** `DB-06`, `BE-02`, `BE-03`, `BE-04`, `BE-07`
- **Acceptance Criteria:**
  - Accessing Workspace B resources with Workspace A credentials returns `403` or `404`.
  - Unauthenticated calls to protected routes return `401`.

### `QA-02` — Flow Persistence & Routing End-to-End Test
- **Task Title:** Test JSON flow save, reload, publish, and webhook execution
- **Description:** Build a test flow containing a message node, an `AI Intent Node`, and a handover node; send simulated WhatsApp/Telegram webhooks via Postman/ngrok.
- **Priority:** P0 (Critical)
- **Dependencies:** `BE-05`, `BE-06`, `FE-04`
- **Acceptance Criteria:**
  - Reloading the Flow Builder renders the exact saved graph.
  - Webhook messages traverse the flow and record bot replies accurately.

### `QA-03` — Handover & Transcript Continuity Test
- **Task Title:** Verify `bot` -> `waiting_human` -> `human` -> `closed` lifecycle
- **Description:** Escalate an active chat to `waiting_human`, verify the `--status-waiting` alert in the Inbox, confirm all prior messages are visible, claim the chat, reply as `owner`, and close the session.
- **Priority:** P0 (Critical)
- **Dependencies:** `BE-07`, `FE-05`
- **Acceptance Criteria:**
  - 100% of prior `customer` and `bot` messages remain visible in chronological order.
  - Invalid state transitions are blocked (`409 Conflict`).
  - Closing the chat allows recording a survey linked to `conversation_id`.

### `QA-04` — Bilingual `RTL`/`LTR` & Visual Contrast Audit
- **Task Title:** Audit English and Arabic layouts across key screens
- **Description:** Switch between EN (`LTR`) and AR (`RTL`) on the Flow Builder, Unified Inbox, and Channels pages to verify alignment, contrast (`--text-primary` on `--bg-canvas`), and icon mirroring.
- **Priority:** P1 (High)
- **Dependencies:** `FE-01`, `FE-03`, `FE-04`, `FE-05`
- **Acceptance Criteria:**
  - No clipped text, overlapping badges, or broken horizontal scrollbars in either direction.
  - `--status-waiting` appears only for `waiting_human` alerts and the handover node.