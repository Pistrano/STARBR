import { useState } from 'react';
import { Button, Chip, Group } from '../components/ui';
import { COVERS, FORMATS, PRODUCERS, PROMOS } from '../data/music/options';
import { composeSong, planCost, releaseProject, weeksToRelease } from '../game/music/music';
import type { GameState } from '../types/game';
import type { Plan } from '../types/music';

export function Music({ game, onDone }: { game: GameState; onDone: (g: GameState) => void }) {
  const genres = [game.artist.mainGenre, ...game.artist.sideGenres];
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState(game.artist.mainGenre);
  const [formatId, setFormatId] = useState('single');
  const [picked, setPicked] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [plan, setPlan] = useState<Plan>({ producer: 0, cover: 0, promo: 0 });
  const f = FORMATS.find((x) => x.id === formatId) ?? FORMATS[0];
  const busy = Boolean(game.ended || game.result || game.eventId);
  const wait = weeksToRelease(game, formatId);
  const cost = planCost(game, plan, formatId);
  const ready = picked.length === f.tracks && (f.tracks === 1 || name.trim() !== '');

  const toggle = (id: string) => setPicked((p) => f.tracks === 1 ? [id] : p.includes(id) ? p.filter((x) => x !== id) : p.length < f.tracks ? [...p, id] : p);
  const pick = (label: string, key: keyof Plan, items: { name: string }[]) => (
    <Group title={label}>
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

      <div className="space-y-5 rounded-2xl border border-line bg-surface p-5">
        <h2 className="text-lg">Lançar</h2>
        <div className="flex flex-wrap gap-2">
          {FORMATS.map((x) => <Chip key={x.id} selected={formatId === x.id} onClick={() => { setFormatId(x.id); setPicked([]); }}>{x.name}</Chip>)}
        </div>
        <Group title={`Escolha ${f.tracks} música(s) da gaveta (${picked.length} de ${f.tracks})`}>
          {!game.drafts?.length && <p className="text-muted">A gaveta está vazia. Componha primeiro.</p>}
          <div className="flex flex-wrap gap-2">
            {game.drafts?.map((d) => (
              <Chip key={d.id} selected={picked.includes(d.id)} disabled={f.tracks > 1 && !picked.includes(d.id) && picked.length >= f.tracks} onClick={() => toggle(d.id)}>
                {d.title} ({d.genre}, nota {d.quality})
              </Chip>
            ))}
          </div>
        </Group>
        {f.tracks > 1 && <input aria-label="Nome do projeto" placeholder={`Nome do ${f.id === 'ep' ? 'EP' : 'álbum'}`} maxLength={50} value={name}
          onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-line bg-bg px-3 py-2" />}
        {pick('Produtor', 'producer', PRODUCERS)}
        {pick('Capa', 'cover', COVERS)}
        <div className="h-32 w-32 rounded-lg" style={{ background: COVERS[plan.cover].art }} aria-hidden />
        {pick('Divulgação', 'promo', PROMOS)}
        <p>Custo total: R$ {cost.toLocaleString('pt-BR')}</p>
        {wait > 0 && <p className="text-muted">Próximo lançamento deste tipo em {wait} semana(s).</p>}
        <Button disabled={busy || wait > 0 || !ready || (cost > 0 && game.money < cost)}
          onClick={() => { onDone(releaseProject(game, picked, plan, formatId, name)); setPicked([]); setName(''); }}>Lançar</Button>
      </div>

      <Group title="Discografia">
        {!game.releases?.length && <p className="text-muted">Nada lançado ainda.</p>}
        {game.releases?.map((r) => (
          <div key={r.id} className="flex items-center gap-3">
            <div className="h-14 w-14 shrink-0 rounded-md" style={{ background: r.cover }} aria-hidden />
            <p>{r.title}{r.tracks && r.tracks.length > 1 && ` (${r.tracks.length} faixas)`}
              <span className="block text-sm text-muted">{r.total.toLocaleString('pt-BR')} plays, {r.streams.toLocaleString('pt-BR')} na última semana. Produção: {r.producer}</span></p>
          </div>
        ))}
      </Group>
    </section>
  );
}
