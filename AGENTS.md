# Agent Guidelines

## Git Workflow

- Never commit directly to `main`. For each feature or fix, create a new branch from an up-to-date `main`: `feat/...`, `fix/...`, or `chore/...`.
- If a task depends on a branch that is not merged yet, ask the user first.
- Commit in small logical steps, one change per commit.
- Write commit messages in clear, simple English, the way a developer would: a short subject line saying what changed, then a line or two on why if it is not obvious. No emojis, no buzzwords, no long bullet lists, no AI signatures or co-author lines.
- Run lint and build before committing, and check that no secrets or `.env` files are included. If the repo has no lint script, say so instead of claiming it ran.
- After the user approves the work, push the branch and give a short PR description. Never merge or force-push without asking.
