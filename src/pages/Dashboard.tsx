import { useState } from 'react';
import { Briefcase, Flame, Megaphone, Mic, Video } from 'lucide-react';
import { Button, Chip } from '../components/ui';
import { brl, diff, Hud, num } from '../components/Hud';
import { Option, Scene } from '../components/Scene';
import { ACTIONS, PHASES } from '../data/actions';
import { EVENTS } from '../data/events';
import { sceneFor } from '../data/scenes';
import { advanceWeek, canAfford, DEBT_LIMIT } from '../game/engine/advanceWeek';
import { canChoose, resolveEvent } from '../game/events/engine';
import type { GameState } from '../types/game';
import { Agenda } from './Agenda';
import { Music } from './Music';
import { Profile } from './Profile';
import { Rankings } from './Rankings';

const TABS = ['Semana', 'Música', 'Agenda', 'Rankings', 'Números', 'Finanças', 'Artista'] as const;
const ACTION_ICONS: Record<string, typeof Mic> = { show: Mic, post: Video, promo: Megaphone, freela: Briefcase, drama: Flame };

export function Dashboard({ game, onPlay, onExit }: { game: GameState; onPlay: (g: GameState) => void; onExit: () => void }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>('Semana');
  const [changes, setChanges] = useState<string[]>([]);
  const { stats, phase } = game;
  const event = EVENTS.find((e) => e.id === game.eventId);

  function play(next: GameState) {
    setChanges(diff(game, next));
    onPlay(next);
    setTab('Semana');
  }

  function scene() {
    if (game.ended) return (
      <Scene setting="rua" speaker="Fim de carreira" title="As luzes se apagaram">
        {game.result && <p>{game.result}</p>}
        <p>{game.ended}</p>
        <p className="text-muted">Você durou {game.week - 1} semanas, chegou à fase {PHASES[phase]} e juntou {num(stats.followers)} seguidores.</p>
        <Button onClick={onExit}>Voltar ao início</Button>
      </Scene>
    );
    if (game.result) {
      const newPhase = game.result.includes('nova fase');
      return (
        <Scene setting={newPhase ? 'palco' : 'quarto'} speaker={newPhase ? PHASES[phase] : 'O que aconteceu'} title={newPhase ? 'Sua carreira mudou de patamar' : 'Resultado'}>
          <p className="text-lg">{game.result}</p>
          <ul className="flex flex-wrap gap-2">
            {changes.map((c) => <li key={c} className={`rounded-full border px-3 py-1 text-sm ${c.startsWith('-') ? 'border-magenta' : 'border-(--accent)'}`}>{c}</li>)}
          </ul>
          <Button onClick={() => { setChanges([]); onPlay({ ...game, result: null }); }}>Continuar</Button>
        </Scene>
      );
    }
    if (event) return (
      <Scene key={event.id} {...sceneFor(event.id)} title={event.title}>
        <p className="text-lg">{event.text}</p>
        {event.choices.map(([label, , fx], i) => (
          <Option key={label} mark={'ABCD'[i]} label={label} disabled={!canChoose(game, fx, event.broke)} onClick={() => play(resolveEvent(game, i))} />
        ))}
      </Scene>
    );
    return (
      <Scene setting="quarto" speaker="Sua semana" title="O que você faz agora?">
        {ACTIONS.map((a) => {
          const Icon = ACTION_ICONS[a.id] ?? Mic;
          return <Option key={a.id} mark={<Icon size={18} />} label={a.label[phase]} detail={a.cost[phase] ? `Custa ${brl(a.cost[phase])}` : 'Sem custo'}
            disabled={!canAfford(game, a)} onClick={() => play(advanceWeek(game, a.id))} />;
        })}
      </Scene>
    );
  }

  return (
    <main className={`phase-${phase} mx-auto max-w-2xl space-y-5 p-4`}>
      <Hud game={game} />
      <nav className="flex gap-2 overflow-x-auto">
        {TABS.map((t) => <Chip key={t} selected={tab === t} onClick={() => setTab(t)}>{t}</Chip>)}
      </nav>
      {!game.ended && game.money < 0 && <p role="alert" className="rounded-lg border border-magenta p-3">No vermelho há {game.debtWeeks} semana(s). Com {DEBT_LIMIT}, a carreira acaba.</p>}

      {tab === 'Semana' && scene()}
      {tab === 'Música' && <Music game={game} onDone={play} />}
      {tab === 'Agenda' && <Agenda game={game} onChange={onPlay} />}
      {tab === 'Rankings' && <Rankings game={game} />}
      {tab === 'Números' && (
        <dl className="space-y-3">
          <div>Ouvintes mensais: {num(stats.listeners)}</div>
          {([['Popularidade nacional', stats.national], ['Popularidade regional', stats.regional], ['Reconhecimento da indústria', stats.industry]] as const).map(([label, v]) => (
            <label key={label} className="block">{label}: {v}<progress className="block w-full accent-purple" max={100} value={v} /></label>
          ))}
        </dl>
      )}
      {tab === 'Finanças' && (
        <ul className="divide-y divide-line">
          {game.ledger.length === 0 && <li className="text-muted">Nenhuma movimentação ainda. Escolha a ação da semana.</li>}
          {game.ledger.map((e, i) => (
            <li key={i} className="flex justify-between gap-4 py-2"><span>Sem. {e.week}: {e.label}</span><span className={e.amount < 0 ? 'text-magenta' : ''}>{brl(e.amount)}</span></li>
          ))}
        </ul>
      )}
      {tab === 'Artista' ? <Profile game={game} onExit={onExit} /> : <Button variant="ghost" onClick={onExit}>Sair para o início</Button>}
    </main>
  );
}
