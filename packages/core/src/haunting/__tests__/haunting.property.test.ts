/**
 * haunting.property.test.ts
 *
 * Property-based tests for the Haunting type, its pure transformations,
 * and the lastWords/counterexample/shrunkTimes parsing logic.
 * 200 runs each.
 */

import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { makeHaunting, banish, type Haunting } from '../haunting.js';
import { parseFailureMessage } from '../last-words.js';

const NUM_RUNS = 200;

// ── arbitraries ───────────────────────────────────────────────────────────────

/** Arbitrary non-empty printable string (avoids surrogate pairs and control chars). */
const printableString = fc.string({ minLength: 1, maxLength: 80 }).filter(
  (s) => s.trim().length > 0,
);

/** Arbitrary ISO 8601 timestamp (a fixed epoch plus a random offset). */
const isoTimestamp = fc
  .integer({ min: 0, max: 1_000_000_000 })
  .map((n) => new Date(1_700_000_000_000 + n * 1000).toISOString());

/** Arbitrary hex SHA (40 chars). */
const hexSha = fc
  .hexaString({ minLength: 40, maxLength: 40 })
  .map((s) => s.toLowerCase());

/** Arbitrary CommitInfo. */
const commitInfoArb = fc.record({
  sha: hexSha,
  author: printableString,
  email: printableString,
  date: isoTimestamp,
  message: printableString,
});

/** Arbitrary active Haunting produced through makeHaunting(). */
const activeHauntingArb = fc
  .record({
    spec: printableString,
    propertyId: printableString,
    firstBadCommit: commitInfoArb,
    lastWords: fc.string({ maxLength: 200 }),
    counterexample: fc.string({ maxLength: 80 }),
    shrunkTimes: fc.integer({ min: 0, max: 100 }),
    now: isoTimestamp,
  })
  .map(({ spec, propertyId, firstBadCommit, lastWords, counterexample, shrunkTimes, now }) =>
    makeHaunting(spec, propertyId, firstBadCommit, lastWords, counterexample, shrunkTimes, now),
  );

/** Arbitrary Haunting (either active or banished). */
const hauntingArb: fc.Arbitrary<Haunting> = fc
  .record({ haunting: activeHauntingArb, banishNow: fc.option(isoTimestamp) })
  .map(({ haunting, banishNow }) =>
    banishNow !== null ? banish(haunting, banishNow) : haunting,
  );

// ── REQ-HS-02: JSON round-trip ────────────────────────────────────────────────

describe('Haunting JSON round-trip (REQ-HS-02)', () => {
  it(
    '[REQ-HS-02] serialising a Haunting to JSON and parsing it back produces a deep-equal value',
    () => {
      fc.assert(
        fc.property(hauntingArb, (h) => {
          const rt = JSON.parse(JSON.stringify(h)) as Haunting;
          return (
            rt.id              === h.id              &&
            rt.spec            === h.spec            &&
            rt.propertyId      === h.propertyId      &&
            rt.status          === h.status          &&
            rt.lastWords       === h.lastWords       &&
            rt.counterexample  === h.counterexample  &&
            rt.shrunkTimes     === h.shrunkTimes     &&
            rt.detectedAt      === h.detectedAt      &&
            rt.banishedAt      === h.banishedAt      &&
            rt.firstBadCommit.sha     === h.firstBadCommit.sha     &&
            rt.firstBadCommit.author  === h.firstBadCommit.author  &&
            rt.firstBadCommit.email   === h.firstBadCommit.email   &&
            rt.firstBadCommit.date    === h.firstBadCommit.date    &&
            rt.firstBadCommit.message === h.firstBadCommit.message
          );
        }),
        { numRuns: NUM_RUNS },
      );
    },
  );
});

// ── REQ-HS-05: idempotent banishing ──────────────────────────────────────────

describe('Haunting idempotent banish (REQ-HS-05)', () => {
  it(
    '[REQ-HS-05] banishing a haunting twice returns the same value as banishing once',
    () => {
      fc.assert(
        fc.property(activeHauntingArb, isoTimestamp, (h, now) => {
          const once  = banish(h, now);
          const twice = banish(once, now);
          return JSON.stringify(once) === JSON.stringify(twice);
        }),
        { numRuns: NUM_RUNS },
      );
    },
  );

  it(
    '[REQ-HS-05] banishing an already-banished haunting does not change any field',
    () => {
      fc.assert(
        fc.property(activeHauntingArb, isoTimestamp, isoTimestamp, (h, t1, t2) => {
          const once  = banish(h, t1);
          const twice = banish(once, t2); // different timestamp
          return JSON.stringify(once) === JSON.stringify(twice);
        }),
        { numRuns: NUM_RUNS },
      );
    },
  );
});

// ── REQ-HS-08: lastWords contains no stack trace or file paths ────────────────

describe('lastWords purity (REQ-HS-08)', () => {
  /**
   * Arbitrary raw failure message: realistic structure with a header block
   * followed by stack-trace lines that must be stripped.
   */
  const rawFailureArb = fc
    .record({
      nTests: fc.integer({ min: 1, max: 100 }),
      seed: fc.integer({ min: 1, max: 2_000_000_000 }),
      ce: fc.array(fc.integer({ min: -1000, max: 1000 }), { minLength: 1, maxLength: 4 }),
      shrunk: fc.integer({ min: 0, max: 50 }),
    })
    .map(({ nTests, seed, ce, shrunk }) => {
      const ceStr = `[${ce.join(',')}]`;
      return [
        `Error: Property failed after ${nTests} tests`,
        `{ seed: ${seed}, path: "0:0", endOnFailure: true }`,
        `Counterexample: ${ceStr}`,
        `Shrunk ${shrunk} time(s)`,
        `Got error: Property failed by returning false`,
        ``,
        `Hint: Enable verbose mode in order to have the list of all failing values encountered during the run`,
        `    at buildError (file:///C:/some/path/node_modules/fast-check/lib/esm/runner.js:126:15)`,
        `    at throwIfFailed (file:///C:/some/path/node_modules/fast-check/lib/esm/runner.js:138:11)`,
        `    at C:\\Users\\user\\project\\src\\test.ts:9:8`,
        `    at file:///C:/Users/user/project/node_modules/@vitest/runner/dist/index.js:146:14`,
      ].join('\n');
    });

  it(
    '[REQ-HS-08] parseFailureMessage strips all stack-trace lines (no "    at ")',
    () => {
      fc.assert(
        fc.property(rawFailureArb, (raw) => {
          const { lastWords } = parseFailureMessage(raw);
          const lines = lastWords.split('\n');
          return !lines.some((l) => /^\s{4}at /.test(l));
        }),
        { numRuns: NUM_RUNS },
      );
    },
  );

  it(
    '[REQ-HS-08] parseFailureMessage strips all lines containing file:///',
    () => {
      fc.assert(
        fc.property(rawFailureArb, (raw) => {
          const { lastWords } = parseFailureMessage(raw);
          return !lastWords.includes('file:///');
        }),
        { numRuns: NUM_RUNS },
      );
    },
  );

  it(
    '[REQ-HS-08] parseFailureMessage strips all lines containing node_modules',
    () => {
      fc.assert(
        fc.property(rawFailureArb, (raw) => {
          const { lastWords } = parseFailureMessage(raw);
          return !lastWords.includes('node_modules');
        }),
        { numRuns: NUM_RUNS },
      );
    },
  );

  it(
    '[REQ-HS-08] parseFailureMessage correctly parses counterexample and shrunkTimes',
    () => {
      fc.assert(
        fc.property(
          fc.array(fc.integer({ min: -1000, max: 1000 }), { minLength: 1, maxLength: 4 }),
          fc.integer({ min: 0, max: 50 }),
          (ce, shrunk) => {
            const ceStr = `[${ce.join(',')}]`;
            const raw = [
              `Error: Property failed after 1 tests`,
              `{ seed: 12345, path: "0", endOnFailure: true }`,
              `Counterexample: ${ceStr}`,
              `Shrunk ${shrunk} time(s)`,
              `Got error: Property failed by returning false`,
              `    at buildError (file:///C:/node_modules/fast-check/runner.js:1:1)`,
            ].join('\n');
            const result = parseFailureMessage(raw);
            return result.counterexample === ceStr && result.shrunkTimes === shrunk;
          },
        ),
        { numRuns: NUM_RUNS },
      );
    },
  );
});
