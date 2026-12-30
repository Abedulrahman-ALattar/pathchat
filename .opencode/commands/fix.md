---
description: Diagnose and fix a Path Chat bug with a targeted regression check
---

Diagnose and fix the issue ($ARGUMENTS) in **Path Chat**.

Protocol:
1. **Reproduce & isolate:** Identify the exact root cause (state transition, tenant/RLS filter, webhook payload, RTL/LTR layout, async race condition, or build/config error) before editing.
2. **Minimal scoped fix:** Touch only the files required to resolve the bug; do not reformat unrelated code.
3. **Edge cases:** Check duplicate submits, null/malformed API responses, missing env vars, and `bot` -> `waiting_human` -> `human` -> `closed` transitions.
4. **Verify:** Run the relevant `lint`, `typecheck`, `build`, or targeted tests and report exact pass/fail output.

End with: Root Cause, Fix Summary, Verification Results, and Follow-up Risks.