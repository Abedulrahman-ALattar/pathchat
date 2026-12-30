# Product Analysis: Path Chat

## 1. Problem Statement
Small and mid-sized businesses—especially in Arabic-speaking markets—struggle to manage customer conversations across messaging channels without heavy enterprise self-hosted tooling or fragmented manual replies. Existing lightweight bot tools often fail when a customer needs direct escalation to the business owner or admin, lose prior conversation context during handoff, lack structured end-of-session feedback, and provide weak RTL/LTR bilingual usability.

## 2. Target Audience
- **Primary Users (Workspace `owner` and `admin`):** Founders, business owners, and workspace administrators who configure messaging channels, build and publish visual conversation flows, receive direct escalations with full conversation history, review session surveys, and manage workspace settings.
- **Secondary Users (End Customers):** Arabic- and English-speaking customers interacting with automated bots and requesting human follow-up across messaging platforms.
- **Future Secondary Users (Post-MVP Support Staff):** Dedicated support agents if the workspace later expands from direct owner/admin escalation to multi-agent queues.

## 3. Value Proposition
Path Chat provides a dark-mode, bilingual (EN/AR RTL/LTR) SaaS workspace combining a visual flow builder, AI intent routing, and seamless owner/admin handover with full transcript continuity—backed by React/Vite/Tailwind, Node.js/Express, and Supabase PostgreSQL—so businesses can automate routine replies without sacrificing human context or future channel expansion.

## 4. Business Requirements
- **Multi-Tenant Isolation:** Enforce strict workspace boundaries across users, channels, flows, conversations, messages, and surveys.
- **Role Governance:** Support `owner` and `admin` workspace roles in the MVP without requiring a separate `agent` role.
- **Full Transcript Continuity:** Preserve a single `conversation_id` thread and message history (`customer`, `bot`, `human`) across automated handling and human escalation so whoever responds sees the complete log.
- **Extensible Channel Architecture:** Design channel ingestion and outbound adapters so WhatsApp and Telegram ship in the MVP while Instagram and TikTok can be added later without redesigning core flows or conversation schemas.
- **Distinct Brand Identity:** Maintain the Dark Obsidian (`#0B0D12`) base, Technical Cyan (`#06B6D4`) primary accent, AI Purple (`#8B5CF6`) for AI intent nodes, and Amber (`#F59E0B`) for direct handover alerts.

## 5. Functional Requirements
- **Workspace & Auth Management:** Sign in via Supabase Auth, switch or create workspaces, and enforce `owner`/`admin` permissions.
- **Visual Flow Builder:** Create, edit, save, and publish node-and-edge JSON flows, including standard message/branch nodes and AI intent nodes.
- **Webhook Ingestion & Outbound Dispatch:** Receive incoming WhatsApp and Telegram events via Express endpoints, normalize payloads by channel, and dispatch replies.
- **State Machine & Direct Handover:** Transition conversations across `bot` -> `waiting_human` -> `human` -> `closed`, notifying the `owner`/`admin` and displaying the full message history in the unified inbox.
- **End-of-Session Surveys:** Trigger post-conversation ratings and comments linked to the workspace and `conversation_id`.
- **Bilingual UI (EN/AR):** Support `dir="ltr"` and `dir="rtl"` layout parity across builder, inbox, and settings views.

## 6. Non-Functional Requirements
- **Usability & Ergonomics:** High-contrast `#0B0D12` dark interface with clear semantic color separation for AI nodes (`#8B5CF6`) and handover alerts (`#F59E0B`).
- **Maintainability & Modularity:** Separate `client` (React, Vite, Tailwind) and `server` (Node.js, Express, Supabase client) with isolated channel adapter modules.
- **Security & Privacy:** Validate webhook signatures, enforce workspace-scoped authorization on API routes, and protect credentials/tokens per workspace.
- **Reliability & Auditability:** Persist every message with sender attribution and timestamps to guarantee complete handover logs.
- **Target Delivery:** MVP ready for the early March 2027 milestone.

## 7. Validation & Success Criteria
- **Flow Persistence & Execution:** A published flow with at least one AI intent node routes incoming test messages accurately and reloads identically from JSON.
- **Handover Context Integrity:** When a conversation escalates to `waiting_human` or `human`, 100% of prior `customer` and `bot` messages remain visible to the `owner`/`admin` in chronological order.
- **Multi-Tenant Access Check:** Cross-workspace requests for flows or conversations are rejected.
- **RTL/LTR Parity Check:** Switching between EN and AR preserves navigation, node inspector controls, and inbox readability without layout clipping.
- **Survey Capture:** Closing a session records a survey response tied to the corresponding workspace and conversation.

## 8. Open Questions & Clarifications Needed
- **Intent Classification Provider:** Which LLM/NLP provider and fallback behavior will power AI intent nodes in the MVP (and how will token/rate limits be configured per workspace)?
- **Handover Trigger Rules:** Should escalation rely only on explicit customer requests/keywords, or also automatic fallback after $N$ failed bot attempts?
- **Outbound Notification Channels:** Beyond in-app inbox alerts (`#F59E0B`), does the `owner`/`admin` need email or push notifications when a chat enters `waiting_human`?
- **Survey Timing & Channels:** Will end-of-session surveys be sent inside WhatsApp/Telegram on `closed`, shown in a web link, or both?
- **Future Social Connectors (Instagram/TikTok):** What auth/token refresh lifecycle and rate-limit handling are expected once those adapters are enabled post-MVP?