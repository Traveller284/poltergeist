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
        <h1>Poltergeist</h1>
        <p className="tagline">Which commit broke the spec&rsquo;s promise?</p>
        <button
          type="button"
          className="view-toggle"
          aria-pressed={view === 'list'}
          onClick={toggleView}
        >
          {view === 'haunted' ? 'Switch to list view' : 'Switch to haunted view'}
        </button>
      </header>

      {view === 'haunted' ? (
        <HauntedView hauntings={hauntings} selectedId={selected?.id ?? null} onSelect={setSelected} />
      ) : (
        <ListView hauntings={hauntings} selectedId={selected?.id ?? null} onSelect={setSelected} />
      )}

      {selected !== null && <GhostDetail haunting={selected} />}
    </main>
  );
}
