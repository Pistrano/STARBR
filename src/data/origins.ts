import type { Stats } from '../types/game';

export interface Origin { money: number; stats: Partial<Stats>; perk: string; flaw: string }

export const ORIGIN_TRAITS: Record<string, Origin> = {
  'Cantava na igreja e sonhava com palcos maiores': { money: 500, stats: { engagement: 70, reputation: 70 }, perk: 'Público fiel e boa reputação', flaw: 'Pouco dinheiro' },
  'Postava covers gravados no próprio quarto': { money: 600, stats: { followers: 1200, regional: 1 }, perk: 'Já tem seguidores', flaw: 'Desconhecido fora da internet' },
  'Tocava em bares para pagar as contas': { money: 2000, stats: { followers: 150, regional: 10 }, perk: 'Dinheiro guardado e nome na região', flaw: 'Quase sem seguidores' },
  'Saiu das batalhas de rima do bairro': { money: 400, stats: { engagement: 75, regional: 12, reputation: 35 }, perk: 'Força no bairro e fãs engajados', flaw: 'Reputação frágil' },
  'Cresceu numa família de músicos': { money: 1200, stats: { industry: 20, engagement: 35 }, perk: 'Contatos na indústria', flaw: 'Público desconfiado' },
};
