import { ORIGIN_TRAITS } from '../../data/origins';
import type { Artist, GameState, Stats } from '../../types/game';

const BASE: Stats = { followers: 300, listeners: 80, national: 0, regional: 3, industry: 0, reputation: 50, engagement: 50 };

export function createGame(artist: Artist): GameState {
  const now = new Date().toISOString();
  const origin = ORIGIN_TRAITS[artist.origin];
  return {
    version: 2,
    id: crypto.randomUUID(),
    seed: crypto.getRandomValues(new Uint32Array(1))[0],
    week: 1,
    artist,
    stats: { ...BASE, ...origin?.stats },
    money: origin?.money ?? 800,
    phase: 0,
    debtWeeks: 0,
    ledger: [],
    result: null,
    ended: null,
    createdAt: now,
    updatedAt: now,
  };
}
