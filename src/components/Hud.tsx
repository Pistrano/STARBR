import { PHASES } from '../data/actions';
import type { GameState } from '../types/game';

export const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
export const num = (v: number) => v.toLocaleString('pt-BR', { notation: 'compact' });

export function diff(a: GameState, b: GameState): string[] {
  const rows: [string, number, (v: number) => string][] = [
    ['dinheiro', b.money - a.money, brl],
    ['seguidores', b.stats.followers - a.stats.followers, num],
    ['reputação', b.stats.reputation - a.stats.reputation, num],
    ['engajamento', b.stats.engagement - a.stats.engagement, num],
    ['indústria', b.stats.industry - a.stats.industry, num],
    ['popularidade', b.stats.national - a.stats.national, num],
  ];
  return rows.filter(([, v]) => v !== 0).map(([label, v, format]) => `${v > 0 ? '+' : ''}${format(v)} ${label}`);
}

export function Hud({ game }: { game: GameState }) {
  const week = game.week - 1;
  const months = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  return (
    <header className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-extrabold">{game.artist.stageName}</h1>
        <p className="text-muted">{PHASES[game.phase]}, semana {(week % 4) + 1} de {months[Math.floor(week / 4) % 12]}, ano {Math.floor(week / 48) + 1}</p>
      </div>
      <p className="flex gap-5 font-semibold"><span>{brl(game.money)}</span><span>{num(game.stats.followers)} seguidores</span></p>
      <div className="grid grid-cols-2 gap-4 text-sm">
        {([['Reputação', game.stats.reputation], ['Engajamento', game.stats.engagement]] as const).map(([label, v]) => (
          <div key={label}>{label} {v}
            <div className="mt-1 h-2 rounded-full bg-line"><div className="h-2 rounded-full transition-all" style={{ width: `${v}%`, background: v < 20 ? '#d92d74' : 'var(--accent)' }} /></div>
          </div>
        ))}
      </div>
    </header>
  );
}
