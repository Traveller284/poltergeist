# Demo video script (about 1:45)

Record short clips, add jump cuts, and upload a public YouTube video under three minutes. Show the project working in the first 10 seconds. Do not leave build or scan wait time in the final cut.

## Shot list and narration

### 0:00–0:10 — Open on the result

**Screen:** Load the live dashboard with the sample scan already visible.

**Say:** “A property test turns red. CI tells you the promise broke. Poltergeist tells you which commit broke it—and the smallest input that proves it.”

### 0:10–0:35 — Inspect one ghost

**Screen:** Select `prop-add-commutative`. Hold long enough to read its first-bad SHA, commit message, counterexample `[0,-1]`, and shrink count. Copy the SHA once.

**Say:** “This ghost points to the first bad commit. Its last words are the shrunk counterexample, so the maintainer gets a compact reproduction instead of a stack trace.”

### 0:35–0:55 — Show the working scan

**Screen:** Cut to a terminal clip with the fixture scan already completed; show the three first-bad commits and then the generated JSON. Cut the time spent waiting.

**Say:** “The CLI checks the property at a known-good and known-bad revision, then replays it with one fixed seed inside a temporary worktree. Binary search narrows the history without touching the developer's checkout.”

### 0:55–1:10 — Load the result and use the list

**Screen:** Open the completed JSON with **Open scan JSON**, then switch to list view and select a row.

**Say:** “Scans stay on your machine. The static dashboard reads the result file locally, and the table gives a keyboard-friendly alternative to the haunted house.”

### 1:10–1:32 — Make Kiro visible

**Screen:** Show `.kiro/specs/bisect-engine/requirements.md` at the worktree safety/determinism requirements, then the corresponding core implementation and property test. Briefly show `.kiro/hooks/tsc-core-on-save.json` and `.kiro/steering/haunted-ui.md`.

**Say:** “I built the core and original dashboard with Kiro CLI. Specs set the safety and determinism contract; steering carries the product and accessibility rules; a save hook type-checks the core. I used Codex for a final browser-only import flow and the submission polish. Fast-check helps make the fixture and search behavior repeatable.”

### 1:32–1:45 — Close

**Screen:** Return to the haunted house, with a ghost selected.

**Say:** “Poltergeist: every regression leaves a trail.”

## Recording checklist

- Start with the hosted app already loaded.
- Prepare the terminal scan output before recording; remove install and scan waits with edits.
- Make Kiro usage visible on screen, not only in narration.
- Keep the browser zoom and terminal text readable in the exported video.
- Use original narration and sound; do not add copyrighted music or third-party trademarks.
- Upload to YouTube as **Public** and paste that URL into Devpost.
