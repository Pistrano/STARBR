export interface Venue {
  id: string; name: string; cap: number; ticket: number; cut: number; cost: number;
  dates: number; lead: number; exposure: number; flop: number; cities?: string[];
  req: { phase?: number; regional?: number; national?: number; industry?: number };
}

export const VENUES: Venue[] = [
  { id: 'bar', name: 'Show em bar', cap: 150, ticket: 12, cut: 0.5, cost: 150, dates: 1, lead: 1, exposure: 0, flop: 1, req: {} },
  { id: 'casa', name: 'Casa de eventos', cap: 800, ticket: 30, cut: 0.5, cost: 1500, dates: 1, lead: 2, exposure: 1, flop: 2, req: { regional: 15 } },
  { id: 'festival', name: 'Festival Maré Alta', cap: 6000, ticket: 60, cut: 0.4, cost: 6000, dates: 1, lead: 8, exposure: 4, flop: 4, cities: ['Festival Maré Alta'], req: { industry: 25 } },
  { id: 'arena', name: 'Grande arena', cap: 15000, ticket: 90, cut: 0.6, cost: 40000, dates: 1, lead: 6, exposure: 3, flop: 5, req: { phase: 1, national: 45 } },
  { id: 'nacional', name: 'Turnê nacional (4 datas)', cap: 3000, ticket: 70, cut: 0.6, cost: 5000, dates: 4, lead: 3, exposure: 2, flop: 3, cities: ['Salvador', 'Recife', 'Porto Alegre', 'Belo Horizonte'], req: { phase: 1, national: 35 } },
  { id: 'internacional', name: 'Turnê internacional (3 datas)', cap: 8000, ticket: 110, cut: 0.6, cost: 30000, dates: 3, lead: 6, exposure: 4, flop: 4, cities: ['Lisboa', 'Londres', 'Paris'], req: { phase: 2, national: 60 } },
];
