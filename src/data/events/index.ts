import type { Fx, GameEvent } from '../../types/event';

import { STORIES } from './stories';

const later = (weeks: number, text: string, fx: Fx) => ({ later: { weeks, text, fx } });

const BASE_EVENTS: GameEvent[] = [
  { id: 'produtor', title: 'Um produtor ouviu seu trecho', text: 'A equipe de Caio Brandão viu um vídeo seu e pede uma reunião.', choices: [
    ['Aceitar na hora', 'A reunião rende uma demo.', { ind: 6, money: -200 }, { flag: 'caio', ...later(3, 'Caio mostrou sua demo para uma rádio.', { nat: 4, fans: 0.08 }) }],
    ['Investigar antes', 'Você descobre como ele trabalha e negocia melhor.', { ind: 4, rep: 2 }],
    ['Postar sobre o contato', 'Os fãs vibram, o produtor não gosta.', { eng: 8, ind: -5 }],
    ['Seguir independente', 'Sua base respeita a decisão.', { eng: 5 }] ] },
  { id: 'contrato', when: (g) => !g.flags?.includes('vertice'), title: 'Proposta da Vértice Records', text: 'A gravadora oferece adiantamento em troca de 80% dos seus fonogramas.', choices: [
    ['Assinar', 'O dinheiro cai na conta.', { money: 3000, ind: 8 }, { flag: 'vertice' }],
    ['Negociar com advogado', 'Custa caro, mas você ganha respeito.', { money: -400, ind: 5, rep: 3 }],
    ['Recusar em silêncio', 'A porta fica entreaberta.', {}],
    ['Recusar e expor a proposta', 'O debate viraliza e executivos anotam seu nome.', { fans: 0.1, ind: -10 }] ] },
  { id: 'repasse', title: 'O relatório não fecha', text: 'Os repasses da Vértice vieram bem abaixo do que as plays indicam.', needs: 'vertice', choices: [
    ['Pedir auditoria', 'A auditoria começa.', { money: -300 }, later(4, 'A auditoria achou valores retidos.', { money: 1800, rep: 3 })],
    ['Deixar passar', 'O clima segue bom, seu bolso não.', { ind: 3, money: -200 }],
    ['Reclamar nas redes', 'Os fãs compram a briga.', { eng: 8, ind: -8 }],
    ['Renegociar na mesa', 'Sai um acordo razoável.', { money: 600, ind: 2 }] ] },
  { id: 'empresario', when: (g) => !g.flags?.includes('empresario'), title: 'Um empresário se apresenta', text: 'Ele promete agenda cheia por 30% de tudo.', choices: [
    ['Fechar com ele', 'A agenda começa a encher.', { money: -300, ind: 6 }, { flag: 'empresario', ...later(3, 'O empresário encaixou você em shows.', { money: 1200, reg: 6 }) }],
    ['Testar por um mês', 'Ele topa, sem entusiasmo.', { ind: 3, reg: 2 }],
    ['Cuidar da própria agenda', 'Você aprende o caminho.', { reg: 3 }],
    ['Pedir referências', 'Dois artistas contam histórias ruins. Você escapa.', { rep: 3 }] ] },
  { id: 'viral', title: 'Um trecho estourou', text: 'Quinze segundos de uma música sua viraram moda em vídeos curtos.', choices: [
    ['Lançar a versão completa às pressas', 'Chega cru, mas chega.', { fans: 0.2, rep: -3, money: -200 }],
    ['Caprichar na versão final', 'A onda esfria um pouco.', { money: -500 }, later(3, 'A versão final entrou em playlists grandes.', { fans: 0.25, nat: 5 })],
    ['Desafiar os fãs', 'O desafio se espalha.', { eng: 12, fans: 0.1 }],
    ['Vender o trecho para publicidade', 'Dinheiro rápido, fãs torcendo o nariz.', { money: 1500, eng: -10 }] ] },
  { id: 'plagio', title: 'Acusação de plágio', text: 'Um compositor diz que seu refrão é dele.', choices: [
    ['Dividir a autoria', 'O assunto morre.', { money: -500, rep: 3 }],
    ['Mostrar os rascunhos', 'As datas falam por você.', { rep: 6, eng: 4 }],
    ['Atacar quem acusa', 'Vira novela.', { fans: 0.08, rep: -15 }],
    ['Ignorar', 'O silêncio parece culpa.', { rep: -8 }] ] },
  { id: 'rival', title: 'Indireta de Duda Vaz', text: 'Duda, da sua cena, insinuou que seus números são comprados.', choices: [
    ['Responder com música', 'A resposta roda a cidade.', { fans: 0.12, eng: 8, ind: -2 }, { flag: 'duda_guerra' }],
    ['Chamar para uma parceria', 'Duda topa conversar.', { ind: 4 }, { flag: 'duda_paz', ...later(4, 'A parceria com Duda saiu.', { fans: 0.15, nat: 3 }) }],
    ['Expor o print', 'Metade apoia, metade cansa.', { eng: 5, rep: -10 }, { flag: 'duda_guerra' }],
    ['Não dar palco', 'O assunto passa.', { rep: 4, eng: -3 }] ] },
  { id: 'radio', title: 'O jabá', text: 'Um intermediário cobra para sua faixa tocar numa rádio.', choices: [
    ['Pagar', 'A música toca. Alguém comenta.', { money: -800, nat: 7 }, { flag: 'jaba', ...later(5, 'O esquema vazou e seu nome estava na lista.', { rep: -18 }) }],
    ['Recusar', 'Você dorme tranquilo.', { rep: 3 }],
    ['Procurar o programador', 'Uma conversa honesta rende algo.', { reg: 5, ind: 2 }],
    ['Denunciar', 'Você ganha respeito e inimigos.', { rep: 10, ind: -10 }] ] },
  { id: 'festival', title: 'Vaga no Festival Maré Alta', text: 'Um artista caiu e há um horário às 14h, sem cachê.', choices: [
    ['Aceitar e levar a banda', 'Show redondo para pouca gente certa.', { money: -700, ind: 8, fans: 0.1 }],
    ['Ir só com playback', 'A crítica percebe.', { fans: 0.06, rep: -5 }],
    ['Pedir cachê', 'Chamam outro.', { ind: -3 }],
    ['Recusar e tocar no seu bairro', 'A casa lota.', { reg: 8, eng: 6, money: 300 }] ] },
  { id: 'tv', title: 'Convite do Palco Aberto', text: 'O programa de TV quer você, cantando um sucesso alheio.', phase: [1, 2], choices: [
    ['Aceitar', 'O Brasil vê seu rosto.', { nat: 8, fans: 0.12, eng: -4 }],
    ['Negociar uma música sua', 'Cedem meio bloco.', { nat: 5, rep: 4 }],
    ['Aceitar e trocar ao vivo', 'Momento histórico e produção furiosa.', { fans: 0.18, ind: -10 }],
    ['Recusar', 'Os fãs entendem.', { eng: 5 }] ] },
  { id: 'critica', title: 'Crítica dura', text: 'Um crítico respeitado chamou seu som de genérico.', choices: [
    ['Ouvir e ajustar', 'O próximo arranjo melhora.', { rep: 5, ind: 3 }],
    ['Ironizar', 'Os fãs riem, o meio não.', { eng: 6, ind: -5 }],
    ['Convidar para o estúdio', 'Ele aparece e revê o tom.', { money: -150, ind: 6 }],
    ['Deixar para lá', 'Passa em dois dias.', {}] ] },
  { id: 'namoro', title: 'Boato de namoro', text: 'Um perfil de fofoca liga você a um artista em alta.', choices: [
    ['Alimentar o mistério', 'Todo mundo comenta.', { fans: 0.12, rep: -5 }],
    ['Desmentir', 'Assunto encerrado.', { rep: 3 }],
    ['Combinar uma parceria', 'O boato vira estratégia.', { fans: 0.08, ind: 4, eng: -3 }],
    ['Processar o perfil', 'Demora e custa.', { money: -600, rep: 2 }] ] },
  { id: 'aperto', title: 'O aluguel venceu', text: 'As contas passaram do limite.', broke: true, choices: [
    ['Pedir adiantamento', 'Vem com juros.', { money: 900 }, later(4, 'Chegou a cobrança do adiantamento.', { money: -1200 })],
    ['Vender equipamento', 'Dói, mas paga.', { money: 600, rep: -2 }],
    ['Fazer uma vaquinha', 'Os fãs ajudam, uma vez.', { money: 700, eng: -8 }],
    ['Aceitar qualquer evento', 'Cansativo e pouco glamouroso.', { money: 500, ind: -3 }] ] },
  { id: 'patrocinio', title: 'Patrocínio de casa de apostas', text: 'Valor alto para divulgar a marca.', choices: [
    ['Aceitar', 'Caixa cheio, comentários também.', { money: 4000, rep: -14 }],
    ['Aceitar só um post', 'Menos dinheiro, menos ruído.', { money: 1200, rep: -6 }],
    ['Recusar', 'Sem alarde.', { rep: 2 }],
    ['Buscar uma marca local', 'Fecha um apoio modesto.', { money: 600, reg: 4 }] ] },
  { id: 'vazamento', title: 'Sua música vazou', text: 'A faixa inédita circula em grupos.', choices: [
    ['Lançar hoje', 'Você retoma o controle.', { fans: 0.1, money: -200 }],
    ['Derrubar os links', 'Funciona em parte.', { money: -300, eng: -3 }],
    ['Fingir que foi presente', 'Os fãs adoram.', { eng: 10 }],
    ['Descartar a faixa', 'Você volta ao estúdio.', { money: -100, ind: 2 }] ] },
  { id: 'voz', title: 'A voz falhou', text: 'Há show marcado e sua voz não responde.', choices: [
    ['Cancelar e explicar', 'A maioria entende.', { money: -300, rep: 3 }],
    ['Cantar assim mesmo', 'O vídeo da falha corre.', { money: 300, rep: -8 }],
    ['Fazer um show conversado', 'Vira uma noite especial.', { eng: 8 }],
    ['Chamar um convidado', 'Ele segura o palco e vira aliado.', { money: -200, ind: 4 }] ] },
  { id: 'feat', title: 'Participação especial', text: 'Um nome maior quer um verso seu, sem pagar.', choices: [
    ['Gravar', 'O público dele conhece você.', { fans: 0.15 }],
    ['Exigir porcentagem', 'Aceitam com má vontade.', { money: 500, fans: 0.08, ind: -2 }],
    ['Trocar por outro feat', 'Fica combinado.', {}, later(5, 'O nome maior cumpriu a troca.', { fans: 0.2, nat: 5 })],
    ['Recusar', 'Você protege sua agenda.', { ind: -3 }] ] },
  { id: 'equipe', title: 'Seu músico quer aumento', text: 'Quem toca com você desde o começo recebeu outra proposta.', choices: [
    ['Dar o aumento', 'A equipe fica unida.', { money: -500, rep: 3 }],
    ['Oferecer participação', 'Vira sócio do projeto.', { money: -100, eng: 3 }],
    ['Deixar ir', 'O show perde força.', { eng: -6 }],
    ['Cobrar fidelidade', 'A conversa vaza.', { rep: -8 }] ] },
  { id: 'premio', title: 'Indicação a Revelação', text: 'O Prêmio Vitrine indicou você.', phase: [1, 2], choices: [
    ['Fazer campanha', 'O mutirão começa.', { money: -900, eng: 8 }, later(3, 'Você ficou entre os mais votados do Vitrine.', { ind: 10, nat: 4 })],
    ['Ir sem campanha', 'Boas conversas nos bastidores.', { ind: 5 }],
    ['Criticar a premiação', 'Barulho garantido.', { fans: 0.06, ind: -12 }],
    ['Dedicar à sua cidade', 'A região abraça.', { reg: 10, rep: 4 }] ] },
  { id: 'arena', title: 'Turnê fora do país', text: 'Um agente propõe cinco datas na Europa, com custos por sua conta.', phase: [2, 2], choices: [
    ['Fazer as cinco', 'Desgastante e marcante.', { money: -900, ind: 10, fans: 0.1 }, later(4, 'A turnê acertou as contas.', { money: 1500 })],
    ['Fazer só duas', 'Risco controlado.', { money: -300, ind: 4 }],
    ['Exigir garantia', 'Ele aceita uma parte.', { money: 200, ind: 2 }],
    ['Priorizar o Brasil', 'O público daqui agradece.', { eng: 8, nat: 3 }] ] },
];

export const EVENTS: GameEvent[] = [...BASE_EVENTS, ...STORIES];
