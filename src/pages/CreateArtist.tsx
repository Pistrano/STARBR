import { useState } from 'react';
import { Button, Chip, Group } from '../components/ui';
import { CITIES, GENRES, MAX_AGE, MAX_SIDE_GENRES, MIN_AGE, ORIGINS, PERSONALITIES, STYLES } from '../data/options';
import { ORIGIN_TRAITS } from '../data/origins';
import type { Artist } from '../types/game';

const input = 'w-full rounded-lg border border-line bg-surface px-3 py-2';

function Choice({ title, options, value, onChange }: { title: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <Group title={title}>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => <Chip key={o} selected={value === o} onClick={() => onChange(o)}>{o}</Chip>)}
      </div>
    </Group>
  );
}

export function CreateArtist({ onCreate, onBack }: { onCreate: (a: Artist) => void; onBack: () => void }) {
  const [form, setForm] = useState({ stageName: '', realName: '', city: '', age: '20', mainGenre: '', personality: '', visualStyle: '', origin: '' });
  const [side, setSide] = useState<string[]>([]);
  const set = (field: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [field]: value }));
  const age = Number(form.age);
  const validAge = Number.isInteger(age) && age >= MIN_AGE && age <= MAX_AGE;
  const complete = validAge && [form.stageName, form.city, form.mainGenre, form.personality, form.visualStyle, form.origin].every((v) => v.trim());

  function submit() {
    if (!complete) return;
    onCreate({ ...form, stageName: form.stageName.trim(), city: form.city.trim(), realName: form.realName.trim() || undefined, age, sideGenres: side });
  }

  return (
    <main className="mx-auto max-w-2xl space-y-8 p-6">
      <h1 className="text-3xl font-extrabold">Quem vai subir ao palco?</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>Nome artístico<input className={input} maxLength={30} value={form.stageName} onChange={(e) => set('stageName')(e.target.value)} /></label>
        <label>Nome verdadeiro (opcional)<input className={input} maxLength={60} value={form.realName} onChange={(e) => set('realName')(e.target.value)} /></label>
        <label>Cidade de origem<input className={input} maxLength={40} list="cities" value={form.city} onChange={(e) => set('city')(e.target.value)} /></label>
        <label>Idade ({MIN_AGE} a {MAX_AGE})<input className={input} type="number" min={MIN_AGE} max={MAX_AGE} value={form.age} onChange={(e) => set('age')(e.target.value)} /></label>
        <datalist id="cities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
      </div>
      <Choice title="Gênero principal" options={GENRES} value={form.mainGenre}
        onChange={(g) => { set('mainGenre')(g); setSide((s) => s.filter((x) => x !== g)); }} />
      <Group title={`Gêneros secundários (até ${MAX_SIDE_GENRES})`}>
        <div className="flex flex-wrap gap-2">
          {GENRES.filter((g) => g !== form.mainGenre).map((g) => (
            <Chip key={g} selected={side.includes(g)} disabled={!side.includes(g) && side.length >= MAX_SIDE_GENRES}
              onClick={() => setSide((s) => (s.includes(g) ? s.filter((x) => x !== g) : [...s, g]))}>{g}</Chip>
          ))}
        </div>
      </Group>
      <Choice title="Personalidade" options={PERSONALITIES} value={form.personality} onChange={set('personality')} />
      <Choice title="Estilo visual" options={STYLES} value={form.visualStyle} onChange={set('visualStyle')} />
      <Choice title="História de origem" options={ORIGINS} value={form.origin} onChange={set('origin')} />
      {ORIGIN_TRAITS[form.origin] && (
        <p className="text-sm text-muted">Vantagem: {ORIGIN_TRAITS[form.origin].perk}. Fraqueza: {ORIGIN_TRAITS[form.origin].flaw}.</p>
      )}
      <div className="flex gap-3">
        <Button variant="ghost" onClick={onBack}>Voltar</Button>
        <Button onClick={submit} disabled={!complete}>Começar carreira</Button>
      </div>
      {!complete && <p className="text-sm text-muted">Preencha todos os campos obrigatórios para começar.</p>}
    </main>
  );
}
