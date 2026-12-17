/** fans é fração dos seguidores; money é o valor na fase Anonimato e escala nas seguintes. */
export interface Fx { fans?: number; money?: number; rep?: number; eng?: number; ind?: number; nat?: number; reg?: number }
export interface Later { weeks: number; text: string; fx: Fx }
export type Choice = [label: string, outcome: string, fx: Fx, extra?: { flag?: string; later?: Later }];
export interface GameEvent {
  id: string;
  title: string;
  text: string;
  phase?: [min: number, max: number];
  needs?: string;
  broke?: boolean;
  once?: boolean;
  when?: (game: import('./game').GameState) => boolean;
  choices: [Choice, Choice, Choice, Choice];
}
