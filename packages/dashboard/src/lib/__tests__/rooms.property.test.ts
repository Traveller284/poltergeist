import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { groupIntoRooms, ghostOpacity } from '../rooms.js';
import type { Haunting } from '../../types.js';

const SEED = 20241031;

const arbitraryHauntingCore = fc.record({
  spec: fc.string({ minLength: 1, maxLength: 12 }).filter((s) => /[a-z]/i.test(s)),
  propertyId: fc.string({ minLength: 1, maxLength: 20 }),
  status: fc.constantFrom('haunting' as const, 'banished' as const),
});

function makeHaunting(core: { spec: string; propertyId: string; status: 'haunting' | 'banished'; }, i: number): Haunting {
  return {
    id: `id-${i}-${core.spec}-${core.propertyId}`,
    ...core,
    firstBadCommit: {
      sha: 'a'.repeat(40),
      author: 'a',
      email: 'a@b.c',
      date: '2024-10-31T00:00:00Z',
      message: 'm',
    },
    lastWords: '',
    counterexample: '',
    shrunkTimes: 0,
    detectedAt: '2026-01-01T00:00:00Z',
    banishedAt: core.status === 'banished' ? '2026-01-02T00:00:00Z' : null,
  };
}

describe('[REQ-DB-03] groupIntoRooms', () => {
  it('preserves every haunting exactly once across rooms (property)', () => {
    fc.assert(
      fc.property(
        fc.array(arbitraryHauntingCore, { maxLength: 30 }),
        (cores) => {
          const hauntings = cores.map(makeHaunting);
        const rooms = groupIntoRooms(hauntings);
        const seen = new Map<string, number>();
        for (const room of rooms) {
          for (const h of room.hauntings) {
            seen.set(h.id, (seen.get(h.id) ?? 0) + 1);
            // every haunting sits in the room named by its spec
            expect(room.spec).toBe(h.spec);
          }
        }
        const inputIds = new Set(hauntings.map((h) => h.id));
        const seenIds = new Set(seen.keys());
        expect(seenIds).toEqual(inputIds);
        for (const [id, count] of seen) expect(count).toBe(1);
        expect(rooms.reduce((n, r) => n + r.hauntings.length, 0)).toBe(hauntings.length);
      }),
      { seed: SEED, numRuns: 200 },
    );
  });

  it('orders rooms by spec name', () => {
    const hs = ['zeta', 'alpha', 'mid'].map((spec, i): Haunting => ({
      ...arbitraryBase,
      id: `id-${i}`,
      spec,
    }));
    expect(groupIntoRooms(hs).map((r) => r.spec)).toEqual(['alpha', 'mid', 'zeta']);
  });

  it('computes passShare as the banished share', () => {
    const hs: Haunting[] = [
      { ...arbitraryBase, id: 'a', spec: 's', status: 'haunting' },
      { ...arbitraryBase, id: 'b', spec: 's', status: 'banished' },
      { ...arbitraryBase, id: 'c', spec: 's', status: 'banished' },
    ];
    expect(groupIntoRooms(hs)[0]?.passShare).toBeCloseTo(2 / 3);
  });
});

describe('[REQ-DB-05] ghostOpacity', () => {
  it('is low when fresh and 1 when failing 30+ days', () => {
    const now = Date.parse('2026-12-02T00:00:00Z');
    expect(ghostOpacity('2026-12-02T00:00:00Z', now)).toBeCloseTo(0.35);
    expect(ghostOpacity('2026-11-02T00:00:00Z', now)).toBeCloseTo(0.35 + 0.65 * (30 / 30));
    expect(ghostOpacity('2026-10-01T00:00:00Z', now)).toBe(1);
    expect(ghostOpacity('nonsense', now)).toBe(1);
  });
});

const arbitraryBase: Haunting = {
  id: 'base',
  spec: 's',
  propertyId: 'p',
  status: 'haunting',
  firstBadCommit: {
    sha: 'a'.repeat(40),
    author: 'a',
    email: 'a@b.c',
    date: '2024-10-31T00:00:00Z',
    message: 'm',
  },
  lastWords: '',
  counterexample: '',
  shrunkTimes: 0,
  detectedAt: '2026-01-01T00:00:00Z',
  banishedAt: null,
};
