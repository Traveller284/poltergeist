import { useState } from 'react';
import type { Haunting } from '../types.js';
import { cleanLastWords } from '../lib/clean-last-words.js';

// REQ-DB-06: cause of death + last words (cleaned, monospace).
// React escapes text nodes, so commit messages and spec names are safe.
export function GhostDetail(props: { haunting: Haunting }) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const { haunting } = props;
  const c = haunting.firstBadCommit;
  const cleaned = cleanLastWords(haunting.lastWords);
  const date = Number.isNaN(Date.parse(c.date))
    ? c.date
    : new Date(c.date).toISOString().slice(0, 10);

  const copyCommit = async () => {
    try {
      await navigator.clipboard.writeText(c.sha);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
  };

  return (
    <section className="detail" aria-live="polite" aria-label="Ghost detail">
      <h2 className="detail-title">
        Ghost of <span className="mono">{haunting.propertyId}</span>
        <span className="detail-room"> in room {haunting.spec}</span>
      </h2>

      <h3>Cause of death</h3>
      <dl className="cause">
        <dt>Commit</dt>
        <dd className="commit-value">
          <code className="mono">{c.sha.slice(0, 7)}</code>
          <button type="button" className="copy-button" onClick={copyCommit}>
            {copyState === 'copied' ? 'Copied' : 'Copy SHA'}
          </button>
          {copyState === 'failed' && <span className="copy-feedback" role="status">Select the SHA to copy it.</span>}
        </dd>
        <dt>Author</dt>
        <dd>{c.author}</dd>
        <dt>Date</dt>
        <dd>
          <time dateTime={c.date}>{date}</time>
        </dd>
        <dt>Message</dt>
        <dd className="mono">{c.message}</dd>
      </dl>

      <h3>Last words</h3>
      {cleaned === '' && haunting.counterexample === '' ? (
        <p>No last words were captured.</p>
      ) : (
        <>
          <pre className="mono last-words">{cleaned}</pre>
          <p className="counterexample">
            Counterexample: <code className="mono">{haunting.counterexample}</code>
            <br />
            Shrunk {haunting.shrunkTimes} time(s)
          </p>
        </>
      )}

      <p className="detail-status">
        Status: {haunting.status}
        {haunting.banishedAt !== null && ` (banished at ${haunting.banishedAt.slice(0, 10)})`}
      </p>
      {copyState === 'copied' && <span className="visually-hidden" role="status">Commit SHA copied.</span>}
    </section>
  );
}
