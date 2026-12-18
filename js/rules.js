/* ============================================================
   RESENHA BMP — REGRAS DO JOGO (espelho do app real)
   Formações, titulares + técnico, 5 reservas, capitão/vice,
   reserva de ouro, limite por clube e orçamento.
   ============================================================ */
window.RB = window.RB || {};

RB.RULES = {
  orcamento: 100.0,               // C$ 100,00 para os titulares
  limitePorClube: 3,              // máx. de atletas do mesmo clube (titulares + reservas)
  multiplicadorCapitao: 2,        // capitão pontua em dobro
  multiplicadorVice: 1.5,         // vice só multiplica se o capitão não entrar em campo

  formacoes: [
    { id: '3-4-3', label: '3-4-3', zag: 3, lat: 0, mei: 4, ata: 3 },
    { id: '3-5-2', label: '3-5-2', zag: 3, lat: 0, mei: 5, ata: 2 },
    { id: '4-3-3', label: '4-3-3', zag: 2, lat: 2, mei: 3, ata: 3 },
    { id: '4-4-2', label: '4-4-2', zag: 2, lat: 2, mei: 4, ata: 2 },
    { id: '4-5-1', label: '4-5-1', zag: 2, lat: 2, mei: 5, ata: 1 },
    { id: '5-3-2', label: '5-3-2', zag: 3, lat: 2, mei: 3, ata: 2 },
    { id: '5-4-1', label: '5-4-1', zag: 3, lat: 2, mei: 4, ata: 1 }
  ]
};

/* Formação a partir do id (fallback 4-3-3) */
RB.formacaoById = function (id) {
  var list = RB.RULES.formacoes;
  for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
  return list[2];
};

RB.formacaoAtual = function (lineup) {
  return RB.formacaoById(lineup && lineup.esquema);
};

/* Posições do banco: GOL, ZAG, LAT (se a formação tiver lateral), MEI, ATA */
RB.benchPositions = function (formacao) {
  var f = typeof formacao === 'string' ? RB.formacaoById(formacao) : (formacao || RB.formacaoById('4-3-3'));
  var out = ['GOL', 'ZAG'];
  if (f.lat > 0) out.push('LAT');
  out.push('MEI', 'ATA');
  return out;
};

/* ============================================================
   POSIÇÕES DO CAMPO
   As coordenadas editáveis ficam no bloco window.FORMACOES
   do index.html. Este código apenas lê e aplica os valores.
   ============================================================ */
RB.slotDefs = function (formacao) {
  var f = typeof formacao === 'string' ? RB.formacaoById(formacao) : (formacao || RB.formacaoById('4-3-3'));
  var defs = [], xs;
  var layout = (window.FORMACOES && window.FORMACOES[f.id]) || {};

  function add(id, pos, top, left) {
    var custom = layout[id] || {};
    var finalTop = typeof custom.top === 'number' ? custom.top : top;
    var finalLeft = typeof custom.left === 'number' ? custom.left : left;
    defs.push({ id: id, pos: pos, top: finalTop, left: finalLeft });
  }

  function line(pos, count, top, positions) {
    for (var j = 0; j < count; j++) add(pos + (j + 1), pos, top, positions[j]);
  }

  if (f.ata === 1) xs = [50];
  else if (f.ata === 2) xs = [32, 68];
  else xs = [20, 50, 80];
  line('ATA', f.ata, 12, xs);

  if (f.mei === 5) xs = [8, 29, 50, 71, 92];
  else if (f.mei === 4) xs = [15, 38, 62, 85];
  else xs = [25, 50, 75];
  line('MEI', f.mei, 36, xs);

  if (f.lat > 0) {
    add('LAT1', 'LAT', 60, 8);
    xs = f.zag === 3 ? [30, 50, 70] : [36, 64];
    for (var i = 0; i < f.zag; i++) add('ZAG' + (i + 1), 'ZAG', 60, xs[i]);
    add('LAT2', 'LAT', 60, 92);
  } else {
    xs = f.zag === 3 ? [22, 50, 78] : [36, 64];
    for (var k = 0; k < f.zag; k++) add('ZAG' + (k + 1), 'ZAG', 60, xs[k]);
  }

  add('GOL', 'GOL', 84, 50);
  add('TEC', 'TEC', 84, 84.5);
  return defs;
};

RB.slotDefById = function (formacao, slotId) {
  var defs = RB.slotDefs(formacao);
  for (var i = 0; i < defs.length; i++) if (defs[i].id === slotId) return defs[i];
  return null;
};

/* Pontuação de um jogador a partir dos scouts: [{ q, p }] */
RB.computePontos = function (scouts) {
  if (!scouts || !scouts.length) return 0;
  return Math.round(scouts.reduce(function (acc, s) { return acc + s.q * s.p; }, 0) * 100) / 100;
};

RB.startersPrice = function (lineup, playersById) {
  var slots = (lineup && lineup.slots) || {};
  var sum = 0;
  Object.keys(slots).forEach(function (k) {
    var p = playersById[slots[k]];
    if (p) sum += p.preco;
  });
  return Math.round(sum * 100) / 100;
};

/* Conta atletas por clube (titulares + reservas, sem técnico) */
RB.clubeCounts = function (lineup, playersById) {
  var counts = {};
  var ids = [];
  var slots = (lineup && lineup.slots) || {};
  var bench = (lineup && lineup.bench) || {};
  Object.keys(slots).forEach(function (k) { if (slots[k]) ids.push(slots[k]); });
  Object.keys(bench).forEach(function (k) { if (bench[k]) ids.push(bench[k]); });
  ids.forEach(function (id) {
    var p = playersById[id];
    if (!p || p.posicao === 'TEC') return;
    counts[p.clubeId] = (counts[p.clubeId] || 0) + 1;
  });
  return counts;
};

RB.clubeAcimaDoLimite = function (lineup, playersById) {
  var counts = RB.clubeCounts(lineup, playersById);
  var limit = RB.RULES.limitePorClube;
  var keys = Object.keys(counts);
  for (var i = 0; i < keys.length; i++) {
    if (counts[keys[i]] > limit) return { clubeId: keys[i], total: counts[keys[i]] };
  }
  return null;
};

/* Teto do reserva: não pode custar mais que o titular mais barato da posição */
RB.tetoReserva = function (lineup, pos, playersById) {
  var slots = (lineup && lineup.slots) || {};
  var prices = [];
  Object.keys(slots).forEach(function (k) {
    var p = playersById[slots[k]];
    if (p && p.posicao === pos) prices.push(p.preco);
  });
  if (!prices.length) return null;
  return Math.min.apply(null, prices);
};

RB.isReserva = function (lineup, playerId) {
  var bench = (lineup && lineup.bench) || {};
  return Object.keys(bench).some(function (k) { return bench[k] === playerId; });
};

/* Calcula o time: titulares (com técnico), capitão/vice e reserva de ouro */
RB.computeTeam = function (lineup, playersById) {
  var R = RB.RULES;
  var slots = (lineup && lineup.slots) || {};
  var bench = (lineup && lineup.bench) || {};
  var capId = lineup && lineup.capitao;
  var viceId = lineup && lineup.vice;
  var starters = [];
  var preco = 0, benchPreco = 0;

  Object.keys(slots).forEach(function (slotId) {
    var p = playersById[slots[slotId]];
    if (!p) return;
    starters.push(p);
    preco += p.preco;
  });
  Object.keys(bench).forEach(function (pos) {
    var p = playersById[bench[pos]];
    if (p) benchPreco += p.preco;
  });

  var capPlayer = null, vicePlayer = null;
  starters.forEach(function (p) {
    if (p.id === capId) capPlayer = p;
    if (p.id === viceId) vicePlayer = p;
  });

  var capEntrou = !!(capPlayer && capPlayer.status !== 'nao_entrou');
  var base = 0, total = 0, capPts = 0, emCampo = 0;

  starters.forEach(function (p) {
    var mult = 1;
    if (capPlayer && p.id === capPlayer.id && capEntrou) mult = R.multiplicadorCapitao;
    else if (vicePlayer && p.id === vicePlayer.id && !capEntrou) mult = R.multiplicadorVice;
    base += p.pontos;
    total += p.pontos * mult;
    if (capPlayer && p.id === capPlayer.id && capEntrou) capPts = p.pontos * (R.multiplicadorCapitao - 1);
    if (p.posicao !== 'TEC' && p.status !== 'nao_entrou') emCampo += 1;
  });

  /* Reserva de ouro: se entrou e pontuou mais que o pior titular da posição,
     entra no lugar dele e rende a diferença. */
  var ouro = playersById[lineup && lineup.reservaOuro] || null;
  var ouroBonus = 0, ouroEntrou = false;
  if (ouro && RB.isReserva(lineup, ouro.id) && ouro.status !== 'nao_entrou') {
    var same = starters.filter(function (p) { return p.posicao === ouro.posicao; });
    if (same.length) {
      same.sort(function (a, b) { return a.pontos - b.pontos; });
      var worst = same[0];
      if (ouro.pontos > worst.pontos) {
        ouroEntrou = true;
        ouroBonus = Math.round((ouro.pontos - worst.pontos) * 100) / 100;
        total += ouroBonus;
      }
    }
  }

  return {
    total: Math.round(total * 100) / 100,
    base: Math.round(base * 100) / 100,
    bonusCapitao: Math.round(capPts * 100) / 100,
    bonusOuro: ouroBonus,
    ouroEntrou: ouroEntrou,
    preco: Math.round(preco * 100) / 100,
    benchPreco: Math.round(benchPreco * 100) / 100,
    patrimonio: R.orcamento,
    saldo: Math.round((R.orcamento - preco) * 100) / 100,
    emCampo: emCampo,
    capitao: capPlayer,
    vice: vicePlayer,
    capEntrou: capEntrou,
    reservaOuro: ouro
  };
};

/* Validação antes de salvar (mensagens curtas) */
RB.validateLineup = function (lineup, playersById) {
  var R = RB.RULES;
  var f = RB.formacaoAtual(lineup);
  var defs = RB.slotDefs(f);
  var benchPos = RB.benchPositions(f);
  var issues = [];
  var filled = 0;

  defs.forEach(function (d) { if (playersById[lineup.slots[d.id]]) filled += 1; });
  function faltam(n, singular, plural) {
    return n === 1 ? 'Falta 1 ' + singular : 'Faltam ' + n + ' ' + plural;
  }
  if (filled < defs.length) issues.push(faltam(defs.length - filled, 'titular', 'titulares'));
  var benchFilled = 0;
  benchPos.forEach(function (pos) { if (playersById[lineup.bench[pos]]) benchFilled += 1; });
  if (benchFilled < benchPos.length) issues.push(faltam(benchPos.length - benchFilled, 'reserva', 'reservas'));

  function isTitularValido(id) {
    if (!id || !playersById[id]) return false;
    if (playersById[id].posicao === 'TEC') return false;
    return Object.keys(lineup.slots || {}).some(function (k) { return lineup.slots[k] === id; });
  }
  var cap = playersById[lineup.capitao] || null;
  var vice = playersById[lineup.vice] || null;
  if ((lineup.capitao || lineup.vice) && !isTitularValido(lineup.capitao)) issues.push('Escolha um capitão');
  if ((lineup.capitao || lineup.vice) && !isTitularValido(lineup.vice)) issues.push('Escolha um vice-capitão');
  if (filled === defs.length) {
    if (!isTitularValido(lineup.capitao)) { if (issues.indexOf('Escolha um capitão') < 0) issues.push('Escolha um capitão'); }
    if (!isTitularValido(lineup.vice)) { if (issues.indexOf('Escolha um vice-capitão') < 0) issues.push('Escolha um vice-capitão'); }
    if (cap && vice && cap.id === vice.id) issues.push('Capitão e vice não podem ser o mesmo');
  }
  if (lineup.reservaOuro && !RB.isReserva(lineup, lineup.reservaOuro)) issues.push('Reserva de ouro inválida');

  var preco = RB.startersPrice(lineup, playersById);
  if (preco > R.orcamento + 0.004) issues.push('Acima do orçamento em C$ ' + (preco - R.orcamento).toFixed(2).replace('.', ','));

  var over = RB.clubeAcimaDoLimite(lineup, playersById);
  if (over) {
    var club = RB.DATA.clubsById[over.clubeId] || { nome: over.clubeId };
    issues.push('Limite de ' + R.limitePorClube + ' do ' + club.nome);
  }

  benchPos.forEach(function (pos) {
    var p = playersById[lineup.bench[pos]];
    if (!p) return;
    var teto = RB.tetoReserva(lineup, pos, playersById);
    if (teto != null && p.preco > teto + 0.004) {
      issues.push('Reserva ' + pos + ' acima do teto (C$ ' + teto.toFixed(2).replace('.', ',') + ')');
    }
  });

  return issues;
};

/* Reorganiza titulares/reservas ao trocar de formação */
RB.rebuildForFormacao = function (lineup, formacaoId, playersById) {
  var f = RB.formacaoById(formacaoId);
  var defs = RB.slotDefs(f);
  var newLineup = {
    esquema: f.id,
    slots: {},
    bench: {},
    capitao: lineup.capitao,
    vice: lineup.vice,
    reservaOuro: lineup.reservaOuro
  };
  var benchPos = RB.benchPositions(f);
  var kept = {};

  /* Mantém jogadores por posição, preenchendo as vagas na ordem */
  var byPos = {};
  Object.keys(lineup.slots || {}).forEach(function (slotId) {
    var p = playersById[lineup.slots[slotId]];
    if (!p) return;
    (byPos[p.posicao] = byPos[p.posicao] || []).push(p);
  });

  defs.forEach(function (d) {
    var list = byPos[d.pos] || [];
    var p = null;
    for (var i = 0; i < list.length; i++) {
      if (!kept[list[i].id]) { p = list[i]; break; }
    }
    if (p) {
      newLineup.slots[d.id] = p.id;
      kept[p.id] = true;
    }
  });

  /* Excedentes vão para o banco da posição, se couber */
  Object.keys(byPos).forEach(function (pos) {
    byPos[pos].forEach(function (p) {
      if (kept[p.id]) return;
      if (benchPos.indexOf(pos) >= 0 && !newLineup.bench[pos]) {
        newLineup.bench[pos] = p.id;
        kept[p.id] = true;
      }
    });
  });

  /* Reservas que continuam valendo (posição ainda existe) */
  benchPos.forEach(function (pos) {
    if (newLineup.bench[pos]) return;
    var old = (lineup.bench || {})[pos];
    if (old && playersById[old] && !kept[old]) {
      newLineup.bench[pos] = old;
      kept[old] = true;
    }
  });

  if (newLineup.capitao && !Object.keys(newLineup.slots).some(function (k) { return newLineup.slots[k] === newLineup.capitao; })) {
    newLineup.capitao = null;
  }
  if (newLineup.vice && !Object.keys(newLineup.slots).some(function (k) { return newLineup.slots[k] === newLineup.vice; })) {
    newLineup.vice = null;
  }
  if (newLineup.reservaOuro && !Object.keys(newLineup.bench).some(function (k) { return newLineup.bench[k] === newLineup.reservaOuro; })) {
    newLineup.reservaOuro = null;
  }
  return newLineup;
};

/* Time automático: melhores titulares dentro do orçamento e do limite por clube,
   depois reservas baratos respeitando o teto. */
RB.autoLineup = function (lineup, playersById) {
  var R = RB.RULES;
  var f = RB.formacaoAtual(lineup);
  var defs = RB.slotDefs(f);
  var benchPos = RB.benchPositions(f);
  var all = RB.DATA.players;

  function candidates(pos) {
    return all.filter(function (p) { return p.posicao === pos; })
      .sort(function (a, b) { return b.pontos - a.pontos || a.preco - b.preco; });
  }

  var picks = {};
  var used = {};

  /* 1) melhores por posição */
  defs.forEach(function (d) {
    var list = candidates(d.pos);
    for (var i = 0; i < list.length; i++) {
      if (!used[list[i].id]) {
        picks[d.id] = list[i];
        used[list[i].id] = true;
        break;
      }
    }
  });
  if (Object.keys(picks).length < defs.length) return null;

  function totalPrice() {
    var sum = 0;
    Object.keys(picks).forEach(function (k) { sum += picks[k].preco; });
    return Math.round(sum * 100) / 100;
  }
  function counts() {
    var c = {};
    Object.keys(picks).forEach(function (k) {
      var p = picks[k];
      if (p.posicao === 'TEC') return;
      c[p.clubeId] = (c[p.clubeId] || 0) + 1;
    });
    return c;
  }

  function bestSwap(fromSlot, filterFn) {
    var current = picks[fromSlot];
    var list = candidates(current.posicao);
    for (var i = 0; i < list.length; i++) {
      var cand = list[i];
      if (used[cand.id]) continue;
      if (!filterFn(cand)) continue;
      return cand;
    }
    return null;
  }

  /* 2) corrige orçamento trocando pelo mais barato com menor perda */
  var guard = 0;
  while (totalPrice() > R.orcamento + 0.004 && guard++ < 200) {
    var best = null;
    Object.keys(picks).forEach(function (slotId) {
      var cur = picks[slotId];
      var list = candidates(cur.posicao);
      for (var i = 0; i < list.length; i++) {
        var cand = list[i];
        if (used[cand.id] || cand.preco >= cur.preco) continue;
        var loss = cur.pontos - cand.pontos;
        if (!best || loss < best.loss) best = { slotId: slotId, cand: cand, loss: loss };
        break;
      }
    });
    if (!best) return null;
    used[picks[best.slotId].id] = false;
    picks[best.slotId] = best.cand;
    used[best.cand.id] = true;
  }

  /* 3) corrige limite por clube */
  guard = 0;
  while (guard++ < 200) {
    var c = counts();
    var over = null;
    Object.keys(c).forEach(function (club) { if (c[club] > R.limitePorClube) over = club; });
    if (!over) break;
    var swap = null;
    Object.keys(picks).forEach(function (slotId) {
      var cur = picks[slotId];
      if (cur.clubeId !== over || cur.posicao === 'TEC') return;
      var list = candidates(cur.posicao);
      for (var i = 0; i < list.length; i++) {
        var cand = list[i];
        if (used[cand.id] || cand.clubeId === over) continue;
        var cc = counts();
        if ((cc[cand.clubeId] || 0) >= R.limitePorClube) continue;
        var loss = cur.pontos - cand.pontos;
        if (!swap || loss < swap.loss) swap = { slotId: slotId, cand: cand, loss: loss };
        break;
      }
    });
    if (!swap) return null;
    used[picks[swap.slotId].id] = false;
    picks[swap.slotId] = swap.cand;
    used[swap.cand.id] = true;
  }

  if (totalPrice() > R.orcamento + 0.004) return null;

  var slots = {};
  Object.keys(picks).forEach(function (slotId) { slots[slotId] = picks[slotId].id; });

  /* 4) reservas: mais baratos que o teto e dentro do limite por clube */
  var bench = {};
  benchPos.forEach(function (pos) {
    var starters = defs.filter(function (d) { return d.pos === pos; })
      .map(function (d) { return picks[d.id]; }).filter(Boolean);
    var teto = starters.length ? Math.min.apply(null, starters.map(function (p) { return p.preco; })) : null;
    var cc = {};
    Object.keys(slots).forEach(function (k) {
      var p = playersById[slots[k]];
      if (p && p.posicao !== 'TEC') cc[p.clubeId] = (cc[p.clubeId] || 0) + 1;
    });
    var list = candidates(pos).slice().sort(function (a, b) { return a.preco - b.preco || b.pontos - a.pontos; });
    var pickedBench = null;
    for (var i = 0; i < list.length; i++) {
      var cand = list[i];
      if (used[cand.id]) continue;
      if (teto != null && cand.preco > teto + 0.004) continue;
      if ((cc[cand.clubeId] || 0) >= R.limitePorClube) continue;
      pickedBench = cand;
      break;
    }
    if (pickedBench) {
      bench[pos] = pickedBench.id;
      used[pickedBench.id] = true;
      cc[pickedBench.clubeId] = (cc[pickedBench.clubeId] || 0) + 1;
    }

    if (!pickedBench) {
      /* Sem reserva dentro do teto: sobe o titular mais barato da posição
         para o banco e contrata outro titular que caiba no saldo e no limite. */
      var posDefs = defs.filter(function (d) { return d.pos === pos; });
      var cheapDef = null;
      posDefs.forEach(function (d) {
        var p = picks[d.id];
        if (!p) return;
        if (!cheapDef || p.preco < picks[cheapDef.id].preco) cheapDef = d;
      });
      if (cheapDef) {
        var cheap = picks[cheapDef.id];
        var slack = R.orcamento - totalPrice();
        for (var j = 0; j < list.length; j++) {
          var up = list[j];
          if (used[up.id]) continue;
          if (up.preco - cheap.preco > slack + 0.004) continue;
          if ((cc[up.clubeId] || 0) >= R.limitePorClube) continue;
          used[cheap.id] = false;
          picks[cheapDef.id] = up;
          used[up.id] = true;
          slots[cheapDef.id] = up.id;
          bench[pos] = cheap.id;
          used[cheap.id] = true;
          cc[up.clubeId] = (cc[up.clubeId] || 0) + 1;
          pickedBench = cheap;
          break;
        }
      }
    }
  });

  var ordered = Object.keys(slots).map(function (k) { return playersById[slots[k]]; })
    .filter(function (p) { return p && p.posicao !== 'TEC'; })
    .sort(function (a, b) { return b.pontos - a.pontos; });

  var ouro = null;
  var benchPlayers = Object.keys(bench).map(function (k) { return playersById[bench[k]]; })
    .filter(Boolean).sort(function (a, b) { return b.pontos - a.pontos; });

  return {
    esquema: f.id,
    slots: slots,
    bench: bench,
    capitao: ordered[0] ? ordered[0].id : null,
    vice: ordered[1] ? ordered[1].id : null,
    reservaOuro: benchPlayers[0] ? benchPlayers[0].id : null
  };
};

/* Ranking de uma liga com o usuário atual recalculado ao vivo */
RB.buildRanking = function (liga) {
  var st = RB.store.state;
  var myPts = RB.computeTeam(st.lineup, RB.DATA.playersById).total;
  var rows = (liga.membros || []).map(function (m) {
    if (m.me) {
      return { nome: st.session.nome, time: st.session.timeNome, pts: myPts, me: true };
    }
    return { nome: m.nome, time: m.time, pts: m.pts };
  });
  rows.sort(function (a, b) { return b.pts - a.pts; });
  rows.forEach(function (r, i) { r.pos = i + 1; });
  return rows;
};
