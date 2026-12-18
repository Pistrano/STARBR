import { GENRES } from '../../data/options';
import { RIVALS, TITLE_END, TITLE_START } from '../../data/world/rivals';
import type { GameState } from '../../types/game';
import { roll } from '../engine/roll';

export interface ChartEntry { id: string; title: string; artist: string; genre: string; streams: number; age: number; viral: number; mine: boolean }

/** O mundo é calculado só a partir da semente e da semana: não ocupa espaço no save. */
const power = (i: number) => 15000 * 1.2 ** i;
const momentum = (seed: number, i: number, week: number) => 1 + 0.5 * Math.sin(week / 13 + roll(seed, i + 500) * 6.28);
const genreOf = (seed: number, i: number) => GENRES[Math.floor(roll(seed, i + 900) * GENRES.length)];

function rivalSongs(seed: number, week: number): ChartEntry[] {
  return RIVALS.flatMap((artist, i) => {
    const period = 6 + Math.floor(roll(seed, i + 100) * 7);
    const offset = Math.floor(roll(seed, i + 300) * period);
    const songs: ChartEntry[] = [];
    for (let w = week; w > week - 24; w--) {
      if ((((w + offset) % period) + period) % period !== 0) continue;
      const n = w * 100 + i;
      const pick = (list: string[], k: number) => list[Math.floor(roll(seed, n * 7 + k) * list.length)];
      const quality = 0.4 + roll(seed, n * 7 + 3) * 1.2;
      const age = week - w;
      songs.push({
        id: `${i}:${w}`, title: `${pick(TITLE_START, 1)} ${pick(TITLE_END, 2)}`, artist, genre: genreOf(seed, i), age,
        streams: Math.round(power(i) * momentum(seed, i, w) * quality * 0.88 ** age), viral: quality, mine: false,
      });
    }
    return songs;
  });
}

export function chart(game: GameState): ChartEntry[] {
  const mine: ChartEntry[] = (game.releases ?? []).filter((r) => r.streams > 0).map((r) => ({
    id: r.id, title: r.tracks?.[0] ?? r.title, artist: game.artist.stageName, genre: r.genre, streams: r.kind && r.kind !== 'single' ? Math.round(r.streams * 0.35) : r.streams, age: game.week - r.week,
    viral: r.streams / (game.stats.followers * 2 + 2000), mine: true,
  }));
  return [...rivalSongs(game.seed, game.week), ...mine].sort((a, b) => b.streams - a.streams);
}

export const viralChart = (entries: ChartEntry[]) =>
  entries.filter((e) => e.age <= 3).sort((a, b) => b.viral - a.viral).slice(0, 20);

export const risingArtists = (game: GameState) =>
  RIVALS.map((artist, i) => ({
    artist, genre: genreOf(game.seed, i),
    growth: Math.round((momentum(game.seed, i, game.week) / momentum(game.seed, i, game.week - 4) - 1) * 100),
  })).filter((r) => r.growth > 0).sort((a, b) => b.growth - a.growth).slice(0, 10);

export function news(game: GameState): string[] {
  const entries = chart(game);
  const top = entries[0];
  return [
    ...(top ? [`${top.artist} lidera o Top 50 com “${top.title}”.`] : []),
    ...entries.filter((e) => !e.mine && e.age === 0).slice(0, 4).map((e) => `${e.artist} lançou “${e.title}” (${e.genre}).`),
  ];
}

export function albumChart(game: GameState): ChartEntry[] {
  const { seed, week } = game;
  const rivals = RIVALS.flatMap((artist, i) => {
    const period = 30 + Math.floor(roll(seed, i + 700) * 25);
    const offset = Math.floor(roll(seed, i + 800) * period);
    const albums: ChartEntry[] = [];
    for (let w = week; w > week - 40; w--) {
      if ((((w + offset) % period) + period) % period !== 0) continue;
      const n = w * 100 + i;
      const pick = (list: string[], k: number) => list[Math.floor(roll(seed, n * 11 + k) * list.length)];
      albums.push({ id: `a${i}:${w}`, title: `${pick(TITLE_START, 1)} ${pick(TITLE_END, 2)}`, artist, genre: genreOf(seed, i), age: week - w, viral: 0, mine: false,
        streams: Math.round(power(i) * 3 * (0.4 + roll(seed, n * 11 + 3) * 1.2) * 0.93 ** (week - w)) });
    }
    return albums;
  });
  const mine: ChartEntry[] = (game.releases ?? []).filter((r) => r.kind && r.kind !== 'single' && r.streams > 0).map((r) => ({
    id: r.id, title: r.title, artist: game.artist.stageName, genre: r.genre, streams: r.streams, age: week - r.week, viral: 0, mine: true,
  }));
  return [...rivals, ...mine].sort((a, b) => b.streams - a.streams).slice(0, 20);
}
