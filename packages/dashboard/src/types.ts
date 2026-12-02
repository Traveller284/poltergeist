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
  return value.every((item) => {
    if (!isRecord(item) || !isRecord(item.firstBadCommit)) return false;
    const commit = item.firstBadCommit;
    return (
      typeof item.id === 'string' &&
      typeof item.spec === 'string' &&
      typeof item.propertyId === 'string' &&
      (item.status === 'haunting' || item.status === 'banished') &&
      typeof commit.sha === 'string' &&
      typeof commit.author === 'string' &&
      typeof commit.email === 'string' &&
      typeof commit.date === 'string' &&
      typeof commit.message === 'string' &&
      typeof item.lastWords === 'string' &&
      typeof item.counterexample === 'string' &&
      Number.isInteger(item.shrunkTimes) &&
      (item.shrunkTimes as number) >= 0 &&
      typeof item.detectedAt === 'string' &&
      (item.banishedAt === null || typeof item.banishedAt === 'string')
    );
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
