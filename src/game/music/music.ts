import { COVERS, FORMATS, PRODUCERS, PROMOS } from '../../data/music/options';
import type { GameState } from '../../types/game';
import type { Draft, Plan } from '../../types/music';
import { advanceWeek } from '../engine/advanceWeek';
import { roll } from '../engine/roll';
import { applyFx } from '../events/engine';

const SCALE = [1, 4, 15];
const format = (id: string) => FORMATS.find((f) => f.id === id) ?? FORMATS[0];

export const planCost = (g: GameState, p: Plan, formatId: string) =>
  Math.round((PRODUCERS[p.producer].cost + COVERS[p.cover].cost + PROMOS[p.promo].cost) * SCALE[g.phase] * format(formatId).costMult);

export function weeksToRelease(g: GameState, formatId: string) {
  const last = g.releases?.[0];
  return last ? Math.max(0, last.week + format(formatId).gap - g.week) : 0;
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

export function releaseProject(game: GameState, ids: string[], plan: Plan, formatId: string, name: string): GameState {
  const f = format(formatId);
  const drafts = ids.map((id) => game.drafts?.find((d) => d.id === id)).filter((d): d is Draft => Boolean(d));
  const title = f.tracks === 1 ? drafts[0]?.title : name.trim();
  const cost = planCost(game, plan, formatId);
  if (!title || drafts.length !== f.tracks || new Set(ids).size !== f.tracks) return game;
  if (game.ended || game.result || game.eventId || weeksToRelease(game, formatId) > 0 || (cost > 0 && game.money < cost)) return game;

  const producer = PRODUCERS[plan.producer], cover = COVERS[plan.cover], promo = PROMOS[plan.promo];
  const cohesive = new Set(drafts.map((d) => d.genre)).size === 1 && f.tracks > 1;
  const average = drafts.reduce((sum, d) => sum + d.quality, 0) / drafts.length;
  const quality = Math.min(100, Math.round(average + producer.quality + (cohesive ? 3 : 0)));
  const luck = roll(game.seed, game.week + 4000);
  const hit = luck > 0.88 && quality >= 70;
  const reach = Math.round((game.stats.followers + 500) * (quality / 100) ** 2 * cover.reach * promo.reach * f.size * (0.5 + luck) * (hit ? 3 : 1));
  const streams = reach * 4;

  const next = applyFx(game, {
    rep: cover.rep, eng: cover.eng + Math.round(quality / 10), ind: producer.ind + promo.ind + (f.tracks > 1 ? 2 : 0),
    reg: promo.reg, nat: (hit ? 10 : quality >= 70 ? 3 : 1) + (f.tracks > 1 ? 2 : 0),
  }, title);
  const followers = next.stats.followers + Math.round(reach * 0.3);
  const review = hit ? 'Estourou! O projeto saiu da sua bolha.' : quality >= 70 ? 'A recepção foi muito boa.'
    : quality >= 50 ? 'Teve uma recepção honesta, sem alarde.' : 'O lançamento passou quase em branco.';
  const label = f.tracks === 1 ? 'single' : f.id === 'ep' ? 'EP' : 'álbum';

  return {
    ...next,
    money: next.money - cost,
    ledger: cost ? [{ week: game.week, label: `Lançamento: ${title}`, amount: -cost }, ...next.ledger].slice(0, 200) : next.ledger,
    stats: { ...next.stats, followers, listeners: next.stats.listeners + Math.round(streams * 0.2) },
    drafts: game.drafts?.filter((d) => !ids.includes(d.id)),
    releases: [{ id: crypto.randomUUID(), title, genre: drafts[0].genre, quality, producer: producer.name, cover: cover.art, week: game.week,
      streams, total: streams, kind: f.id, tracks: drafts.map((d) => d.title) }, ...(game.releases ?? [])],
    result: `O ${label} “${title}” está no ar. ${review} Primeira semana: ${streams.toLocaleString('pt-BR')} plays.`,
    updatedAt: new Date().toISOString(),
  };
}
