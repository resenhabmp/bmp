/* ============================================================
   RESENHA BMP — DADOS DE TESTE (mock)
   Troque por API/backend quando for aplicar as regras reais.
   ============================================================ */
window.RB = window.RB || {};

RB.POS = {
  GOL: { abbr: 'GOL', nome: 'Goleiro' },
  LAT: { abbr: 'LAT', nome: 'Lateral' },
  ZAG: { abbr: 'ZAG', nome: 'Zagueiro' },
  MEI: { abbr: 'MEI', nome: 'Meia' },
  ATA: { abbr: 'ATA', nome: 'Atacante' },
  TEC: { abbr: 'TEC', nome: 'Técnico' }
};

RB.CLUBS = [
  { id: 'bmp', nome: 'BMP FC', abbr: 'BMP' },
  { id: 'res', nome: 'Resenha EC', abbr: 'RES' },
  { id: 'zap', nome: 'Tropa do Zap', abbr: 'ZAP' },
  { id: 'bon', nome: 'Bonde FC', abbr: 'BON' },
  { id: 'mal', nome: 'Malandros FC', abbr: 'MAL' },
  { id: 'zue', nome: 'Zueira United', abbr: 'ZUE' },
  { id: 'pan', nome: 'Panelinha AC', abbr: 'PAN' },
  { id: 'cor', nome: 'Corvo FC', abbr: 'COR' }
];

/* Scouts: [sigla, nome, quantidade, pontos cada] */
var _players = [
  ['g1', 'Téo Paredão', 'GOL', 'bmp', 6.5, 6.1, 'em_campo', 0.3, [['SG','Sem sofrer gol',1,5],['DD','Defesa difícil',2,3],['GC','Gol sofrido',1,-1]]],
  ['g2', 'Careca', 'GOL', 'res', 5.2, 4.8, 'em_campo', -0.2, [['DD','Defesa difícil',1,3],['GC','Gol sofrido',2,-1]]],
  ['g3', 'Muralha', 'GOL', 'zap', 5.8, 5.4, 'saiu', 0.1, [['SG','Sem sofrer gol',1,5],['DD','Defesa difícil',1,3],['GC','Gol sofrido',1,-1]]],
  ['g4', 'Luva de Aço', 'GOL', 'cor', 4.5, 4.0, 'nao_entrou', 0, []],

  ['l1', 'Léo Lateral', 'LAT', 'bmp', 5.5, 5.0, 'em_campo', 0.4, [['A','Assistência',1,5],['FS','Falta sofrida',2,0.5],['GC','Gol sofrido',1,-1]]],
  ['l2', 'Pitbull', 'LAT', 'zue', 6.0, 5.7, 'em_campo', 0.6, [['SG','Sem sofrer gol',1,5],['A','Assistência',1,5],['CA','Cartão amarelo',1,-1]]],
  ['l3', 'Foguete', 'LAT', 'bon', 4.8, 4.3, 'em_campo', -0.1, [['FS','Falta sofrida',3,0.5],['GC','Gol sofrido',1,-1]]],
  ['l4', 'Canhota', 'LAT', 'pan', 5.0, 4.6, 'saiu', -0.3, [['A','Assistência',1,5],['GC','Gol sofrido',1,-1]]],
  ['l5', 'Corredor', 'LAT', 'mal', 4.6, 4.0, 'em_campo', 0.2, [['SG','Sem sofrer gol',1,5],['CA','Cartão amarelo',1,-1]]],
  ['l6', 'Xerife', 'LAT', 'zap', 5.4, 4.9, 'nao_entrou', 0, []],

  ['z1', 'Muralha Jr', 'ZAG', 'bmp', 5.8, 5.3, 'em_campo', 0.2, [['SG','Sem sofrer gol',1,5],['FS','Falta sofrida',1,0.5],['CA','Cartão amarelo',1,-1]]],
  ['z2', 'Torre', 'ZAG', 'res', 6.2, 5.9, 'em_campo', 0.5, [['G','Gol',1,8],['SG','Sem sofrer gol',1,5],['GC','Gol sofrido',1,-1]]],
  ['z3', 'Paredão', 'ZAG', 'zap', 5.4, 5.0, 'em_campo', 0.1, [['SG','Sem sofrer gol',1,5],['GC','Gol sofrido',1,-1],['CA','Cartão amarelo',1,-1]]],
  ['z4', 'Xandão', 'ZAG', 'zue', 5.1, 4.7, 'saiu', -0.1, [['SG','Sem sofrer gol',1,5],['GC','Gol sofrido',2,-1]]],
  ['z5', 'Cadeado', 'ZAG', 'bon', 4.9, 4.4, 'em_campo', 0.3, [['SG','Sem sofrer gol',1,5],['GC','Gol sofrido',1,-1]]],
  ['z6', 'Zé Colmeia', 'ZAG', 'mal', 4.4, 3.9, 'nao_entrou', 0, []],

  ['m1', 'Camisa 10', 'MEI', 'bmp', 9.5, 8.4, 'em_campo', 0.8, [['A','Assistência',2,5],['FF','Finalização',2,1],['FS','Falta sofrida',1,0.5]]],
  ['m2', 'Maestro', 'MEI', 'res', 8.8, 7.9, 'em_campo', 0.7, [['G','Gol',1,8],['A','Assistência',1,5],['FF','Finalização',1,1]]],
  ['m3', 'Pitoco', 'MEI', 'zap', 6.4, 5.8, 'em_campo', -0.2, [['A','Assistência',1,5],['CA','Cartão amarelo',1,-1]]],
  ['m4', 'Cérebro', 'MEI', 'zue', 7.6, 6.9, 'em_campo', 0.4, [['A','Assistência',1,5],['FF','Finalização',1,1],['FS','Falta sofrida',1,0.5]]],
  ['m5', 'Regente', 'MEI', 'bon', 6.8, 6.0, 'saiu', -0.4, [['FF','Finalização',1,1],['FS','Falta sofrida',1,0.5]]],
  ['m6', 'Coringa', 'MEI', 'pan', 7.0, 6.2, 'em_campo', 0.3, [['A','Assistência',1,5],['FF','Finalização',2,1]]],
  ['m7', 'Motor', 'MEI', 'cor', 6.0, 5.5, 'em_campo', 0.1, [['FS','Falta sofrida',4,0.5],['CA','Cartão amarelo',1,-1]]],
  ['m8', 'Passe Fino', 'MEI', 'mal', 6.2, 5.6, 'nao_entrou', 0, []],

  ['a1', 'Artilheiro', 'ATA', 'bmp', 11.5, 9.8, 'em_campo', 1.2, [['G','Gol',2,8],['FF','Finalização',2,1]]],
  ['a2', 'Foguinho', 'ATA', 'res', 10.2, 9.0, 'em_campo', 0.9, [['G','Gol',1,8],['FF','Finalização',3,1]]],
  ['a3', 'Tanque', 'ATA', 'zap', 8.9, 7.6, 'em_campo', 0.2, [['G','Gol',1,8],['CA','Cartão amarelo',1,-1]]],
  ['a4', 'Bicicleta', 'ATA', 'zue', 8.2, 7.1, 'em_campo', 0.5, [['A','Assistência',1,5],['FF','Finalização',2,1],['FS','Falta sofrida',1,0.5]]],
  ['a5', 'Matador', 'ATA', 'bon', 9.6, 8.5, 'saiu', -0.2, [['G','Gol',1,8],['FF','Finalização',1,1]]],
  ['a6', 'Velocista', 'ATA', 'pan', 7.8, 6.8, 'em_campo', 0.3, [['A','Assistência',1,5],['FS','Falta sofrida',1,0.5]]],
  ['a7', 'Canhão', 'ATA', 'cor', 7.2, 6.4, 'em_campo', -0.1, [['FF','Finalização',3,1],['CA','Cartão amarelo',1,-1]]],
  ['a8', 'Ouro', 'ATA', 'mal', 6.9, 6.1, 'nao_entrou', 0, []],

  /* Técnicos (não entram no limite por clube) */
  ['t1', 'Professor', 'TEC', 'bmp', 5.5, 4.9, 'em_campo', 0.2, [['V','Vitória',1,3],['E','Empate',1,1]]],
  ['t2', 'Mestre', 'TEC', 'res', 5.0, 4.6, 'em_campo', 0.1, [['V','Vitória',1,3],['E','Empate',1,1]]],
  ['t3', 'Estrategista', 'TEC', 'zap', 4.6, 4.1, 'em_campo', -0.1, [['V','Vitória',1,3]]],
  ['t4', 'Domador', 'TEC', 'zue', 4.2, 3.8, 'em_campo', 0.2, [['V','Vitória',1,3],['CA','Cartão amarelo',1,-1]]],
  ['t5', 'Cabeça Fria', 'TEC', 'bon', 4.8, 4.3, 'saiu', 0, [['E','Empate',1,1],['V','Vitória',1,3]]],
  ['t6', 'Cientista', 'TEC', 'mal', 3.8, 3.4, 'em_campo', 0.1, [['E','Empate',1,1]]],
  ['t7', 'Motivador', 'TEC', 'pan', 4.4, 3.9, 'em_campo', -0.2, [['V','Vitória',1,3],['CA','Cartão amarelo',1,-1]]],
  ['t8', 'Inteligência', 'TEC', 'cor', 3.4, 3.1, 'nao_entrou', 0, []]
];

var players = _players.map(function (r) {
  var scouts = r[8].map(function (s) { return { s: s[0], n: s[1], q: s[2], p: s[3] }; });
  return {
    id: r[0], apelido: r[1], posicao: r[2], clubeId: r[3],
    preco: r[4], media: r[5], status: r[6], variacao: r[7], scouts: scouts,
    pontos: RB.computePontos(scouts)
  };
});

var playersById = {};
players.forEach(function (p) { playersById[p.id] = p; });
var clubsById = {};
RB.CLUBS.forEach(function (c) { clubsById[c.id] = c; });

RB.DATA = {
  COMPETITION: { nome: 'Resenha BMP', temporada: 2026, rodada: 16, totalRodadas: 38, mercado: '09/04 | 23:30' },
  CLUBS: RB.CLUBS,
  players: players,
  playersById: playersById,
  clubsById: clubsById,

  DEFAULT_LINEUP: {
    esquema: '4-3-3',
    slots: {},
    bench: {},
    capitao: null,
    vice: null,
    reservaOuro: null
  },

  MATCHES: [
    { id: 'j1', casa: 'bmp', fora: 'res', placarCasa: 2, placarFora: 1, status: 'live', minuto: 67, quando: 'Hoje, 12/04 | 16:00', countCasa: 1 },
    { id: 'j2', casa: 'zap', fora: 'zue', placarCasa: 0, placarFora: 0, status: 'live', minuto: 34, quando: 'Hoje, 12/04 | 16:00', countFora: 1 },
    { id: 'j3', casa: 'cor', fora: 'pan', placarCasa: 1, placarFora: 1, status: 'live', minuto: 45, quando: 'Hoje, 12/04 | 18:30', countCasa: 1, countFora: 1 },
    { id: 'j4', casa: 'bon', fora: 'mal', placarCasa: 3, placarFora: 2, status: 'done', minuto: 90, quando: 'Ontem, 11/04 | 21:30' },
    { id: 'j5', casa: 'pan', fora: 'bon', placarCasa: 0, placarFora: 0, status: 'sched', hora: '21:30', quando: 'Amanhã, 13/04 | 21:30', countCasa: 1 },
    { id: 'j6', casa: 'mal', fora: 'zap', placarCasa: 0, placarFora: 0, status: 'sched', hora: '16:00', quando: 'Amanhã, 13/04 | 16:00' },
    { id: 'j7', casa: 'res', fora: 'cor', placarCasa: 0, placarFora: 0, status: 'sched', hora: '18:30', quando: 'Amanhã, 13/04 | 18:30', countFora: 1 },
    { id: 'j8', casa: 'zue', fora: 'bmp', placarCasa: 0, placarFora: 0, status: 'sched', hora: '21:30', quando: 'Amanhã, 13/04 | 21:30' }
  ],

  LEAGUES: [
    {
      id: 'liga-da-resenha', nome: 'Liga da Resenha', formato: 'Pontos corridos', codigo: 'RESENHA',
      membros: [
        { nome: 'Vini', time: 'Vini dos Teclados', pts: 142.5 },
        { nome: 'Léo', time: 'Léo na Área', pts: 136.0 },
        { nome: 'Bia', time: 'Bia do Bonde', pts: 129.7 },
        { nome: 'Pedrão', time: 'Pedrão Foguete', pts: 121.3 },
        { nome: 'Nanda', time: 'Nanda FC', pts: 116.8 },
        { me: true },
        { nome: 'Jhow', time: 'Jhow Tricolor', pts: 112.4 },
        { nome: 'Kaio', time: 'Kaio Karter', pts: 108.1 },
        { nome: 'Duda', time: 'Duda Camisa 10', pts: 101.6 },
        { nome: 'Rafa', time: 'Rafa Resenha', pts: 95.2 },
        { nome: 'Tati', time: 'Tati do Gol', pts: 88.7 },
        { nome: 'Gugu', time: 'Gugu Lanterna', pts: 79.3 }
      ]
    },
    {
      id: 'bonde-do-bmp', nome: 'Bonde do BMP', formato: 'Mensal', codigo: 'BMP2026',
      membros: [
        { nome: 'Vini', time: 'Vini dos Teclados', pts: 131.2 },
        { nome: 'Léo', time: 'Léo na Área', pts: 118.4 },
        { me: true },
        { nome: 'Nanda', time: 'Nanda FC', pts: 105.5 },
        { nome: 'Rafa', time: 'Rafa Resenha', pts: 97.1 },
        { nome: 'Gugu', time: 'Gugu Lanterna', pts: 84.0 }
      ]
    },
    {
      id: 'resenha-dos-cria', nome: 'Resenha dos Cria', formato: 'Pontos corridos', codigo: 'CRIA10',
      membros: [
        { nome: 'Pedrão', time: 'Pedrão Foguete', pts: 138.9 },
        { nome: 'Bia', time: 'Bia do Bonde', pts: 127.4 },
        { nome: 'Duda', time: 'Duda Camisa 10', pts: 119.0 },
        { me: true },
        { nome: 'Kaio', time: 'Kaio Karter', pts: 104.8 },
        { nome: 'Tati', time: 'Tati do Gol', pts: 93.6 },
        { nome: 'Jhow', time: 'Jhow Tricolor', pts: 90.2 },
        { nome: 'Gugu', time: 'Gugu Lanterna', pts: 81.7 }
      ]
    }
  ],

  BOT_POOL: [
    ['Vini', 'Vini dos Teclados'], ['Léo', 'Léo na Área'], ['Bia', 'Bia do Bonde'],
    ['Pedrão', 'Pedrão Foguete'], ['Nanda', 'Nanda FC'], ['Jhow', 'Jhow Tricolor'],
    ['Kaio', 'Kaio Karter'], ['Duda', 'Duda Camisa 10'], ['Rafa', 'Rafa Resenha'], ['Gugu', 'Gugu Lanterna']
  ],

  seedResenhas: function () {
    var now = Date.now(), min = 60000;
    return [
      {
        id: 'r1', autor: 'Vini', time: 'Vini dos Teclados', meu: false, ts: now - 6 * min,
        texto: 'O time do Léo tá com 3 jogadores do mesmo clube e ele jura que é estratégia. Confia.',
        reacoes: { haha: 14, quente: 3, aplausos: 2 }, minhas: [],
        comments: [
          { id: 'c1', autor: 'Léo', texto: 'Estratégia de quem vai ficar em último kkkk', ts: now - 5 * min },
          { id: 'c2', autor: 'Vini', texto: 'Fala o homem que escalou o Luva de Aço', ts: now - 4 * min }
        ]
      },
      {
        id: 'r2', autor: 'Léo', time: 'Léo na Área', meu: false, ts: now - 22 * min,
        texto: 'Capitão fez -1,3 e o cara ainda teve coragem de postar print do time. Respeito.',
        reacoes: { haha: 21, quente: 9, aplausos: 4 }, minhas: [],
        comments: [
          { id: 'c3', autor: 'Bia', texto: 'Posta o print sim, covarde', ts: now - 18 * min }
        ]
      },
      {
        id: 'r3', autor: 'Bia', time: 'Bia do Bonde', meu: false, ts: now - 48 * min,
        texto: 'Mercado fechou e agora é só rezar pro reserva de ouro entrar. A fé não pode faltar.',
        reacoes: { haha: 8, quente: 5, aplausos: 6 }, minhas: [],
        comments: []
      },
      {
        id: 'r4', autor: 'Pedrão', time: 'Pedrão Foguete', meu: false, ts: now - 75 * min,
        texto: 'Alguém avisa o Vini que o lateral dele tomou cartão vermelho aos 3 minutos do primeiro tempo?',
        reacoes: { haha: 17, quente: 4, aplausos: 1 }, minhas: [],
        comments: []
      },
      {
        id: 'r5', autor: 'Nanda', time: 'Nanda FC', meu: false, ts: now - 130 * min,
        texto: 'A liga tá tão apertada que a diferença do 1º pro 10º é um pênalti perdido.',
        reacoes: { haha: 6, quente: 2, aplausos: 9 }, minhas: [],
        comments: []
      }
    ];
  }
};
