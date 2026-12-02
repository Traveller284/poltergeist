# dashboard requirements

## Background

The dashboard is the visible face of Poltergeist: a static web app that reads the `hauntings.json` written by `poltergeist scan` and shows every spec as a haunted room and every failing property as a ghost. It has no backend and no routing — one page, one fetch, rendered on the user's own GitHub Pages site.

## Glossary

| Term | Meaning |
|---|---|
| Room | One spec; its candle brightness is the share of its properties that pass. |
| Ghost | One failing property; its opacity reflects how long it has been failing. |
| Cause of death | The first bad commit found by bisect: short SHA, author, date, message. |
| Last words | The cleaned failure header: counterexample and shrunk count, monospace. |
| Banished | A haunting whose `status` is `"banished"`; its ghost renders faded. |
| Haunted view | The graphical rooms-and-ghosts view. |
| List view | The text-only, keyboard-accessible alternative view. |

---

## Requirements

### REQ-DB-01 — Static app, no backend, no routing
**When** the dashboard is built, **the system shall** produce a static bundle (Vite) with exactly one page, no client-side router, and no server dependency. The app fetches `hauntings.json` from its own `public/` directory using the Vite `base` path and renders client-side.

### REQ-DB-02 — Data model
**When** `hauntings.json` is loaded, **the system shall** parse a JSON array of Haunting records with the fields `id`, `spec`, `propertyId`, `status` (`"haunting"` or `"banished"`), `firstBadCommit` (`sha`, `author`, `email`, `date`, `message`), `lastWords`, `counterexample`, `shrunkTimes`, `detectedAt`, `banishedAt`. Malformed input is rejected with a visible error message, not a crash.

### REQ-DB-03 — Rooms grouping preserves every haunting
**When** hauntings are grouped into rooms, **the system shall** group by `spec`, order rooms by name, and preserve every haunting exactly once across all rooms. A fast-check property shall verify that the union of every room's hauntings equals the input list (same ids, same count, no duplicates).

### REQ-DB-04 — Last-words cleaning before display
**When** a haunting's `lastWords` is displayed, **the system shall** first strip every line that starts with `at` (a stack frame, allowing leading whitespace) and every line containing a file path (POSIX absolute path, Windows drive path, UNC path, `file:///`, or `node_modules`). A fast-check property shall verify that the cleaned output never contains a line starting with `at ` nor any file path substring.

### REQ-DB-05 — Ghost view
**When** the haunted view is shown, **the system shall** render each room (spec name, candle whose brightness encodes the share of passing properties) and each haunting in the room as a ghost whose opacity encodes how long the property has been failing (computed from `detectedAt` versus the current time). Each ghost is focusable and activatable with the keyboard (Enter/Space).

### REQ-DB-06 — Ghost detail
**When** a ghost is activated, **the system shall** show, for that haunting: the cause of death (short SHA, author, author date, commit message) and the last words (cleaned `lastWords`, the `counterexample`, and the `shrunkTimes` count) in monospace. Commit messages and spec text are rendered as text, never as HTML (escaped by the framework).

### REQ-DB-07 — Banished state
**When** a haunting has `status` `"banished"`, **the system shall** render its ghost faded (low opacity, desaturated) with a visible "banished" text label. A haunting with `status` `"haunting"` is never rendered faded.

### REQ-DB-08 — List view, keyboard reachable
**The system shall** provide a list view as an alternative to the haunted view, reachable by keyboard from the haunted view and back (a toggle button focusable via Tab, activated via Enter/Space). The list view presents every haunting as a text row (spec, property, status, short SHA, author) with all the same detail available, and each row is operable by keyboard alone. The haunted view is never the only view.

### REQ-DB-09 — Reduced motion
**When** the user agent requests `prefers-reduced-motion: reduce`, **the system shall** disable all ghost floating animations. Animations are otherwise slow and subtle.

### REQ-DB-10 — Contrast and non-colour signalling
**The system shall** meet WCAG AA text contrast on every background (dark background, one warm accent for candlelight, one cold accent for ghost blue, no other accents). Pass/fail and haunting/banished states are signalled by text and shape (an icon or label), never by colour alone.

### REQ-DB-11 — Sample data
**The system shall** ship a sample `public/hauntings.json` containing the three real hauntings from the fixture repo (first bad commits `5268e5d…`, `dfde023…`, `1214aeb…`) with no stack traces and no local file paths in `lastWords`.

### REQ-DB-12 — Build and deploy
**When** a GitHub Actions workflow runs on the default branch, **the system shall** install the dashboard's dependencies, run its tests, build the Vite bundle with `base: '/poltergeist/'`, and deploy the build output to GitHub Pages.

### REQ-DB-13 — Pure-function tests
**The system shall** test the pure display logic (last-words cleaner, rooms grouping) with fast-check property tests, run with a fixed seed, inside the dashboard package's `npm test` script.
