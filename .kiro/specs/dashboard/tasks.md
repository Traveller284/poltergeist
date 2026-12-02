# dashboard tasks

Tasks are ordered. Complete each before starting the next.

---

## Task DB-1 — Package scaffold

- [x] Create `packages/dashboard/package.json` (ESM, `"type": "module"`, scripts: `dev`, `build`, `test`, `typecheck`) with Vite, React, TypeScript, Vitest, and fast-check dev dependencies.
- [x] Create `tsconfig.json` (strict, `jsx: react-jsx`, `moduleResolution: bundler`) and `vite.config.ts` with `base: '/poltergeist/'` and the react plugin.
- [x] Create `index.html` and `src/main.tsx`.
- [x] Add `public/hauntings.json` with the three real fixture hauntings (commits `5268e5d…`, `dfde023…`, `1214aeb…`), clean last words (REQ-DB-11).

**Covers:** REQ-DB-01, REQ-DB-11, REQ-DB-12 (base path).

---

## Task DB-2 — Pure functions and property tests

- [x] `src/types.ts` mirroring the store JSON (REQ-DB-02).
- [x] `src/lib/clean-last-words.ts` (REQ-DB-04).
- [x] `src/lib/rooms.ts`: `groupIntoRooms`, `ghostOpacity` (REQ-DB-03, REQ-DB-05).
- [x] `src/lib/__tests__/clean-last-words.property.test.ts` [REQ-DB-04] and `src/lib/__tests__/rooms.property.test.ts` [REQ-DB-03], fast-check, fixed seed 20241031.

**Covers:** REQ-DB-02, REQ-DB-03, REQ-DB-04, REQ-DB-13.

---

## Task DB-3 — Views

- [x] `HauntedView.tsx` with rooms, candles, ghosts (REQ-DB-05).
- [x] `Ghost.tsx`: opacity from `ghostOpacity`, banished fade + label (REQ-DB-07).
- [x] `GhostDetail.tsx`: cause of death and cleaned monospace last words (REQ-DB-06).
- [x] `ListView.tsx`: text rows with full detail, keyboard operable (REQ-DB-08).
- [x] `App.tsx`: fetch with BASE_URL, malformed-JSON error state, view toggle (REQ-DB-01, REQ-DB-02, REQ-DB-08).
- [x] `styles.css`: dark theme, candle/ghost-blue accents only, AA contrast, reduced-motion media query (REQ-DB-09, REQ-DB-10).

**Covers:** REQ-DB-01, REQ-DB-02, REQ-DB-05, REQ-DB-06, REQ-DB-07, REQ-DB-08, REQ-DB-09, REQ-DB-10.

---

## Task DB-4 — CI

- [x] `.github/workflows/dashboard.yml`: install, test, build, deploy to GitHub Pages (REQ-DB-12).

**Covers:** REQ-DB-12.

---

## Definition of done

1. `npm run typecheck` and `npm test` exit 0 in `packages/dashboard`.
2. `npm run build` exits 0 and `dist/` contains `index.html` and `hauntings.json`.
3. Every requirement REQ-DB-01 through REQ-DB-13 is referenced in at least one test name or covered by the build/CI task.
