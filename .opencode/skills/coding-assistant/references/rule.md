# Path Chat Engineering Rules

- **Secrets & Auth:** Never import or expose `SUPABASE_SERVICE_ROLE_KEY`, webhook secrets, or private tokens inside `apps/web`. Validate signatures and auth on `apps/api`.
- **Multi-Tenant Safety:** Enforce tenant scoping on every API handler and Supabase RLS policy; never rely solely on UI hiding.
- **State Machine Discipline:** Centralize conversation status constants (`bot`, `waiting_human`, `human`, `closed`) in `packages/shared` and guard transitions explicitly.
- **Async & Form UX:** Show loading indicators, disable submit buttons while requests are in flight to prevent duplicates, and surface actionable error messages.
- **RTL / LTR & Styling:** Prefer logical CSS/Tailwind utilities where possible, test both `ar` and `en`, and avoid visual clutter or duplicate headers.
- **Scope & Git Hygiene:** Keep diffs tightly scoped to the task; never stage `.env` or build artifacts; prefer small, atomic commits on feature branches.