import { COVERS, PRODUCERS, PROMOS } from '../../data/music/options';
import type { GameState } from '../../types/game';
import type { Plan } from '../../types/music';
import { advanceWeek } from '../engine/advanceWeek';
import { roll } from '../engine/roll';
import { applyFx } from '../events/engine';

const SCALE = [1, 4, 15];
export const RELEASE_GAP = 4;

export const planCost = (g: GameState, p: Plan) =>
  (PRODUCERS[p.producer].cost + COVERS[p.cover].cost + PROMOS[p.promo].cost) * SCALE[g.phase];

export function weeksToRelease(g: GameState) {
  const last = g.releases?.[0];
  return last ? Math.max(0, last.week + RELEASE_GAP - g.week) : 0;
}

/** Compor ocupa a semana inteira. */
export function composeSong(game: GameState, title: string, genre: string): GameState {
  const next = advanceWeek(game, 'compose');
  if (next === game || !title.trim()) return game;
  const bonus = (genre === game.artist.mainGenre ? 6 : 0) + (game.artist.personality === 'Perfeccionista' ? 8 : 0)
    + Math.min(10, (game.releases?.length ?? 0) * 2);
  const quality = Math.min(80, Math.round(30 + roll(game.seed, game.week + 3000) * 36 + bonus));
  const draft = { id: crypto.randomUUID(), title: title.trim(), genre, quality };
  return { ...next, drafts: [draft, ...(game.drafts ?? [])], result: `Você terminou “${draft.title}”. ${next.result}` };
}

export function releaseSingle(game: GameState, draftId: string, plan: Plan): GameState {
  const draft = game.drafts?.find((d) => d.id === draftId);
  const cost = planCost(game, plan);
  if (!draft || game.ended || game.result || game.eventId || weeksToRelease(game) > 0 || (cost > 0 && game.money < cost)) return game;

  const producer = PRODUCERS[plan.producer], cover = COVERS[plan.cover], promo = PROMOS[plan.promo];
  const quality = Math.min(100, draft.quality + producer.quality);
  const luck = roll(game.seed, game.week + 4000);
  const hit = luck > 0.88 && quality >= 70;
  const reach = Math.round((game.stats.followers + 500) * (quality / 100) ** 2 * cover.reach * promo.reach * (0.5 + luck) * (hit ? 3 : 1));
  const streams = reach * 4;

  const next = applyFx(game, {
    rep: cover.rep, eng: cover.eng + Math.round(quality / 10), ind: producer.ind + promo.ind,
    reg: promo.reg, nat: hit ? 10 : quality >= 70 ? 3 : 1,
  }, draft.title);
  const followers = next.stats.followers + Math.round(reach * 0.3);
  const review = hit ? 'Estourou! A faixa saiu da sua bolha.' : quality >= 70 ? 'A recepção foi muito boa.'
    : quality >= 50 ? 'Teve uma recepção honesta, sem alarde.' : 'O lançamento passou quase em branco.';

  return {
    ...next,
    money: next.money - cost,
    ledger: cost ? [{ week: game.week, label: `Lançamento: ${draft.title}`, amount: -cost }, ...next.ledger].slice(0, 200) : next.ledger,
    stats: { ...next.stats, followers, listeners: next.stats.listeners + Math.round(streams * 0.2) },
    drafts: game.drafts?.filter((d) => d.id !== draftId),
    releases: [{ ...draft, quality, producer: producer.name, cover: cover.art, week: game.week, streams, total: streams }, ...(game.releases ?? [])],
    result: `“${draft.title}” está no ar. ${review} Primeira semana: ${streams.toLocaleString('pt-BR')} plays.`,
    updatedAt: new Date().toISOString(),
  };
}
