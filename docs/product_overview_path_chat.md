# Product Overview: Path Chat

## Project Name

Path Chat

## Description

Path Chat is a commercial SaaS no-code visual chatbot builder and customer support platform designed for WhatsApp and Telegram automation. It gives businesses a dedicated workspace with a React-based dashboard, a node-based flow editor, AI intent routing, direct owner/admin human handoff, and end-of-session surveys, backed by a Node.js/Express API and Supabase PostgreSQL.

## Problem Statement

Small and mid-sized businesses—especially in Arabic-speaking markets—struggle with fragmented customer messaging across WhatsApp and Telegram. Enterprise open-source platforms are often too heavy to self-host and maintain, while basic bots lack smooth escalation to the business owner or admin, structured post-chat feedback, and reliable RTL/LTR bilingual UX.

## Product Objectives

* Deliver a multi-tenant SaaS MVP by early March 2027 with strict workspace isolation.

* Combine a responsive React front-end with a real Express backend to build hands-on full-stack engineering skills.

* Keep customers in automated flows when possible while escalating unresolved conversations directly to the workspace owner or admin.

* Capture measurable session quality through end-of-session surveys.

## Target Users

* **Business Owners & Workspace Admins (`owner`, `admin`):** Configure WhatsApp/Telegram channels, publish flows, handle direct human handoff conversations when customers need extra help, monitor analytics, and manage workspace access.

* **End Customers:** Interact with automated bots and escalate directly to the owner or admin on WhatsApp or Telegram in English or Arabic.

## Core Features

* **No-Code Visual Flow Builder:** Drag-and-drop node-and-edge editor storing flow graphs as structured JSON.

* **AI Intent Nodes:** Intent classification and automated branch routing inside conversation flows.

* **Direct Owner/Admin Handover:** Escalation state transitions (`bot` -> `waiting_human` -> `human` -> `closed`) routing unresolved chats directly to the `owner` or `admin` inside the unified inbox.

* **End-of-Session Surveys:** Post-conversation ratings and feedback collection tied to workspaces and threads.

* **WhatsApp & Telegram Integrations:** Webhook ingestion and outbound messaging pipelines per workspace channel.

* **Bilingual EN/AR RTL/LTR Support:** Full layout parity and localized copy across builder and inbox views.

* **Dark Obsidian UI:** High-contrast `#0B0D12` dark interface paired with Technical Cyan (`#06B6D4`) primary accents, AI Purple (`#8B5CF6`) for AI intent nodes, and Amber (`#F59E0B`) for direct handover alerts.

## Technology Stack

* **Frontend:** React, Vite, Tailwind CSS

* **Backend:** Node.js, Express

* **Database & Auth:** Supabase (PostgreSQL, Auth)

## Product Scope

* **In Scope (MVP):** Multi-tenant workspaces, workspace roles (`owner`, `admin` only), WhatsApp and Telegram channel setup, visual Flow Builder persistence, AI intent nodes, direct owner/admin handover flow, inbox messaging, end-of-session surveys, and EN/AR RTL/LTR UI.

* **Out of Scope (Post-MVP):** Dedicated support agent roles and multi-agent call-center queues, heavy multi-region microservices, Kubernetes/Docker Swarm orchestration, native iOS/Android apps, voice IVR, and non-WhatsApp/Telegram social channels.