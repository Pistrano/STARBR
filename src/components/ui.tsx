import type { ButtonHTMLAttributes, ReactNode } from 'react';

export function Button({ variant = 'primary', className = '', ...props }:
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' }) {
  const look = variant === 'primary' ? 'bg-magenta text-white hover:brightness-110' : 'border border-line hover:border-purple';
  return <button type="button" className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 font-semibold disabled:opacity-40 ${look} ${className}`} {...props} />;
}

export function Chip({ selected, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { selected: boolean }) {
  return <button type="button" aria-pressed={selected}
    className={`rounded-lg border px-3 py-2 text-left disabled:opacity-40 ${selected ? 'border-purple bg-purple/25' : 'border-line bg-surface'}`} {...props} />;
}

export function Group({ title, children }: { title: string; children: ReactNode }) {
  return <fieldset className="space-y-3"><legend className="mb-3 font-semibold">{title}</legend>{children}</fieldset>;
}
