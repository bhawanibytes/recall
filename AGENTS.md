# Recall: guide for coding agents

Recall answers questions about a person's own documents and videos, and shows the proof for every sentence.

## Read first

| Document                               | What it answers                                 |
| -------------------------------------- | ----------------------------------------------- |
| [docs/plan.md](docs/plan.md)           | What is built, in which order                   |
| [docs/status.md](docs/status.md)       | What works and what is missing                  |
| [docs/structure.md](docs/structure.md) | Where code belongs, how it is named and written |
| [docs/decisions.md](docs/decisions.md) | Why things are the way they are                 |
| [docs/design.md](docs/design.md)       | Rules for every screen                          |

## How to work

1. Read the plan and the structure before you write code.
2. Write the simplest code that solves the problem.
3. Run `bun typecheck`, `bun lint` and `bun test`. After changes to reading, searching or answering, also run `bun check-answers`.
4. Update the documents in the same change: the plan and the status, and the decisions if you chose between real alternatives.

## Rules

- Use Bun, never npm, pnpm or yarn.
- Use only services with a free plan.
- Never print or commit values from `.env`.
- Never show a sentence without a proven quote.
- Search and change files only for their owner: always pass the owner's ID.
- Don't upgrade packages yet. All of them are updated in step 10 of the plan, before the app goes online.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
