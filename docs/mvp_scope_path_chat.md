# MVP Scope: Path Chat

**Goal:** Deliver a testable, multi-tenant initial version (MVP) of **Path Chat** in 3 weeks, using React, Vite, Tailwind CSS (Frontend), Node.js & Express (Backend), and Supabase (PostgreSQL & Auth).

## 1. Must Have (Core 3-Week MVP)
Essential features required to launch and test a working end-to-end flow:
- **Multi-Tenant Auth & Roles:** Supabase Auth with strict workspace isolation and `owner` / `admin` roles only (no separate `agent` role).
- **Channel Setup (WhatsApp & Telegram):** Connect workspace channels via Express webhook ingestion and outbound message dispatch.
- **Visual Flow Builder (Core Persistence):** Node-and-edge editor storing and loading flow graphs as structured JSON (message nodes, branch nodes, and basic `AI Intent` node integration).
- **State Machine & Direct Owner/Admin Handover:** Conversation transitions (`bot` -> `waiting_human` -> `human` -> `closed`) routing unresolved chats directly to the `owner` or `admin`.
- **Unified Inbox with Full Transcript Continuity:** Display complete chronological message history (`customer`, `bot`, `human`) under a single `conversation_id` when a chat is handed over.
- **End-of-Session Surveys:** Basic post-conversation rating and feedback saved per workspace and `conversation_id`.
- **Bilingual UI (EN/AR RTL/LTR):** Working `dir="ltr"` and `dir="rtl"` layouts across the Flow Builder and Inbox.
- **Dark Obsidian Design System:** Dark (default) and light themes from `tokens.css`, with a gold primary accent and `--status-waiting` for `waiting_human` handover alerts.

## 2. Should Have (Important, If Time Permits in Week 3)
Valuable enhancements that improve stability and usability without blocking the core test:
- **Automatic Fallback Handover:** Trigger `waiting_human` automatically after $N$ failed bot replies or unrecognized inputs.
- **AI Intent Provider Configuration:** Live LLM/NLP classification wired into `AI Intent Nodes` with per-workspace fallback rules.
- **Webhook Signature Verification & Rate Limiting:** Basic security hardening on Express webhook routes.
- **Handover Reason Tagging:** Record why a chat escalated (e.g., customer requested human, bot fallback) to display inside the Inbox.

## 3. Could Have (Nice-to-Have Polish)
Low-priority improvements to defer until after the initial 3-week test is stable:
- **Email / Push Alerts:** External notifications when a conversation enters `waiting_human`.
- **Basic Analytics Dashboard:** Simple workspace counts (total chats, handover rate, average survey rating).
- **Flow Templates:** Starter JSON templates for common customer support scenarios.
- **Search & Filters in Inbox:** Filter conversations by channel, state, or date.

## 4. Not Now (Out of Scope / Post-MVP)
Explicitly excluded to protect the 3-week timeline:
- **Dedicated Support Agent Roles & Call-Center Queues:** Multi-agent assignment and team shift routing.
- **Instagram & TikTok Integrations:** Future social connectors (keep `channel_type` extensible in the database schema, but do not build the adapters now).
- **Complex Billing & Subscriptions:** Advanced plan management, automated invoicing, or multi-gateway payment processing.
- **Multi-Region Infrastructure & Native Apps:** Microservices, Kubernetes orchestration, voice IVR, and iOS/Android native apps.