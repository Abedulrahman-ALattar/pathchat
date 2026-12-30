---
description: Plan and implement a Path Chat feature with minimal, verifiable edits
---

Implement the requested Path Chat feature ($ARGUMENTS) for **Path Chat**.

Before writing code:
1. Inspect `packages/shared`, `docs/`, `supabase/`, and the affected app (`apps/web` or `apps/api`).
2. List the files to create/edit and confirm no unrequested refactors or extra dependencies.

Implementation requirements:
- **Multi-tenant isolation:** Scope queries, mutations, and routes by `tenant_id` / workspace membership; never trust client-supplied tenant ownership without server/RLS verification.
- **Conversation state machine:** Respect `bot`, `waiting_human`, `human`, `closed` and validate allowed transitions.
- **UI & UX (`apps/web`):** Support RTL/LTR (`ar`/`en`) with logical CSS properties, dark/light-friendly surfaces, loading spinners, disabled submit buttons during requests, empty/error states, and clear user feedback.
- **API & Data (`apps/api`, `supabase`):** Validate inputs, keep `service_role` keys strictly server-side, handle webhook idempotency/signatures if touched, and keep SQL migrations backward-safe.

Finish by listing changed files, exact verification commands run (`lint`, `typecheck`, `build`, tests), and any remaining edge cases.