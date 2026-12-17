export type Setting = 'quarto' | 'palco' | 'estudio' | 'escritorio' | 'celular' | 'rua';

const BY_SETTING: Partial<Record<Setting, string[]>> = {
  celular: ['viral', 'plagio', 'rival', 'namoro', 'vazamento', 'duda_diss', 'fa_clube', 'critica'],
  escritorio: ['contrato', 'repasse', 'empresario', 'vertice_som', 'emp_conta', 'patrocinio', 'jaba_volta'],
  estudio: ['produtor', 'caio_album', 'feat', 'compositor', 'entrevista'],
  palco: ['festival', 'tv', 'voz', 'duda_palco', 'duda_turne', 'premio', 'arena'],
  rua: ['aperto', 'radio', 'equipe', 'duda_crise', 'duda_passou'],
};

const SPEAKERS: Record<string, string> = {
  produtor: 'Caio Brandão', caio_album: 'Caio Brandão', contrato: 'Vértice Records', repasse: 'Vértice Records', vertice_som: 'Vértice Records',
  duda_diss: 'Duda Vaz', duda_palco: 'Duda Vaz', duda_turne: 'Duda Vaz', duda_crise: 'Duda Vaz', rival: 'Duda Vaz',
  empresario: 'Empresário', radio: 'Intermediário', jaba_volta: 'Intermediário', entrevista: 'Apresentador do podcast',
};

export const sceneFor = (id: string) => ({
  setting: (Object.keys(BY_SETTING) as Setting[]).find((s) => BY_SETTING[s]?.includes(id)) ?? 'quarto',
  speaker: SPEAKERS[id] ?? 'Sua equipe',
});
