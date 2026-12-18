import type { Phase, Stats } from '../types/game';

export const PHASES = ['Anonimato', 'Ascensão', 'Estrelato'] as const;
export const LIVING_COST = [150, 900, 8000];

export interface Action {
  id: string;
  label: [string, string, string];
  cost: [number, number, number];
  income: [number, number, number];
  growth: number;
  effects: Partial<Stats>;
  outcome: string;
}

export const ACTIONS: Action[] = [
  { id: 'show', label: ['Tocar num bar', 'Fazer show numa casa de eventos', 'Lotar uma arena'], cost: [100, 900, 12000], income: [300, 2800, 34000], growth: 0.05,
    effects: { regional: 2, national: 1, engagement: 4, industry: 1 }, outcome: 'O show aconteceu e gente nova saiu cantando seu nome.' },
  { id: 'post', label: ['Gravar um vídeo para as redes', 'Fazer uma série de vídeos', 'Abrir os bastidores para os fãs'], cost: [0, 200, 2000], income: [0, 0, 0], growth: 0.08,
    effects: { engagement: 6, national: 1 }, outcome: 'Os comentários não pararam de chegar.' },
  { id: 'promo', label: ['Pagar divulgação na cidade', 'Contratar assessoria de imprensa', 'Bancar uma campanha nacional'], cost: [300, 3000, 20000], income: [0, 0, 0], growth: 0.15,
    effects: { national: 3, industry: 2, engagement: 1 }, outcome: 'Seu nome começou a aparecer onde antes não aparecia.' },
  { id: 'freela', label: ['Fazer um bico', 'Gravar um jingle', 'Fechar uma publi'], cost: [0, 0, 0], income: [450, 2500, 25000], growth: 0,
    effects: { engagement: -3, reputation: 1 }, outcome: 'O dinheiro entrou, mas os fãs sentiram sua falta.' },
  { id: 'drama', label: ['Comprar briga na internet', 'Alfinetar um rival', 'Causar numa entrevista ao vivo'], cost: [0, 0, 0], income: [0, 0, 0], growth: 0.2,
    effects: { national: 3, reputation: -14, industry: -3, engagement: 5 }, outcome: 'Todo mundo está falando de você, e nem todo mundo bem.' },
];

/** Fora do menu semanal: é acionada pela aba Música. */
export const COMPOSE: Action = { id: 'compose', label: ['Compor', 'Compor', 'Compor'], cost: [0, 0, 0], income: [0, 0, 0], growth: 0,
  effects: {}, outcome: 'Foi uma semana de estúdio e caderno.' };
