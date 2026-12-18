import { applyFx, endReason, pickEvent } from '../events/engine';
import { FORMATS } from '../../data/music/options';
import { chart } from '../rankings/world';
import { playShows } from '../shows/shows';
import { roll } from './roll';
import { ACTIONS, COMPOSE, LIVING_COST, type Action } from '../../data/actions';
import type { GameState, LedgerEntry, Phase, Stats } from '../../types/game';

export const DEBT_LIMIT = 4;

const percent = (v: number) => Math.min(100, Math.max(0, Math.round(v)));
export const canAfford = (g: GameState, a: Action) => a.cost[g.phase] === 0 || g.money >= a.cost[g.phase];

export function advanceWeek(game: GameState, actionId: string): GameState {
  const action = [...ACTIONS, COMPOSE].find((a) => a.id === actionId);
  if (!action || game.ended || game.result || game.eventId || !canAfford(game, action)) return game;

  const { phase, week } = game;
  const luck = 0.5 + roll(game.seed, week);
  const old = game.stats;
  const stats: Stats = { ...old };
  stats.followers += Math.round((action.growth ? 40 + old.followers * action.growth : 0) * luck);
  stats.engagement -= 3;
  const position = chart(game).findIndex((e) => e.mine) + 1;
  const charted = position > 0 && position <= 50;
  if (charted) { stats.industry += 2; stats.national += position <= 10 ? 3 : 1; }
  const played = playShows(game, stats);
  for (const [key, delta] of Object.entries(action.effects) as [keyof Stats, number][]) stats[key] += delta;
  for (const key of ['national', 'regional', 'industry', 'reputation', 'engagement'] as const) stats[key] = percent(stats[key]);
  stats.listeners = Math.round(old.listeners * 0.8 + stats.followers * 0.1);

  const releases = (game.releases ?? []).map((r) => {
    const streams = Math.round(r.streams * (FORMATS.find((f) => f.id === r.kind)?.decay ?? 0.85));
    return { ...r, streams, total: r.total + streams };
  });
  const plays = releases.reduce((sum, r) => sum + r.streams, 0);
  stats.listeners += Math.round(plays * 0.2);

  const entries: LedgerEntry[] = [
    { week, label: action.label[phase], amount: Math.round(action.income[phase] * luck) },
    { week, label: `Custo: ${action.label[phase]}`, amount: -action.cost[phase] },
    { week, label: 'Royalties', amount: Math.round(stats.listeners * 0.01 + plays * 0.05) },
    { week, label: 'Custo de vida e equipe', amount: -LIVING_COST[phase] },
    ...played.entries,
  ].filter((e) => e.amount !== 0);
  const money = game.money + entries.reduce((sum, e) => sum + e.amount, 0);
  const debtWeeks = money < 0 ? game.debtWeeks + 1 : 0;

  let next: Phase = phase;
  if (phase === 0 && stats.followers >= 5000 && stats.national >= 15) next = 1;
  else if (phase === 1 && stats.followers >= 100000 && stats.national >= 55) next = 2;

  const gained = stats.followers - old.followers;
  const result = `${charted ? `Sua música está em ${position}º no Top 50. ` : ''}${action.outcome} ${gained > 0 ? `Você ganhou ${gained.toLocaleString('pt-BR')} seguidores.` : ''}${
    next !== phase ? ' Sua carreira entrou numa nova fase!' : ''}`;

  let state: GameState = { ...game, week: week + 1, releases, stats, money, debtWeeks, phase: next, result: result + played.texts.map((t) => ` ${t}`).join(''),
    agenda: (game.agenda ?? []).filter((b) => b.week > week),
    ledger: [...entries, ...game.ledger].slice(0, 200), updatedAt: new Date().toISOString() };

  const queue = game.queue ?? [];
  for (const item of queue.filter((q) => q.week <= state.week)) {
    state = applyFx(state, item.fx, 'Consequência');
    state.result += ` ${item.text}`;
  }
  state.queue = queue.filter((q) => q.week > state.week);
  state.ended = endReason(state.stats, debtWeeks, DEBT_LIMIT);
  state.eventId = state.ended ? null : pickEvent(state);
  return state;
}
