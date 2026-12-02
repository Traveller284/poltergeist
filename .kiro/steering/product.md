---
inclusion: always
---

# Product: Poltergeist

## One-line pitch
Poltergeist is a TypeScript CLI and static dashboard that finds out which commit broke a spec's promise.

## Problem
Specs written with Kiro describe behavior as correctness properties. Code changed outside the spec workflow can silently stop satisfying them. Existing tools flag spec drift at commit time or by file mapping. Poltergeist adds history: it names the commit where a property first failed.

## Core loop (do not deviate without updating this file)
1. The CLI receives a target repository, property test name, and known-good and known-bad refs.
2. It runs that property at selected revisions with a fixed seed in a temporary Git worktree.
3. On failure, it bisects history and records a **Haunting**: spec, property, first bad commit, author, date, and shrunk counterexample.
4. The static dashboard reads the resulting JSON. A haunting is banished when a later scan sees that property pass.

## Vocabulary (use these names in code and UI)
- **Room**: one spec.
- **Ghost / Haunting**: one failing property.
- **Cause of death**: the first bad commit found by bisect.
- **Last words**: the shrunk counterexample.
- **Banished**: the property passes again.

## Non-goals
- No support for languages other than TypeScript with fast-check in the MVP.
- No automatic code fixing. Poltergeist reports, it does not repair.
- No hosted scan service or scheduled check in the current version. Scanning runs locally; the hosted dashboard displays the checked-in sample data.

## Scope guard
If a feature does not serve the core loop or the demo video, cut it.
