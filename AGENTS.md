# Project Workflow

This repository uses both Superpowers-style skill discipline and OpenSpec.

## Superpowers Rules

1. Check for relevant skills before taking action.
2. Use process skills first when they apply.
3. For creative or feature work, run brainstorming before implementation.
4. For bug fixing, use systematic debugging before changing code.
5. For implementation work, prefer TDD when practical and verify before claiming completion.

## OpenSpec Rules

1. For any non-trivial feature, behavior change, refactor, or cross-file task, create or update an OpenSpec change first.
2. Keep source-of-truth specs in `openspec/specs/`.
3. Keep proposed work in `openspec/changes/<change-name>/`.
4. Use `proposal.md` for why, `design.md` for approach, `tasks.md` for execution, and `specs/` for deltas.
5. Archive completed changes after implementation and verification.

## Working Conventions

1. Prefer local CLI usage through `npx openspec ...` in this repo.
2. User-facing communication can be Chinese; code and spec filenames should stay in English unless requested otherwise.
3. Keep tasks small, reviewable, and easy to verify.
4. If a request is tiny and purely local, you may skip a full proposal, but still preserve important intent in OpenSpec artifacts when the change grows.
