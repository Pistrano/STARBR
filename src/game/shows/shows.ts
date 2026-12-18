import { PHASES } from '../../data/actions';
import { VENUES, type Venue } from '../../data/venues';
import type { GameState, LedgerEntry, Stats } from '../../types/game';
import { roll } from '../engine/roll';

export const MAX_BOOKINGS = 6;
export const demand = (s: Stats) => Math.round(s.followers * 0.02 + s.regional * 8 + s.national * 25 + 30);
const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

export function blockedReason(game: GameState, v: Venue): string | null {
  const { req } = v, s = game.stats;
  if (game.ended) return 'Carreira encerrada';
  if ((game.agenda?.length ?? 0) + v.dates > MAX_BOOKINGS) return 'Agenda cheia';
  if (req.phase !== undefined && game.phase < req.phase) return `Exige a fase ${PHASES[req.phase]}`;
  if (req.regional && s.regional < req.regional) return `Exige popularidade regional ${req.regional}`;
  if (req.national && s.national < req.national) return `Exige popularidade nacional ${req.national}`;
  if (req.industry && s.industry < req.industry) return `Exige reconhecimento da indústria ${req.industry}`;
  if (game.money < v.cost * v.dates) return 'Dinheiro insuficiente';
  return null;
}

export function bookShow(game: GameState, venueId: string): GameState {
  const v = VENUES.find((x) => x.id === venueId);
  if (!v || blockedReason(game, v)) return game;
  const agenda = game.agenda ?? [];
  const taken = new Set(agenda.map((b) => b.week));
  let start = game.week + v.lead;
  while (Array.from({ length: v.dates }, (_, k) => taken.has(start + k)).some(Boolean)) start++;
  const tour = v.dates > 1 ? crypto.randomUUID() : undefined;
  const first = Math.floor(roll(game.seed, start) * (v.cities?.length ?? 1));
  const bookings = Array.from({ length: v.dates }, (_, k) => ({
    id: crypto.randomUUID(), week: start + k, venue: v.id, tour,
    city: v.cities ? v.cities[(first + k) % v.cities.length] : game.artist.city,
  }));
  const total = v.cost * v.dates;
  return {
    ...game, money: game.money - total,
    agenda: [...agenda, ...bookings].sort((a, b) => a.week - b.week),
    ledger: [{ week: game.week, label: `Reserva: ${v.name}`, amount: -total }, ...game.ledger].slice(0, 200),
    updatedAt: new Date().toISOString(),
  };
}

/** Cancelar não devolve o dinheiro e arranha a reputação. Cancelar turnê cancela todas as datas. */
export function cancelShow(game: GameState, id: string): GameState {
  const target = game.agenda?.find((b) => b.id === id);
  if (!target) return game;
  const agenda = game.agenda?.filter((b) => (target.tour ? b.tour !== target.tour : b.id !== id));
  return { ...game, agenda, stats: { ...game.stats, reputation: Math.max(0, game.stats.reputation - 3) }, updatedAt: new Date().toISOString() };
}

/** Roda os shows marcados para a semana atual. Altera `stats` e devolve receitas e textos. */
export function playShows(game: GameState, stats: Stats) {
  const entries: LedgerEntry[] = [];
  const texts: string[] = [];
  for (const [k, b] of (game.agenda ?? []).filter((x) => x.week === game.week).entries()) {
    const v = VENUES.find((x) => x.id === b.venue);
    if (!v) continue;
    const people = Math.min(v.cap, Math.round(demand(stats) * (0.5 + roll(game.seed, game.week + 5000 + k))));
    const fill = people / v.cap;
    const revenue = Math.round(people * v.ticket * v.cut);
    const boost = v.dates > 1 ? 1.3 : 1;
    entries.push({ week: game.week, label: `Show: ${v.name}, ${b.city}`, amount: revenue });
    stats.followers += Math.round(people * 0.1 * boost);
    stats.industry += v.exposure;
    stats.national += v.dates > 1 ? 2 : 1;
    stats.engagement += (fill >= 0.85 ? 7 : fill < 0.3 ? -3 : 3) - (v.dates > 1 ? 2 : 0);
    stats.reputation += fill >= 0.85 ? 2 : fill < 0.3 ? -v.flop : 0;
    const verdict = fill >= 0.85 ? 'lotou!' : fill < 0.3 ? 'casa vazia' : 'bom público';
    texts.push(`Show em ${b.city}: ${people.toLocaleString('pt-BR')} pessoas (${verdict}), ${brl(revenue)}.`);
  }
  return { entries, texts };
}
