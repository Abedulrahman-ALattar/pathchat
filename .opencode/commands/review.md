---
description: Review Path Chat changes for bugs, security, RLS, and RTL/LTR regressions
---

Review the git diff or specified scope ($ARGUMENTS) for **Path Chat** like a strict staff engineer.

Check every item and report concrete `file:line` findings ordered by severity:
1. **Security & Multi-tenancy:** Cross-tenant data leaks, missing RLS policies, exposed `SUPABASE_SERVICE_ROLE_KEY` in `apps/web`, unverified Telegram/WhatsApp webhook signatures, or unsafe error leaks.
2. **State Machine & Reliability:** Invalid transitions among `bot`, `waiting_human`, `human`, `closed`, missing idempotency on webhooks/retries, race conditions, or unhandled promise rejections.
3. **Contracts & Migrations:** Mismatches between `packages/shared`, `apps/api`, and `supabase/migrations/`, destructive schema edits, or missing indexes.
4. **Frontend & i18n:** RTL/LTR (`ar`/`en`) layout breaks, missing loading/error/empty states, duplicate-submit bugs, or accessibility/keyboard issues.
5. **Diff Hygiene:** Scope creep, unused imports, secrets/`.env` leaks, or unverified claims.
