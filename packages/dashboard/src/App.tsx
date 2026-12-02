import { useEffect, useState } from 'react';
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
      })
      .catch((err: unknown) => setError((err as Error).message));
  }, []);

  const toggleView = () => {
    setView((v) => (v === 'haunted' ? 'list' : 'haunted'));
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
        </div>
        <button
          type="button"
          className="view-toggle"
          aria-pressed={view === 'list'}
          onClick={toggleView}
        >
          <span aria-hidden="true">{view === 'haunted' ? '☷' : '✦'}</span>
          {view === 'haunted' ? 'View as list' : 'View haunted house'}
        </button>
      </header>

      <section className="overview" aria-label="Scan summary">
        <div className="overview-copy">
          <span className="sample-pill"><span aria-hidden="true">●</span> Sample scan</span>
          <p>Three planted regressions from the fixture repository. Select a ghost to inspect its first bad commit and shrunk counterexample.</p>
        </div>
        <dl className="stats">
          <div><dt>Active ghosts</dt><dd>{active.toString().padStart(2, '0')}</dd></div>
          <div><dt>Banished</dt><dd>{passing.toString().padStart(2, '0')}</dd></div>
          <div><dt>Spec rooms</dt><dd>{specCount.toString().padStart(2, '0')}</dd></div>
        </dl>
      </section>

      {view === 'haunted' ? (
        <HauntedView hauntings={hauntings} selectedId={selected?.id ?? null} onSelect={setSelected} />
      ) : (
        <ListView hauntings={hauntings} selectedId={selected?.id ?? null} onSelect={setSelected} />
      )}

      {selected !== null && <GhostDetail haunting={selected} />}
    </main>
  );
}
