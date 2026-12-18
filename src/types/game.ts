export interface Artist {
  stageName: string;
  realName?: string;
  city: string;
  age: number;
  mainGenre: string;
  sideGenres: string[];
  personality: string;
  visualStyle: string;
  origin: string;
}

/** national, regional, industry, reputation e engagement vão de 0 a 100. */
export interface Stats {
  followers: number;
  listeners: number;
  national: number;
  regional: number;
  industry: number;
  reputation: number;
  engagement: number;
}

export type Phase = 0 | 1 | 2;
export interface LedgerEntry { week: number; label: string; amount: number }

export interface GameState {
  version: 2;
  id: string;
  seed: number;
  week: number;
  artist: Artist;
  stats: Stats;
  money: number;
  phase: Phase;
  debtWeeks: number;
  ledger: LedgerEntry[];
  result: string | null;
  ended: string | null;
  agenda?: import('./shows').Booking[];
  drafts?: import('./music').Draft[];
  releases?: import('./music').Release[];
  /** Opcionais para continuar lendo saves da Etapa 2. */
  eventId?: string | null;
  seen?: Record<string, number>;
  flags?: string[];
  queue?: { week: number; text: string; fx: import('./event').Fx }[];
  createdAt: string;
  updatedAt: string;
}
