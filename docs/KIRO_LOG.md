# How Kiro was used

This is a project record based on the checked-in artifacts and the builder's recollection. It does not claim a complete exported prompt or credit history. Add exact dates, prompts, and screenshots from Kiro before using them in a submission.

## Kiro surface

The builder reports using the Kiro CLI (`kiro-cli`) to develop the core engine, fixture, and original dashboard. The repo contains three completed feature specs under `.kiro/specs/`: `bisect-engine`, `haunting-store`, and `dashboard`. The planned `scheduled-check` spec and Crew app were cut from the delivered implementation. A later Codex polish pass added local JSON import, stronger scan validation, commit-SHA copying, and these judge-facing materials; those additions are not presented as Kiro output.

## Spec-driven development

The specs use EARS-style requirements and describe design and task breakdowns. Work was organized around a deterministic bisect engine, a persistent haunting record, and the static dashboard. The fixture repository plants three regressions so the CLI and dashboard have reproducible examples.

The core uses a fixed fast-check seed and tests the pure binary-search kernel as well as Git worktree behavior. The dashboard has property tests for room grouping and sanitizing failure output. These tests are checked in; record a specific bug found by a property test here only when you can point to that run or commit.

## Steering

The checked-in steering files cover the product vocabulary and loop, repository conventions, TypeScript and Git safety, and the haunted UI's accessibility and visual direction. The UI direction drove the room/ghost metaphor, the list alternative, keyboard controls, reduced-motion handling, and dark palette.

The clearest spec-to-code trail is in `bisect-engine`: its requirements specify a fixed seed and an untouched target working tree; `packages/core/src/bisect/bisect.ts` uses a temporary worktree and fixed default seed; the bisect tests cover the search kernel and worktree behavior. The fixture plants three lasting regressions at commits 6, 9, and 12 of a 15-commit history. Their minimized examples (`[0,-1]`, `[0]`, and `[-1]`) make the result easy to reproduce and explain. This is a reproducible demo, not a claim that one particular test run discovered each bug.

The hosted app is a static results viewer. It does not currently run as a Kiro Crew app, execute a scheduled scan, or call an explainer agent. Those appear in the original build plan and should be described as planned/cut work, not as shipped features.

## Hooks

One Kiro hook is checked in at `.kiro/hooks/tsc-core-on-save.json`. After saving a TypeScript source file under `packages/core/src`, it runs `tsc --noEmit` for the core package. There is no UI accessibility hook in the current repo. During implementation, the hook and failure-output capture needed small adjustments for Windows command launching and to keep absolute file paths out of the dashboard; the commit history records those changes.

## Custom agents, MCP, and powers

No custom agent, MCP server, or Kiro power is checked into this repository. The explainer agent in the original plan was not shipped.

## Credits and experiments

Per-phase Kiro credit totals and a prompt transcript were not preserved in the repository. The builder previously reported approximate CLI credit use during the work; confirm those numbers from Kiro's usage history before publishing them. No precise total is stated here because it cannot be verified from the repo.

## What to add before submission

- Add a dated, short example of a prompt → Kiro output → human review/change.
- Include one actual property-test failure or fixture bisect transcript, with its shrunk counterexample.
- Copy the exact phase-level credit totals from Kiro's usage page if the submission asks for them.
- Link a short screen recording showing the CLI scan and the dashboard detail panel.
