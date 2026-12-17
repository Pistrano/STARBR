import { Briefcase, Disc3, Home, Mic, Smartphone, Building2 } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Setting } from '../data/scenes';

const ICONS = { quarto: Home, palco: Mic, estudio: Disc3, escritorio: Briefcase, celular: Smartphone, rua: Building2 };

export function Scene({ setting, speaker, title, children }: { setting: Setting; speaker: string; title: string; children: ReactNode }) {
  const Icon = ICONS[setting];
  return (
    <article className="enter overflow-hidden rounded-3xl border border-line bg-surface">
      <div className={`scene scene-${setting} flex items-center justify-center`} aria-hidden>
        <Icon size={84} strokeWidth={1.2} className="drop-shadow-[0_0_24px_var(--accent)]" />
      </div>
      <div className="relative space-y-4 p-5">
        <p className="absolute -top-5 left-5 rounded-full px-4 py-2 font-semibold text-bg" style={{ background: 'var(--accent)' }}>{speaker}</p>
        <h2 className="pt-3 text-xl">{title}</h2>
        {children}
      </div>
    </article>
  );
}

export function Option({ mark, label, detail, disabled, onClick }: { mark: ReactNode; label: string; detail?: string; disabled?: boolean; onClick: () => void }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick}
      className="flex w-full items-center gap-3 rounded-xl border border-line bg-bg p-3 text-left transition hover:border-(--accent) disabled:opacity-40">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-(--accent) font-display">{mark}</span>
      <span>{label}{detail && <span className="block text-sm text-muted">{detail}</span>}</span>
    </button>
  );
}
