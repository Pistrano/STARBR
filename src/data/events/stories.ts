import type { Fx, GameEvent } from '../../types/event';
import type { GameState } from '../../types/game';
import { chart } from '../../game/rankings/world';

const later = (weeks: number, text: string, fx: Fx) => ({ later: { weeks, text, fx } });
function passedDuda(game: GameState) {
  const all = chart(game);
  const me = all.findIndex((e) => e.mine), duda = all.findIndex((e) => e.artist === 'Duda Vaz');
  return me >= 0 && (duda < 0 || me < duda);
}

export const STORIES: GameEvent[] = [
  { id: 'duda_diss', title: 'Duda lançou uma faixa sobre você', text: 'Sem citar nomes, mas todo mundo entendeu.', needs: 'duda_guerra', once: true, choices: [
    ['Responder no estúdio', 'Sua resposta vira assunto.', { money: -300, fans: 0.15, ind: -3 }],
    ['Responder no palco', 'O público do show vira seu exército.', { eng: 10, reg: 5 }],
    ['Propor uma trégua', 'Depois de uma longa conversa, vocês se entendem.', { rep: 6 }, { flag: 'duda_paz' }],
    ['Fingir que não ouviu', 'Parte dos fãs queria reação.', { eng: -6, rep: 3 }] ] },
  { id: 'duda_palco', title: 'Mesmo palco, mesma noite', text: 'Você e Duda estão no mesmo line-up e há briga pelo horário nobre.', needs: 'duda_guerra', choices: [
    ['Exigir o melhor horário', 'Você leva, e a produção anota.', { fans: 0.1, ind: -6 }],
    ['Ceder e abrir a noite', 'A casa reconhece a maturidade.', { ind: 6, eng: -3 }],
    ['Fazer um show maior', 'Banda extra e luz própria.', { money: -700, fans: 0.14, nat: 3 }],
    ['Cancelar', 'Vão dizer que você correu.', { rep: -5, eng: -4 }] ] },
  { id: 'duda_turne', title: 'Turnê em dupla', text: 'Duda propõe dividir estrada, custos e bilheteria.', needs: 'duda_paz', once: true, choices: [
    ['Topar meio a meio', 'A estrada começa.', { money: -600, reg: 6 }, later(4, 'A turnê com Duda lotou.', { money: 1600, fans: 0.2, nat: 4 })],
    ['Exigir ser a atração principal', 'Duda recua e a amizade esfria.', { rep: -4 }, { flag: 'duda_neutro' }],
    ['Fazer só três datas', 'Curta e rentável.', { money: 500, fans: 0.08 }],
    ['Recusar com carinho', 'A porta segue aberta.', {}] ] },
  { id: 'duda_crise', title: 'Duda pede apoio', text: 'Um vídeo antigo derrubou contratos de Duda, que pede sua defesa pública.', needs: 'duda_paz', once: true, choices: [
    ['Defender publicamente', 'Você divide o desgaste.', { rep: -8, ind: 5, eng: 4 }],
    ['Apoiar em particular', 'Duda entende.', { rep: 2 }],
    ['Se afastar', 'A aliança acaba mal.', { rep: -3 }, { flag: 'duda_guerra' }],
    ['Cobrar um pedido de desculpas antes', 'O pedido sai e o clima melhora.', { rep: 6 }] ] },
  { id: 'duda_passou', title: 'Você passou Duda nas paradas', text: 'Um portal quer uma frase sua sobre a virada.', when: passedDuda, once: true, choices: [
    ['Provocar', 'A frase vira manchete.', { fans: 0.1, rep: -6 }, { flag: 'duda_guerra' }],
    ['Elogiar Duda', 'Pega muito bem.', { rep: 8, ind: 4 }],
    ['Agradecer aos fãs', 'Eles se sentem parte.', { eng: 10 }],
    ['Não comentar', 'Os números falam.', { ind: 2 }] ] },
  { id: 'caio_album', title: 'Caio quer assinar seu som', text: 'Ele propõe produzir com exclusividade por uma temporada.', needs: 'caio', once: true, choices: [
    ['Aceitar', 'A sonoridade sobe de nível.', { money: -800, ind: 10 }, later(5, 'A parceria com Caio virou referência no meio.', { fans: 0.18, rep: 5 })],
    ['Aceitar sem exclusividade', 'Ele topa, menos empolgado.', { money: -400, ind: 4 }],
    ['Pedir crédito de coautor para sua banda', 'A equipe vibra.', { eng: 4, ind: 1 }],
    ['Recusar', 'Sem ressentimentos.', {}] ] },
  { id: 'vertice_som', title: 'A Vértice quer mudar seu som', text: 'O diretor pede algo mais comercial no próximo ciclo.', needs: 'vertice', choices: [
    ['Obedecer', 'Toca mais, e os antigos reclamam.', { nat: 6, fans: 0.1, eng: -10 }],
    ['Bater o pé', 'A verba de marketing some.', { eng: 8, ind: -6 }],
    ['Entregar um meio-termo', 'Ninguém ama, ninguém briga.', { nat: 2, ind: 2 }],
    ['Levar os fãs para a discussão', 'A gravadora recua irritada.', { eng: 10, ind: -10 }] ] },
  { id: 'emp_conta', title: 'As contas do empresário', text: 'Faltam dois cachês na prestação de contas.', needs: 'empresario', once: true, choices: [
    ['Demitir', 'Você volta a cuidar de tudo.', { ind: -4, rep: 3 }, { flag: 'empresario_fora' }],
    ['Exigir os recibos', 'O dinheiro aparece.', { money: 500 }],
    ['Deixar passar', 'Ele entende que pode repetir.', { money: -500 }],
    ['Contratar um contador', 'A casa fica em ordem.', { money: -300, ind: 3, rep: 2 }] ] },
  { id: 'jaba_volta', title: 'O intermediário voltou', text: 'Ele quer mais dinheiro para não tirar você da programação.', needs: 'jaba', once: true, choices: [
    ['Pagar de novo', 'Você ficou refém.', { money: -900, nat: 4 }, later(4, 'Uma reportagem sobre jabá citou você.', { rep: -20 })],
    ['Cortar relação', 'As execuções somem.', { nat: -5, rep: 4 }],
    ['Denunciar e admitir o erro', 'Custa caro na hora, mas limpa o nome.', { rep: 8, ind: -8 }],
    ['Gravar a conversa', 'Ele desiste.', { ind: -3 }] ] },
  { id: 'fa_clube', title: 'Nasceu um fã-clube', text: 'Um grupo organizado pede acesso e material.', choices: [
    ['Apoiar com brindes', 'Viram divulgadores.', { money: -200, eng: 12 }],
    ['Fazer um encontro', 'A tarde rende histórias.', { eng: 8, reg: 3 }],
    ['Cobrar mensalidade', 'Parte se sente usada.', { money: 500, eng: -8 }],
    ['Manter distância', 'Seguem sozinhos.', { eng: -2 }] ] },
  { id: 'entrevista', title: 'Entrevista sem roteiro', text: 'Um podcast pergunta quanto você realmente ganha e quem já te passou a perna.', choices: [
    ['Abrir o jogo', 'A sinceridade repercute.', { fans: 0.1, ind: -7 }],
    ['Falar sem citar nomes', 'Soa maduro.', { rep: 5, fans: 0.04 }],
    ['Desviar com humor', 'Cortes engraçados circulam.', { eng: 6 }],
    ['Inflar os números', 'Alguém vai conferir.', { nat: 3 }, later(3, 'Desmentiram seus números.', { rep: -10 })] ] },
  { id: 'compositor', title: 'Música pronta à venda', text: 'Um compositor oferece um possível sucesso, sem querer aparecer nos créditos.', choices: [
    ['Comprar e creditar', 'Ele aceita o crédito e o meio respeita.', { money: -700, rep: 5, fans: 0.1 }],
    ['Comprar sem creditar', 'Funciona, por enquanto.', { money: -500, fans: 0.12 }, later(8, 'O compositor revelou a autoria.', { rep: -15 })],
    ['Propor parceria', 'Vocês escrevem juntos.', { ind: 4 }],
    ['Recusar', 'Seu repertório continua seu.', { eng: 3 }] ] },
];
