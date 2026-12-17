import { Button } from '../components/ui';
import type { GameState } from '../types/game';

export function Profile({ game, onExit }: { game: GameState; onExit: () => void }) {
  const a = game.artist;
  const rows: [string, string][] = [
    ['Nome verdadeiro', a.realName ?? 'Não informado'],
    ['Cidade', a.city],
    ['Idade', `${a.age} anos`],
    ['Gênero principal', a.mainGenre],
    ['Gêneros secundários', a.sideGenres.join(', ') || 'Nenhum'],
    ['Personalidade', a.personality],
    ['Estilo visual', a.visualStyle],
    ['Origem', a.origin],
    ['Duda Vaz', game.flags?.includes('duda_guerra') ? 'Rivalidade aberta' : game.flags?.includes('duda_paz') ? 'Aliança' : 'Sem relação definida'],
    ['Gravadora', game.flags?.includes('vertice') ? 'Vértice Records' : 'Independente'],
    ['Empresário', game.flags?.includes('empresario') ? 'Contratado' : 'Nenhum'],
  ];
  return (
    <section className="space-y-6">
      <h1 className="text-4xl font-extrabold break-words">{a.stageName}</h1>
      <p className="text-muted">Semana {game.week}. Carreira salva neste navegador.</p>
      <dl className="divide-y divide-line rounded-xl border border-line bg-surface px-4">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]"><dt className="text-muted">{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      <Button variant="ghost" onClick={onExit}>Voltar ao início</Button>
    </section>
  );
}
