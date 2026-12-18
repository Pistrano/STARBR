import { useState } from 'react';
import { Chip } from '../components/ui';
import { GENRES } from '../data/options';
import { albumChart, chart, news, risingArtists, viralChart, type ChartEntry } from '../game/rankings/world';
import type { GameState } from '../types/game';

const VIEWS = ['Top 50 Brasil', 'Viral Brasil', 'Por gênero', 'Álbuns', 'Em ascensão', 'Notícias'] as const;

export function Rankings({ game }: { game: GameState }) {
  const [view, setView] = useState<(typeof VIEWS)[number]>('Top 50 Brasil');
  const [genre, setGenre] = useState(game.artist.mainGenre);
  const all = chart(game);
  const best = all.findIndex((e) => e.mine);
  const list: ChartEntry[] = view === 'Álbuns' ? albumChart(game)
    : view === 'Viral Brasil' ? viralChart(all)
    : view === 'Por gênero' ? all.filter((e) => e.genre === genre).slice(0, 20)
    : view === 'Top 50 Brasil' ? all.slice(0, 50) : [];

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {VIEWS.map((v) => <Chip key={v} selected={view === v} onClick={() => setView(v)}>{v}</Chip>)}
      </div>
      <p className="text-muted">{best < 0 ? 'Você não tem música em circulação.' : `Sua melhor música está em ${best + 1}º no geral.`}</p>
      {view === 'Por gênero' && (
        <select aria-label="Gênero" value={genre} onChange={(e) => setGenre(e.target.value)} className="rounded-lg border border-line bg-surface px-3 py-2">
          {GENRES.map((g) => <option key={g}>{g}</option>)}
        </select>
      )}
      {view === 'Notícias' && <ul className="space-y-2">{news(game).map((n) => <li key={n} className="rounded-lg bg-surface p-3">{n}</li>)}</ul>}
      {view === 'Em ascensão' && (
        <ul className="divide-y divide-line">
          {risingArtists(game).map((r) => <li key={r.artist} className="flex justify-between gap-3 py-2"><span>{r.artist}, {r.genre}</span><span>+{r.growth}%</span></li>)}
        </ul>
      )}
      {(view === 'Top 50 Brasil' || view === 'Álbuns' || view === 'Viral Brasil' || view === 'Por gênero') && (
        <ol className="space-y-1">
          {list.length === 0 && <li className="text-muted">Nenhuma música nesta lista agora.</li>}
          {list.map((e, i) => (
            <li key={e.id} className={`flex items-center gap-3 rounded-lg px-3 py-2 ${e.mine ? 'bg-purple/30' : ''}`}>
              <span className="w-7 shrink-0 font-display">{i + 1}</span>
              <span className="mr-auto">{e.title}<span className="block text-sm text-muted">{e.artist}</span></span>
              <span className="text-sm">{e.streams.toLocaleString('pt-BR', { notation: 'compact' })}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
