/**
 * last-words.ts — capture and clean the fast-check failure at the first bad commit.
 *
 * Creates a throwaway worktree at `sha`, installs dependencies once, runs the
 * property, extracts a cleaned failure header, and cleans up.
 */

import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { randomUUID } from 'node:crypto';

import { addWorktree, removeWorktree } from '../bisect/git.js';
import { installDependencies, runProperty } from '../bisect/runner.js';

// ── result type ───────────────────────────────────────────────────────────────

export interface LastWordsResult {
  /** Cleaned failure header, no stack trace, no file paths. Empty string if passed. */
  lastWords: string;
  /** Value from the "Counterexample: ..." line, e.g. "[0,-1]". Empty string if absent. */
  counterexample: string;
  /** Integer from the "Shrunk N time(s)" line. 0 if absent. */
  shrunkTimes: number;
}

// ── parsing ───────────────────────────────────────────────────────────────────

/**
 * Strips a raw fast-check failure message down to the header block.
 *
 * Keeps every line from "Error: Property failed after N tests" through
 * "Shrunk N time(s)" inclusive, discarding:
 * - blank lines after the header
 * - "Hint: ..." lines
 * - any line starting with "    at " (stack frame)
 * - any line containing "file:///" or "node_modules"
 *
 * Also parses counterexample and shrunkTimes from the kept lines.
 */
export function parseFailureMessage(raw: string): LastWordsResult {
  if (!raw) return { lastWords: '', counterexample: '', shrunkTimes: 0 };

  const lines = raw.replace(/\r\n?/g, '\n').split('\n');
  const kept: string[] = [];
  let counterexample = '';
  let shrunkTimes = 0;
  let inHeader = false;
  let pastHeader = false;

  for (const line of lines) {
    // Skip stack frames and path-bearing lines unconditionally. Windows paths
    // do not contain file:/// or node_modules, so detect drive and UNC paths too.
    const hasAbsolutePath =
      /(?:^|[\s("'`])[A-Za-z]:[\\/]/.test(line) ||
      /(?:^|[\s("'`])\\\\[^\\/\s]+[\\/]/.test(line) ||
      /(?:^|[\s("'`])\/(?:[^/\s]+\/)+[^/\s]+/.test(line);
    if (
      /^\s{4}at /.test(line) ||
      line.includes('file:///') ||
      line.includes('node_modules') ||
      hasAbsolutePath
    ) {
      continue;
    }

    if (!inHeader) {
      if (line.startsWith('Error: Property failed after')) {
        inHeader = true;
        kept.push(line);
      }
      // Lines before the header are dropped (there typically aren't any).
      continue;
    }

    if (pastHeader) continue;

    // Skip blank lines and Hint lines once we're in the header.
    if (line.trim() === '' || line.startsWith('Hint:')) continue;

    kept.push(line);

    // Parse structured fields.
    const ceMatch = line.match(/^Counterexample:\s*(.+)$/);
    if (ceMatch?.[1] !== undefined) counterexample = ceMatch[1].trim();

    const shrunkMatch = line.match(/^Shrunk\s+(\d+)\s+time/);
    if (shrunkMatch?.[1] !== undefined) {
      shrunkTimes = parseInt(shrunkMatch[1], 10);
      pastHeader = true; // "Shrunk N time(s)" is the last line we want.
    }
  }

  return { lastWords: kept.join('\n'), counterexample, shrunkTimes };
}

// ── capture ───────────────────────────────────────────────────────────────────

/**
 * Runs `propertyId` at commit `sha` in a throwaway worktree and returns cleaned
 * last-words data.
 *
 * Returns all-empty/zero fields when the property passes (defensive) or when no
 * failure message is available.
 *
 * Always cleans up the worktree, even on error.
 */
export async function captureLastWords(
  repoPath: string,
  sha: string,
  propertyId: string,
  seed: number,
): Promise<LastWordsResult> {
  const worktreePath = join(tmpdir(), `poltergeist-lw-${randomUUID()}`);
  addWorktree(repoPath, worktreePath, sha);

  try {
    installDependencies(worktreePath);
    const result = runProperty(worktreePath, propertyId, seed);

    if (result.status === 'failed') {
      return parseFailureMessage(result.counterexample);
    }
    return { lastWords: '', counterexample: '', shrunkTimes: 0 };
  } finally {
    removeWorktree(repoPath, worktreePath);
    try {
      rmSync(worktreePath, { recursive: true, force: true });
    } catch {
      // ignore
    }
  }
}
