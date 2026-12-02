/**
 * rooms — pure grouping of hauntings into rooms (one spec per room).
 * REQ-DB-03, REQ-DB-05.
 */

import type { Haunting } from '../types.js';

export interface Room {
  spec: string;
  hauntings: Haunting[];
  /** Share of this room's hauntings that are banished (property passes again), 0..1. */
  passShare: number;
}

/** Groups by `spec`, sorts rooms by spec name, preserves every haunting exactly once. */
export function groupIntoRooms(hauntings: Haunting[]): Room[] {
  const bySpec = new Map<string, Haunting[]>();
  for (const h of hauntings) {
    const list = bySpec.get(h.spec) ?? [];
    list.push(h);
    bySpec.set(h.spec, list);
  }
  return [...bySpec.entries()]
    .map(([spec, list]) => ({
      spec,
      hauntings: list,
      passShare: list.length === 0
        ? 0
        : list.filter((h) => h.status === 'banished').length / list.length,
    }))
    .sort((a, b) => a.spec.localeCompare(b.spec));
}

/** Ghost opacity: 0.35 when freshly detected, 1 once failing for 30+ days. */
export function ghostOpacity(detectedAt: string, now: number): number {
  const detected = Date.parse(detectedAt);
  if (Number.isNaN(detected)) return 1;
  const days = Math.max(0, (now - detected) / 86_400_000);
  const t = Math.min(1, days / 30);
  return 0.35 + 0.65 * t;
}
