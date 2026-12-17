import { useState } from 'react';
import { Play, Plus, Trash2 } from 'lucide-react';
import { Button } from '../components/ui';
import type { Slot, SlotId } from '../services/saveRepository';
import type { GameState } from '../types/game';

interface Props {
  slots: Slot[];
  onNew: (slot: SlotId) => void;
  onLoad: (slot: SlotId, game: GameState) => void;
  onRemove: (slot: SlotId) => void;
}

export function Start({ slots, onNew, onLoad, onRemove }: Props) {
  const [confirming, setConfirming] = useState<SlotId | null>(null);
  const saved = slots.flatMap((s) => (s.status === 'ok' ? [s] : []));
  const last = saved.sort((a, b) => b.game.updatedAt.localeCompare(a.game.updatedAt))[0];

  return (
    <main className="mx-auto grid min-h-screen max-w-5xl items-center gap-10 p-6 md:grid-cols-2">
      <div className="space-y-6">
        <div className="vinyl w-44 aspect-square md:w-80" aria-hidden />
        <h1 className="text-5xl font-extrabold md:text-6xl">STARBR</h1>
        <p className="max-w-sm text-muted">Do primeiro show no bar ao topo das paradas. Cada semana é uma escolha.</p>
        {last && <Button onClick={() => onLoad(last.id, last.game)}><Play size={18} />Continuar como {last.game.artist.stageName}</Button>}
      </div>
      <section className="space-y-3">
        <h2 className="text-lg">Suas carreiras</h2>
        {slots.map((slot) => (
          <div key={slot.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-surface p-4">
            <div className="mr-auto">
              <p className="font-semibold">{slot.status === 'ok' ? slot.game.artist.stageName : slot.status === 'empty' ? `Vaga ${slot.id}` : `Vaga ${slot.id}: save ilegível`}</p>
              {slot.status === 'ok' && <p className="text-sm text-muted">{slot.game.artist.mainGenre}, semana {slot.game.week}</p>}
            </div>
            {slot.status === 'empty' && <Button variant="ghost" onClick={() => onNew(slot.id)}><Plus size={16} />Novo jogo</Button>}
            {slot.status === 'ok' && <Button variant="ghost" onClick={() => onLoad(slot.id, slot.game)}>Carregar</Button>}
            {slot.status !== 'empty' && (
              <Button variant="ghost" aria-label="Apagar carreira"
                onBlur={() => setConfirming(null)}
                onClick={(e) => {
                  e.currentTarget.focus();
                  if (confirming === slot.id) { onRemove(slot.id); setConfirming(null); }
                  else setConfirming(slot.id);
                }}>
                <Trash2 size={16} />{confirming === slot.id && 'Confirmar'}
              </Button>
            )}
          </div>
        ))}
      </section>
    </main>
  );
}
