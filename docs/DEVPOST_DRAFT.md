# Kiroween submission draft

## Suggested category

**Costume Contest.** The app turns the first failing commit and its counterexample into the haunted-house interface. The spooky elements explain scan results instead of decorating an unrelated app.

## Project description

### Poltergeist: give every regression a cause of death

Continuous integration can tell a team that a property test fails. After dozens of commits, it often cannot tell the maintainer which change broke the promise—or what smallest input proves it.

Poltergeist does. Give its TypeScript CLI a known-good and known-bad revision plus a named Vitest property. It re-runs that property with a fixed fast-check seed in an isolated Git worktree, binary-searches the history, and records the first failing commit with the shrunk counterexample. The static dashboard turns each failing property into a ghost: its room names the spec, its cause of death names the commit, and its last words show the minimal failing input.

The demo repository contains 15 reproducible commits and three intentional arithmetic regressions. Judges can see the result immediately, then generate the scan themselves and open the JSON in the dashboard. Scanning stays local; the static site does not need a GitHub token or access to a team's source code.

### Who it helps

TypeScript maintainers who use property-based tests and need to trace a regression through Git history.

### What makes it different

Poltergeist connects a specification-level property failure to the exact change that introduced it, then preserves the minimized counterexample beside the commit metadata. The same result powers a playful, accessible interface and a practical JSON/CLI workflow.

## Built with

Kiro CLI, Kiro specs, steering, a save hook, TypeScript, Node.js, Git worktrees, Vitest, fast-check, React, and Vite.

## Links to include

- Live app: https://traveller284.github.io/poltergeist/
- Render mirror: https://poltergeist-dashboard.onrender.com/
- Public source: https://github.com/Traveller284/poltergeist
- Demo video: add the public YouTube URL after recording.

## Kiro use write-up

The core engine, fixture, and original dashboard were built with Kiro CLI. The repository keeps three feature specs (`bisect-engine`, `haunting-store`, and `dashboard`), four steering files, and a hook that type-checks the core after a source file is saved. The specs define deterministic bisection, temporary-worktree safety, serialized haunting records, and the dashboard's accessible haunted-house/list views. Fixed-seed fast-check properties cover core search behavior, room grouping, and failure-output sanitizing. A later Codex-assisted polish pass added local JSON import and submission materials.

The most useful architectural constraint was to run candidate revisions in a temporary worktree and preserve a fixed seed. That gave the demo a repeatable answer: the same failing property yields the same first-bad commit and counterexample. Steering carries the product vocabulary and accessibility rules into implementation. The checked-in history also records practical iteration, including a Windows-safe TypeScript hook and trimmed failure output.

The builder used Kiro CLI; this repository does not contain a full prompt export or phase-by-phase credit report. No Crew app, custom agent, or MCP integration is claimed. Add a real Kiro spec/hook screen recording and exact usage numbers from Kiro's history before submission.

## Optional bonus work

- **Best Demo:** eligible submissions are considered automatically. Prioritize the short public YouTube demo.
- **Blog:** write a first-person account using one real Kiro iteration, one real property-test result, and what changed after review. Mention Kiroween 2026, publish publicly before the deadline, and link it in Devpost.
- **Social Blitz:** write from your own experience; start the post with `#KiroweenHackathon26`, then describe one specific way Kiro changed your development process. Publish during the submission period and link it in Devpost.
- **Crew App:** only pursue this bonus if there is time to build a useful Kiro Crew app in a separate public repository. The current project does not meet that requirement.

## Prize eligibility checklist

- Choose **Costume Contest** as the category.
- The **Best Demo** bonus considers eligible submissions automatically; the video must still be public on YouTube and under three minutes.
- Only claim student, startup, or Kiroween 2025 bonuses if the entrant meets their eligibility requirements.
- Best Kiro Crew App requires a separate public Crew app repository; this project does not currently qualify for that bonus.
- Social Blitz posts must begin with `#KiroweenHackathon26`; a blog post must be public and mention Kiroween 2026. Both must be published during the submission period.
