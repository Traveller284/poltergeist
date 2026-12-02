// REQ-DB-02 — view-model mirroring the store JSON written by `poltergeist scan`.

export type HauntingStatus = 'haunting' | 'banished';

export interface FirstBadCommit {
  sha: string;
  author: string;
  email: string;
  date: string;
  message: string;
}

export interface Haunting {
  id: string;
  spec: string;
  propertyId: string;
  status: HauntingStatus;
  firstBadCommit: FirstBadCommit;
  lastWords: string;
  counterexample: string;
  shrunkTimes: number;
  detectedAt: string;
  banishedAt: string | null;
}

export function isHauntingArray(value: unknown): value is Haunting[] {
  if (!Array.isArray(value)) return false;
  return value.every(
    (h) =>
      typeof h === 'object' &&
      h !== null &&
      typeof (h as Haunting).id === 'string' &&
      typeof (h as Haunting).spec === 'string' &&
      typeof (h as Haunting).propertyId === 'string' &&
      ((h as Haunting).status === 'haunting' || (h as Haunting).status === 'banished') &&
      typeof (h as Haunting).firstBadCommit === 'object' &&
      (h as Haunting).firstBadCommit !== null &&
      typeof (h as Haunting).firstBadCommit.sha === 'string',
  );
}
