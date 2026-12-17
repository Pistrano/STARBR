import { EVENTS } from '../../data/events';
import type { Fx } from '../../types/event';
import type { GameState, Stats } from '../../types/game';
import { roll } from '../engine/roll';

const SCALE = [1, 8, 60];
const COOLDOWN = 16;
const percent = (v: number) => Math.min(100, Math.max(0, Math.round(v)));

export function endReason(stats: Stats, debtWeeks: number, limit: number): string | null {
  if (debtWeeks >= limit) return 'As dívidas venceram. Você precisou largar a música para pagar as contas.';
  if (stats.reputation <= 0) return 'Sua reputação desmoronou e ninguém mais quer seu nome no cartaz.';
  if (stats.engagement <= 0) return 'O público seguiu em frente. Seu último post não teve nenhuma resposta.';
  return null;
}

export function applyFx(game: GameState, fx: Fx, label: string): GameState {
  const s = { ...game.stats };
  s.followers = Math.max(0, s.followers + Math.round((s.followers + 500) * (fx.fans ?? 0)));
  s.reputation = percent(s.reputation + (fx.rep ?? 0));
  s.engagement = percent(s.engagement + (fx.eng ?? 0));
  s.industry = percent(s.industry + (fx.ind ?? 0));
  s.national = percent(s.national + (fx.nat ?? 0));
  s.regional = percent(s.regional + (fx.reg ?? 0));
  const amount = (fx.money ?? 0) * SCALE[game.phase];
  const ledger = amount ? [{ week: game.week, label, amount }, ...game.ledger].slice(0, 200) : game.ledger;
  return { ...game, stats: s, money: game.money + amount, ledger };
}

export function pickEvent(game: GameState): string | null {
  if (roll(game.seed, game.week + 1000) > 0.75) return null;
  const pool = EVENTS.filter((e) =>
    (!e.phase || (game.phase >= e.phase[0] && game.phase <= e.phase[1]))
    && (!e.needs || game.flags?.includes(e.needs))
    && (!e.broke || game.money < 0)
    && (!e.once || game.seen?.[e.id] === undefined)
    && (!e.when || e.when(game))
    && game.week - (game.seen?.[e.id] ?? -COOLDOWN) >= COOLDOWN);
  // Histórias abertas por escolhas anteriores têm o triplo de chance.
  const weighted = pool.flatMap((e) => (e.needs ? [e, e, e] : [e]));
  return weighted[Math.floor(roll(game.seed, game.week + 2000) * weighted.length)]?.id ?? null;
}

/** Gastos só são permitidos com saldo, exceto em eventos de crise. */
export function canChoose(game: GameState, fx: Fx, broke?: boolean) {
  return broke || (fx.money ?? 0) >= 0 || game.money >= -(fx.money ?? 0) * SCALE[game.phase];
}

export function resolveEvent(game: GameState, index: number): GameState {
  const event = EVENTS.find((e) => e.id === game.eventId);
  const choice = event?.choices[index];
  if (!event || !choice || !canChoose(game, choice[2], event.broke)) return game;
  const [, outcome, fx, extra] = choice;
  const next = applyFx(game, fx, event.title);
  const queue = game.queue ?? [];
  return {
    ...next,
    eventId: null,
    result: outcome,
    seen: { ...game.seen, [event.id]: game.week },
    // Um novo rumo substitui o anterior do mesmo assunto (ex.: duda_paz tira duda_guerra).
    flags: extra?.flag ? [...(game.flags ?? []).filter((f) => f.split('_')[0] !== extra.flag?.split('_')[0]), extra.flag] : game.flags,
    queue: extra?.later ? [...queue, { ...extra.later, week: game.week + extra.later.weeks }] : queue,
    ended: endReason(next.stats, next.debtWeeks, Infinity),
    updatedAt: new Date().toISOString(),
  };
}
