import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { cleanLastWords } from '../clean-last-words.js';

// [REQ-DB-04] fixed seed per the tech rules so results do not flicker.
const SEED = 20241031;

const arbitraryTextLine = fc
  .oneof(
    fc.string({ minLength: 0, maxLength: 40 }).filter((s) => !/^\s*at\b/.test(s)),
    fc.constantFrom(
      'Error: Property failed after 1 tests',
      'Counterexample: [0,-1]',
      'Shrunk 32 time(s)',
      'some ordinary line',
    ),
  )
  .filter((s) => {
    // A generated line could accidentally contain a path; regenerate those.
    const offenders =
      /file:\/\//.test(s) ||
      s.includes('node_modules') ||
      /[\s"(']?[A-Za-z]:[\\/]/.test(s) ||
      /(?:^|[\s"'`])\/(?:[^/\s]+\/)+[^/\s]+/.test(s);
    return !offenders;
  });

const arbitraryOffendingLine = fc.oneof(
  fc.constantFrom(
    '    at Object.<anonymous>',
    'at processTicksAndRejections (internal:1:2)',
    'at /home/dev/project/src/math.ts:10:15',
    '    at file:///C:/Users/dev/project/src/math.ts:3:9',
    'see /usr/local/lib/node_modules/vitest/vitest.js',
    'open C:\\Users\\dev\\project\\src\\math.ts',
    'path \\\\server\\share\\src\\math.ts',
  ),
  fc
    .string({ minLength: 0, maxLength: 20 })
    .map((s) => `    at ${s} (/a/b/${s}.js:1:1)`),
);

describe('[REQ-DB-04] cleanLastWords', () => {
  it('never returns a line starting with "at" or any file path (property)', () => {
    fc.assert(
      fc.property(
        fc.array(fc.oneof(arbitraryTextLine, arbitraryOffendingLine), { minLength: 0, maxLength: 30 }),
        (lines) => {
          const cleaned = cleanLastWords(lines.join('\n'));
          for (const line of cleaned.split('\n')) {
            expect(/^\s*at\b/.test(line), `stack line survived: ${JSON.stringify(line)}`).toBe(false);
            expect(line.includes('file:///'), 'file:/// survived').toBe(false);
            expect(line.includes('node_modules'), 'node_modules survived').toBe(false);
            expect(/[\s"'`][A-Za-z]:[\\/]/.test(line) || /^[A-Za-z]:[\\/]/.test(line), 'drive path survived').toBe(false);
            expect(/(?:^|[\s"'`])\/(?:[^/\s]+\/)+[^/\s]+/.test(line), 'posix path survived').toBe(false);
          }
        },
      ),
      { seed: SEED, numRuns: 200 },
    );
  });

  it('keeps every non-offending line, in order (property)', () => {
    fc.assert(
      fc.property(
        fc.array(arbitraryTextLine, { minLength: 0, maxLength: 20 }),
        (lines) => {
          const raw = lines.join('\n');
          expect(cleanLastWords(raw)).toBe(raw);
        },
      ),
      { seed: SEED, numRuns: 200 },
    );
  });

  it('keeps the real fixture header intact', () => {
    const raw =
      'Error: Property failed after 1 tests\n' +
      '{ seed: 20241031, path: "0:0", endOnFailure: true }\n' +
      'Counterexample: [0,-1]\n' +
      'Shrunk 32 time(s)';
    expect(cleanLastWords(raw)).toBe(raw);
  });

  it('strips stack frames interleaved with the header', () => {
    const raw =
      'Error: Property failed after 1 tests\n' +
      '    at fc.assert (fast-check)\n' +
      'Counterexample: [0,-1]\n' +
      'Shrunk 1 time(s)\n' +
      '    at /a/b/c.js:1:1';
    expect(cleanLastWords(raw)).toBe(
      'Error: Property failed after 1 tests\nCounterexample: [0,-1]\nShrunk 1 time(s)',
    );
  });
});
