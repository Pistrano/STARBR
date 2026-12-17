import { useState } from 'react';
import { Button, Chip, Group } from '../components/ui';
import { COVERS, PRODUCERS, PROMOS } from '../data/music/options';
import { composeSong, planCost, releaseSingle, weeksToRelease } from '../game/music/music';
import type { GameState } from '../types/game';
import type { Plan } from '../types/music';

export function Music({ game, onDone }: { game: GameState; onDone: (g: GameState) => void }) {
  const genres = [game.artist.mainGenre, ...game.artist.sideGenres];
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState(game.artist.mainGenre);
  const [draftId, setDraftId] = useState('');
  const [plan, setPlan] = useState<Plan>({ producer: 0, cover: 0, promo: 0 });
  const busy = Boolean(game.ended || game.result || game.eventId);
  const wait = weeksToRelease(game);
  const cost = planCost(game, plan);
  const draft = game.drafts?.find((d) => d.id === draftId);

  const pick = (title: string, key: keyof Plan, items: { name: string }[]) => (
    <Group title={title}>
      <div className="flex flex-wrap gap-2">
        {items.map((o, i) => <Chip key={o.name} selected={plan[key] === i} onClick={() => setPlan({ ...plan, [key]: i })}>{o.name}</Chip>)}
      </div>
    </Group>
  );

  return (
    <section className="space-y-8">
      {busy && <p className="text-muted">Resolva a cena na aba Semana antes de compor ou lançar.</p>}
      <Group title="Compor uma música (usa a semana)">
        <input aria-label="Título da música" placeholder="Título da música" maxLength={50} value={title} onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-lg border border-line bg-surface px-3 py-2" />
        <div className="flex flex-wrap gap-2">{genres.map((g) => <Chip key={g} selected={genre === g} onClick={() => setGenre(g)}>{g}</Chip>)}</div>
        <Button disabled={busy || !title.trim()} onClick={() => { onDone(composeSong(game, title, genre)); setTitle(''); }}>Compor</Button>
      </Group>

      <Group title="Músicas na gaveta">
        {!game.drafts?.length && <p className="text-muted">Nada ainda. Componha a primeira.</p>}
        <div className="flex flex-wrap gap-2">
          {game.drafts?.map((d) => <Chip key={d.id} selected={draftId === d.id} onClick={() => setDraftId(d.id)}>{d.title} ({d.genre}, nota {d.quality})</Chip>)}
        </div>
      </Group>

      {draft && (
        <div className="space-y-5 rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-lg">Lançar {draft.title}</h2>
          {pick('Produtor', 'producer', PRODUCERS)}
          {pick('Capa', 'cover', COVERS)}
          <div className="h-32 w-32 rounded-lg" style={{ background: COVERS[plan.cover].art }} aria-hidden />
          {pick('Divulgação', 'promo', PROMOS)}
          <p>Custo total: R$ {cost.toLocaleString('pt-BR')}</p>
          {wait > 0 && <p className="text-muted">Próximo lançamento em {wait} semana(s).</p>}
          <Button disabled={busy || wait > 0 || (cost > 0 && game.money < cost)} onClick={() => onDone(releaseSingle(game, draft.id, plan))}>Lançar single</Button>
        </div>
      )}

      <Group title="Discografia">
        {!game.releases?.length && <p className="text-muted">Nenhum single lançado.</p>}
        {game.releases?.map((r) => (
          <div key={r.id} className="flex items-center gap-3">
            <div className="h-14 w-14 shrink-0 rounded-md" style={{ background: r.cover }} aria-hidden />
            <p>{r.title}<span className="block text-sm text-muted">{r.total.toLocaleString('pt-BR')} plays, {r.streams.toLocaleString('pt-BR')} na última semana. Produção: {r.producer}</span></p>
          </div>
        ))}
      </Group>
    </section>
  );
}
