import { Button, Group } from '../components/ui';
import { brl } from '../components/Hud';
import { VENUES } from '../data/venues';
import { blockedReason, bookShow, cancelShow, demand, MAX_BOOKINGS } from '../game/shows/shows';
import type { GameState } from '../types/game';

export function Agenda({ game, onChange }: { game: GameState; onChange: (g: GameState) => void }) {
  const agenda = game.agenda ?? [];
  const expected = demand(game.stats);
  return (
    <section className="space-y-8">
      <Group title={`Compromissos (${agenda.length} de ${MAX_BOOKINGS})`}>
        {agenda.length === 0 && <p className="text-muted">Nada marcado. Reserve um show abaixo.</p>}
        {agenda.map((b) => (
          <div key={b.id} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3">
            <p className="mr-auto">{VENUES.find((v) => v.id === b.venue)?.name}, {b.city}<span className="block text-sm text-muted">Semana {b.week}{b.tour && ' (turnê)'}</span></p>
            <Button variant="ghost" onClick={() => onChange(cancelShow(game, b.id))}>Cancelar</Button>
          </div>
        ))}
        {agenda.length > 0 && <p className="text-sm text-muted">Cancelar não devolve o dinheiro e custa reputação.</p>}
      </Group>
      <Group title="Reservar">
        {VENUES.map((v) => {
          const reason = blockedReason(game, v);
          const risky = expected < v.cap * 0.3;
          return (
            <div key={v.id} className="space-y-2 rounded-xl border border-line bg-surface p-4">
              <p className="font-semibold">{v.name}</p>
              <p className="text-sm text-muted">Capacidade {v.cap.toLocaleString('pt-BR')}, ingresso {brl(v.ticket)}, custo {brl(v.cost * v.dates)}, acontece em cerca de {v.lead} semana(s).</p>
              <p className="text-sm">Procura estimada: cerca de {Math.min(v.cap, expected).toLocaleString('pt-BR')} pessoas{risky && '. Risco de casa vazia'}.</p>
              <Button disabled={Boolean(reason)} onClick={() => onChange(bookShow(game, v.id))}>Reservar</Button>
              {reason && <p className="text-sm text-muted">{reason}.</p>}
            </div>
          );
        })}
      </Group>
    </section>
  );
}
