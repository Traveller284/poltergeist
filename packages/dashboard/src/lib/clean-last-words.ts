/**
 * cleanLastWords — display-side sanitizer for a haunting's last words.
 * REQ-DB-04: before anything is shown, strip stack lines (any line whose
 * first non-whitespace token is "at") and any line containing a file path
 * (POSIX absolute, Windows drive, UNC, file:///, or node_modules).
 */

const STACK_LINE = /^\s*at\b/;
const PATH_LINE = new RegExp(
  [
    'file:///',                                   // URL scheme
    'node_modules',                               // dependency path fragment
    '(?:[\\s"(\'`]|^)[A-Za-z]:[\\\\/]',           // drive path C:\ or C:/
    '(?:[\\s"(\'`]|^)\\\\\\\\[^\\\\/\\s]+[\\\\/]', // UNC \\host\share
    '(?:[\\s"(\'`]|^)\\/(?:[^/\\s]+\\/)+[^/\\s]+', // POSIX /a/b
  ].join('|'),
);

export function lineIsOffending(line: string): boolean {
  return STACK_LINE.test(line) || PATH_LINE.test(line);
}

/** Returns `raw` with offending lines removed; other lines pass through untouched. */
export function cleanLastWords(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .filter((line) => !lineIsOffending(line))
    .join('\n');
}
