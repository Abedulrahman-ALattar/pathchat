# Path Chat Execution Workflow

1. **Context Check:** Inspect `git status`, active branch, `packages/shared`, and relevant `docs/*.md` contracts before editing.
2. **Plan:** Break the task into the smallest vertical slice (schema/types -> API/state logic -> UI/i18n).
3. **Implement:** Write clean, typed/validated code with explicit error handling and clear naming.
4. **Self-Review:** Audit against `references/rule.md` (tenancy, secrets, state transitions, RTL/LTR, edge cases).
5. **Verify:** Run `lint`, `typecheck`, `build`, and any targeted tests; never claim checks passed if they were not executed.
6. **Report:** Summarize exact file changes, command outputs, and remaining manual/DB steps.
