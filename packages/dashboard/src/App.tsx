import { useEffect, useState, type ChangeEvent } from 'react';
import type { Haunting } from './types.js';
import { isHauntingArray } from './types.js';
import { HauntedView } from './view/HauntedView.js';
import { ListView } from './view/ListView.js';
import { GhostDetail } from './view/GhostDetail.js';

type View = 'haunted' | 'list';

// REQ-DB-01, REQ-DB-02: one page, no router, fetches hauntings.json under the
// Vite base path, and shows a visible error instead of crashing on bad input.
export function App() {
  const [hauntings, setHauntings] = useState<Haunting[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<View>('haunted');
  const [selected, setSelected] = useState<Haunting | null>(null);
  const [sampleHauntings, setSampleHauntings] = useState<Haunting[] | null>(null);
  const [source, setSource] = useState('Sample scan');
  const [importError, setImportError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}hauntings.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`hauntings.json returned ${res.status}`);
        return res.json() as Promise<unknown>;
      })
      .then((data) => {
        if (!isHauntingArray(data)) {
          throw new Error('hauntings.json is not a valid array of hauntings');
        }
        setHauntings(data);
        setSampleHauntings(data);
      })
      .catch((err: unknown) => setError((err as Error).message));
  }, []);

  const toggleView = () => {
    setView((v) => (v === 'haunted' ? 'list' : 'haunted'));
  };

  const importScan = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!isHauntingArray(parsed)) {
        throw new Error('This file is not a complete Poltergeist scan JSON.');
      }
      setHauntings(parsed);
      setSelected(null);
      setSource(file.name);
      setError(null);
      setImportError(null);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Could not read that scan file.');
    } finally {
      input.value = '';
    }
  };

  const resetSample = () => {
    if (sampleHauntings === null) return;
    setHauntings(sampleHauntings);
    setSelected(null);
    setSource('Sample scan');
    setImportError(null);
  };

  const passing = hauntings?.filter((h) => h.status === 'banished').length ?? 0;
  const active = hauntings?.length ? hauntings.length - passing : 0;
  const specCount = new Set(hauntings?.map((h) => h.spec) ?? []).size;

  if (error !== null) {
    return (
      <main className="app">
        <h1>Poltergeist</h1>
        <p role="alert" className="error">
          The house is empty: {error}
        </p>
        <p>You can still open a scan generated on your computer.</p>
        <label className="action-button action-button--secondary" htmlFor="scan-file-error">
          <span aria-hidden="true">↥</span> Open scan JSON
        </label>
        <input
          id="scan-file-error"
          className="visually-hidden"
          type="file"
          accept="application/json,.json"
          onChange={importScan}
          aria-label="Open a Poltergeist scan JSON file"
        />
        {importError !== null && <p className="import-error" role="alert">Could not open scan: {importError}</p>}
      </main>
    );
  }

  if (hauntings === null) {
    return (
      <main className="app">
        <h1>Poltergeist</h1>
        <p>Lighting the candles…</p>
      </main>
    );
  }

  return (
    <main className="app">
      <header className="app-header">
        <div className="header-copy">
          <p className="eyebrow"><span aria-hidden="true">✦</span> Regression observatory</p>
          <h1>Poltergeist</h1>
          <p className="tagline">Which commit broke the spec&rsquo;s promise?</p>
          <p className="header-explainer">A failing property becomes a commit, a counterexample, and a fix you can act on.</p>
        </div>
        <div className="header-actions">
          <label className="action-button action-button--secondary" htmlFor="scan-file">
            <span aria-hidden="true">↥</span> Open scan JSON
          </label>
          <input
            id="scan-file"
            className="visually-hidden"
            type="file"
            accept="application/json,.json"
            onChange={importScan}
            aria-label="Open a Poltergeist scan JSON file"
          />
          <button
            type="button"
            className="action-button"
            aria-pressed={view === 'list'}
            onClick={toggleView}
          >
            <span aria-hidden="true">{view === 'haunted' ? '☷' : '✦'}</span>
            {view === 'haunted' ? 'View as list' : 'View haunted house'}
          </button>
        </div>
      </header>

      <section className="overview" aria-label="Scan summary">
        <div className="overview-copy">
          <span className={`sample-pill${source === 'Sample scan' ? '' : ' sample-pill--loaded'}`}>
            <span aria-hidden="true">●</span> {source}
          </span>
          <p>{source === 'Sample scan'
            ? 'Three planted regressions from the fixture repository. Select a ghost to see the exact commit and the smallest input that proves the failure.'
            : 'This scan was opened locally. Your file stays in this browser session; it is never uploaded.'}</p>
          {source !== 'Sample scan' && (
            <button className="text-button" type="button" onClick={resetSample}>Return to sample scan</button>
          )}
        </div>
        <dl className="stats">
          <div><dt>Active ghosts</dt><dd>{active.toString().padStart(2, '0')}</dd></div>
          <div><dt>Banished</dt><dd>{passing.toString().padStart(2, '0')}</dd></div>
          <div><dt>Spec rooms</dt><dd>{specCount.toString().padStart(2, '0')}</dd></div>
        </dl>
      </section>

      {importError !== null && <p className="import-error" role="alert">Could not open scan: {importError}</p>}

      {view === 'haunted' ? (
        <HauntedView hauntings={hauntings} selectedId={selected?.id ?? null} onSelect={setSelected} />
      ) : (
        <ListView hauntings={hauntings} selectedId={selected?.id ?? null} onSelect={setSelected} />
      )}

      {selected !== null && <GhostDetail key={selected.id} haunting={selected} />}

      <details className="how-it-works">
        <summary>How Poltergeist finds the first bad commit</summary>
        <ol>
          <li>Run a named property test at a known-good and a known-bad revision.</li>
          <li>Repeat the same test with a fixed seed inside a temporary Git worktree.</li>
          <li>Binary-search the history to identify the first failing commit.</li>
          <li>Capture the shrunk counterexample and load the scan JSON here.</li>
        </ol>
        <p>Scans run locally. The static dashboard never needs repository credentials.</p>
      </details>
    </main>
  );
}

