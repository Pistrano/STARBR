import { createGame } from '../game/engine/createGame';
import type { GameState } from '../types/game';
import { SLOT_IDS, type SaveRepository, type Slot, type SlotId } from './saveRepository';

const key = (id: SlotId) => `starbr:slot:${id}`;

function isGameState(value: unknown): value is GameState {
  if (typeof value !== 'object' || value === null) return false;
  const g = value as Partial<GameState>;
  return g.version === 2 && typeof g.money === 'number' && typeof g.stats?.followers === 'number' && Array.isArray(g.ledger) && typeof g.week === 'number' && typeof g.updatedAt === 'string'
    && typeof g.artist?.stageName === 'string' && Array.isArray(g.artist.sideGenres);
}

/** Saves da Etapa 1 (versão 1) ganham os números iniciais da origem. */
function migrate(value: unknown): unknown {
  const old = value as { version?: number; id?: string; seed?: number; createdAt?: string; updatedAt?: string; artist?: GameState['artist'] } | null;
  if (old?.version !== 1 || !old.artist) return value;
  const { id, seed, createdAt, updatedAt, artist } = old;
  return { ...createGame(artist), id, seed, createdAt, updatedAt };
}

function read(id: SlotId): Slot {
  try {
    const raw = localStorage.getItem(key(id));
    if (raw === null) return { id, status: 'empty' };
    const game = migrate(JSON.parse(raw));
    return isGameState(game) ? { id, status: 'ok', game } : { id, status: 'invalid' };
  } catch {
    return { id, status: 'invalid' };
  }
}

export const localSaveRepository: SaveRepository = {
  async list() { return SLOT_IDS.map(read); },
  async save(id, game) { localStorage.setItem(key(id), JSON.stringify(game)); },
  async remove(id) { localStorage.removeItem(key(id)); },
};
