import { useCallback, useEffect, useState } from 'react';
import { localSaveRepository as repo } from '../services/localSaveRepository';
import type { Slot, SlotId } from '../services/saveRepository';
import type { GameState } from '../types/game';

export function useGame() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [game, setGame] = useState<GameState | null>(null);
  const [error, setError] = useState('');
  const [active, setActive] = useState<SlotId | null>(null);

  const refresh = useCallback(async () => setSlots(await repo.list()), []);
  useEffect(() => { void refresh(); }, [refresh]);

  /** Ponto único de salvamento automático: toda mudança de partida passa aqui. */
  async function commit(slot: SlotId, next: GameState) {
    setActive(slot);
    setGame(next);
    try {
      await repo.save(slot, next);
      setError('');
    } catch {
      setError('Não foi possível salvar. Libere espaço ou permita o armazenamento no navegador.');
    }
    await refresh();
  }

  async function remove(slot: SlotId) {
    try { await repo.remove(slot); setError(''); }
    catch { setError('Não foi possível apagar a carreira.'); }
    await refresh();
  }

  const open = (slot: SlotId, saved: GameState) => { setActive(slot); setGame(saved); };
  const play = (next: GameState) => { if (active) void commit(active, next); };

  return { slots, game, error, commit, remove, open, play, close: () => setGame(null) };
}
