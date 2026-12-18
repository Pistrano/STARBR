export const PRODUCERS = [
  { name: 'Você mesmo', cost: 0, quality: 0, ind: 0 },
  { name: 'Lia Monteiro', cost: 600, quality: 12, ind: 1 },
  { name: 'Caio Brandão', cost: 2000, quality: 22, ind: 4 },
];
export const COVERS = [
  { name: 'Foto caseira', cost: 0, reach: 1, eng: 0, rep: 0, art: 'linear-gradient(135deg,#3a3644,#222028)' },
  { name: 'Arte ilustrada', cost: 200, reach: 1, eng: 5, rep: 0, art: 'radial-gradient(circle at 30% 30%,#8b5cf6,#222028)' },
  { name: 'Ensaio fotográfico', cost: 300, reach: 1.15, eng: 0, rep: 0, art: 'linear-gradient(160deg,#f4f1f8,#8b5cf6)' },
  { name: 'Capa provocativa', cost: 100, reach: 1.3, eng: 0, rep: -6, art: 'conic-gradient(#d92d74,#17161b,#d92d74)' },
];
export const PROMOS = [
  { name: 'Só avisar os fãs', cost: 0, reach: 1, ind: 0, reg: 0 },
  { name: 'Impulsionar vídeos', cost: 500, reach: 1.5, ind: 0, reg: 0 },
  { name: 'Playlists e imprensa', cost: 1500, reach: 2, ind: 4, reg: 0 },
  { name: 'Shows de lançamento', cost: 1200, reach: 1.4, ind: 1, reg: 8 },
];

/** size multiplica o alcance; costMult o custo; gap são as semanas entre lançamentos; decay é a queda semanal das plays. */
export const FORMATS = [
  { id: 'single', name: 'Single', tracks: 1, size: 1, costMult: 1, gap: 4, decay: 0.85 },
  { id: 'ep', name: 'EP (4 faixas)', tracks: 4, size: 2, costMult: 2, gap: 8, decay: 0.88 },
  { id: 'album', name: 'Álbum (8 faixas)', tracks: 8, size: 3.5, costMult: 3.5, gap: 14, decay: 0.92 },
];
