# dashboard design

## Module locations

```
packages/dashboard/
  package.json          vite, react, vitest, fast-check
  tsconfig.json         strict, bundler resolution, jsx react-jsx
  vite.config.ts        base '/poltergeist/', react plugin, vitest config
  index.html            single page
  public/hauntings.json sample data (three real fixture hauntings)
  src/
    main.tsx            entry
    types.ts            Haunting view-model (mirrors the store JSON)
    lib/
      clean-last-words.ts   pure: strip stack lines and paths
      rooms.ts              pure: group hauntings into rooms, derive stats
    App.tsx             fetch, view toggle, error state
    view/
      HauntedView.tsx   rooms, candles, ghosts
      ListView.tsx      accessible text alternative
      GhostDetail.tsx   cause of death + last words
      Ghost.tsx         one ghost, opacity, fade when banished
    styles.css          dark theme, two accents, AA contrast, reduced motion
  src/lib/__tests__/
    clean-last-words.property.test.ts   [REQ-DB-04]
    rooms.property.test.ts              [REQ-DB-03]
.github/workflows/dashboard.yml   build + Pages deploy [REQ-DB-12]
```

The dashboard has no dependency on `@poltergeist/core`; it only reads the JSON file format. That keeps the crew app a pure consumer of the store.

## Pure functions

```typescript
// clean-last-words.ts  [REQ-DB-04]
/** Removes lines starting with `at` (stack frames) and lines containing
 *  file paths (POSIX, drive, UNC, file:///, node_modules). */
export function cleanLastWords(raw: string): string;
```

Reuses the same path-detection approach as `packages/core/src/haunting/last-words.ts`, but keyed on display: lines are dropped, never truncated; the remaining lines are joined with `\n`.

```typescript
// rooms.ts  [REQ-DB-03, REQ-DB-05]
export interface Room {
  spec: string;
  hauntings: Haunting[];
  /** Share of this room's hauntings that are banished, 0..1. */
  passShare: number;
}
export function groupIntoRooms(hauntings: Haunting[]): Room[]; // sorted by spec
/** Ghost opacity 0.35 (fresh) → 1 (failing ≥ 30 days). */
export function ghostOpacity(detectedAt: string, now: number): number;
```

## View-model

`types.ts` mirrors the store JSON exactly (REQ-DB-02). Fetch resolves `hauntings.json` relative to `import.meta.env.BASE_URL` so it works under `/poltergeist/` and locally at `/`.

## UI behaviour

- `App.tsx` holds `view: 'haunted' | 'list'` and `selected: Haunting | null`. The toggle is a `<button aria-pressed>`; both views render `<main>`.
- Ghosts are `<button>` elements (keyboard operable, REQ-DB-05/08). `aria-label` = "ghost: <propertyId>, <status>".
- Banished ghosts: opacity 0.25, grayscale, and a "banished" label (REQ-DB-07) — opacity plus the text label, never colour alone (REQ-DB-10).
- `GhostDetail` shows cause of death (`sha.slice(0, 7)`, author, `date`, message) and cleaned last words, counterexample, and `shrunkTimes` in a `<pre>` monospace block.
- All animation is disabled under `prefers-reduced-motion` via a CSS media query (REQ-DB-09).

## Testing strategy

`vitest` with the `node` environment (no jsdom needed; only pure functions are tested). Fixed seed `20241031` in every `fc.assert`.

- `clean-last-words.property.test.ts` — [REQ-DB-04] generated text with injected `at ` frames and paths of all flavours; cleaned output contains none of them, and non-offending lines survive.
- `rooms.property.test.ts` — [REQ-DB-03] grouping preserves every haunting id exactly once for generated spec/property combinations; rooms sorted; passShare between 0 and 1.

## Deployment

`.github/workflows/dashboard.yml`: on push to `main` — `npm ci` in `packages/dashboard`, `npm test`, `npm run build`, then `actions/upload-pages-artifact` + `actions/deploy-pages`. `vite.config.ts` sets `base: '/poltergeist/'` (REQ-DB-12).
