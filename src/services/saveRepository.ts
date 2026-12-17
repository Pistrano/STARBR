import type { GameState } from '../types/game';

export const SLOT_IDS = [1, 2, 3] as const;
export type SlotId = (typeof SLOT_IDS)[number];

export type Slot =
  | { id: SlotId; status: 'empty' }
  | { id: SlotId; status: 'invalid' }
  | { id: SlotId; status: 'ok'; game: GameState };

/** Contrato assíncrono para trocar o LocalStorage por Supabase sem mexer no jogo. */
export interface SaveRepository {
  list(): Promise<Slot[]>;
  save(id: SlotId, game: GameState): Promise<void>;
  remove(id: SlotId): Promise<void>;
}
