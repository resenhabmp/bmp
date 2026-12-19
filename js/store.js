/* ============================================================
   RESENHA BMP — ESTADO LOCAL (localStorage)
   Escalação no formato do app real: esquema, titulares (slots),
   reservas (bench), capitão, vice e reserva de ouro.
   ============================================================ */
window.RB = window.RB || {};

RB.store = (function () {
  var KEY = 'resenha-bmp:v1';
  var state = null;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function emptyLineup() { return clone(RB.DATA.DEFAULT_LINEUP); }

  function defaults() {
    return {
      session: { logged: false, nome: 'Resenha', timeNome: 'Resenha BMP FC' },
      coachProfile: { nome: '', timeNome: '', temporada: '2027', ranking: '—', escudo: '', siglaEscudo: '', foto: '', cores: [], camisaA: '', camisaB: '' },
      lineup: emptyLineup(),
      lineupSavedAt: null,
      resenhas: RB.DATA.seedResenhas(),
      ligas: [],
      config: { notifGols: true, notifEscalacao: true, notifResenha: false },
      createdAt: Date.now()
    };
  }

  function isTitular(lineup, id) {
    if (!id || !lineup || !lineup.slots) return false;
    return Object.keys(lineup.slots).some(function (k) { return lineup.slots[k] === id; });
  }

  function isReserva(lineup, id) {
    if (!id || !lineup || !lineup.bench) return false;
    return Object.keys(lineup.bench).some(function (k) { return lineup.bench[k] === id; });
  }

  /* Sanitiza a escalação: descarta ids inválidos, posição errada e duplicados.
     Também migra o formato antigo { slots, capitao, vice } para o novo. */
  function sanitizeLineup(l) {
    var out = emptyLineup();
    if (!l || typeof l !== 'object') return out;
    var playersById = RB.DATA.playersById;

    out.esquema = RB.formacaoById(l.esquema).id;
    var defs = RB.slotDefs(out.esquema);
    var benchPos = RB.benchPositions(out.esquema);
    var used = {};

    if (l.slots && typeof l.slots === 'object') {
      defs.forEach(function (d) {
        var id = l.slots[d.id];
        var p = playersById[id];
        if (p && p.posicao === d.pos && !used[id]) {
          out.slots[d.id] = id;
          used[id] = true;
        }
      });
    }
    if (l.bench && typeof l.bench === 'object') {
      benchPos.forEach(function (pos) {
        var id = l.bench[pos];
        var p = playersById[id];
        if (p && p.posicao === pos && !used[id]) {
          out.bench[pos] = id;
          used[id] = true;
        }
      });
    }

    var cap = playersById[l.capitao];
    if (cap && cap.posicao !== 'TEC' && isTitular(out, cap.id)) out.capitao = cap.id;
    var vice = playersById[l.vice];
    if (vice && vice.posicao !== 'TEC' && vice.id !== out.capitao && isTitular(out, vice.id)) out.vice = vice.id;
    var ouro = playersById[l.reservaOuro];
    if (ouro && isReserva(out, ouro.id)) out.reservaOuro = ouro.id;

    return out;
  }

  function load() {
    state = null;
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) state = JSON.parse(raw);
    } catch (e) { state = null; }
    if (!state || typeof state !== 'object') state = defaults();
    var d = defaults();
    ['session', 'lineup', 'resenhas', 'ligas', 'config'].forEach(function (k) {
      if (state[k] == null) state[k] = d[k];
    });
    if (!state.session || typeof state.session !== 'object') state.session = d.session;
    state.coachProfile = Object.assign({}, d.coachProfile, state.coachProfile || {});
    if (state.coachProfile.temporada === '2026/27') state.coachProfile.temporada = '2027';
    if (!state.config || typeof state.config !== 'object') state.config = d.config;
    if (!Array.isArray(state.resenhas)) state.resenhas = d.resenhas;
    if (!Array.isArray(state.ligas)) state.ligas = [];
    state.lineup = sanitizeLineup(state.lineup);
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  load();

  /* Remove um jogador de qualquer vaga (titular ou banco) antes de encaixar em outra */
  function takeOut(playerId) {
    if (!playerId) return;
    var L = state.lineup;
    Object.keys(L.slots).forEach(function (k) { if (L.slots[k] === playerId) delete L.slots[k]; });
    Object.keys(L.bench).forEach(function (k) { if (L.bench[k] === playerId) delete L.bench[k]; });
    fixRoles();
  }

  /* Mantém capitão/vice só entre titulares e reserva de ouro só no banco */
  function fixRoles() {
    var L = state.lineup;
    if (L.capitao && !isTitular(L, L.capitao)) L.capitao = null;
    if (L.vice && !isTitular(L, L.vice)) L.vice = null;
    if (L.capitao && L.vice === L.capitao) L.vice = null;
    if (L.reservaOuro && !isReserva(L, L.reservaOuro)) L.reservaOuro = null;
  }

  var api = {
    get state() { return state; },
    save: save,
    reset: function () { state = defaults(); save(); },
    login: function (nome) {
      state.session.logged = true;
      if (nome) state.session.nome = nome;
      save();
    },
    logout: function () { state.session.logged = false; save(); },

    /* ---------- Escalação ---------- */
    setSlot: function (slotId, playerId) {
      var L = state.lineup;
      var def = RB.slotDefById(L.esquema, slotId);
      if (!def) return;
      if (playerId) {
        var p = RB.DATA.playersById[playerId];
        if (!p || p.posicao !== def.pos) return;
        takeOut(playerId);
        L.slots[slotId] = playerId;
      } else {
        delete L.slots[slotId];
      }
      fixRoles();
      save();
    },
    setBench: function (pos, playerId) {
      var L = state.lineup;
      var benchPos = RB.benchPositions(L.esquema);
      if (benchPos.indexOf(pos) < 0) return;
      if (playerId) {
        var p = RB.DATA.playersById[playerId];
        if (!p || p.posicao !== pos) return;
        takeOut(playerId);
        L.bench[pos] = playerId;
      } else {
        delete L.bench[pos];
      }
      fixRoles();
      save();
    },
    setEsquema: function (formacaoId) {
      state.lineup = sanitizeLineup(RB.rebuildForFormacao(state.lineup, formacaoId, RB.DATA.playersById));
      save();
    },
    setCapitao: function (playerId) {
      var L = state.lineup;
      var p = RB.DATA.playersById[playerId];
      if (p && p.posicao !== 'TEC' && isTitular(L, playerId)) {
        if (L.vice === playerId) L.vice = L.capitao || null;
        L.capitao = playerId;
        fixRoles();
        save();
      }
    },
    setVice: function (playerId) {
      var L = state.lineup;
      var p = RB.DATA.playersById[playerId];
      if (p && p.posicao !== 'TEC' && isTitular(L, playerId)) {
        if (L.capitao === playerId) L.capitao = L.vice || null;
        L.vice = playerId;
        fixRoles();
        save();
      }
    },
    setReservaOuro: function (playerId) {
      var L = state.lineup;
      if (!playerId) { L.reservaOuro = null; save(); return; }
      if (isReserva(L, playerId)) {
        L.reservaOuro = playerId;
        save();
      }
    },
    applyLineup: function (newLineup) {
      state.lineup = sanitizeLineup(newLineup);
      save();
    },
    clearLineup: function () {
      var esquema = state.lineup.esquema;
      state.lineup = emptyLineup();
      state.lineup.esquema = esquema;
      save();
    },
    markSaved: function () {
      state.lineupSavedAt = Date.now();
      save();
    },

    /* ---------- Resenhas ---------- */
    addResenha: function (texto) {
      var p = {
        id: 'r' + Date.now(),
        autor: state.session.nome,
        time: state.session.timeNome,
        meu: true,
        ts: Date.now(),
        texto: texto,
        reacoes: { haha: 0, quente: 0, aplausos: 0 },
        minhas: [],
        comments: []
      };
      state.resenhas.unshift(p);
      save();
      return p;
    },
    deleteResenha: function (id) {
      state.resenhas = state.resenhas.filter(function (p) { return p.id !== id; });
      save();
    },
    toggleReacao: function (id, tipo) {
      var p = state.resenhas.filter(function (x) { return x.id === id; })[0];
      if (!p) return;
      var has = p.minhas.indexOf(tipo) >= 0;
      if (has) {
        p.minhas = p.minhas.filter(function (t) { return t !== tipo; });
        p.reacoes[tipo] = Math.max(0, (p.reacoes[tipo] || 0) - 1);
      } else {
        p.minhas.push(tipo);
        p.reacoes[tipo] = (p.reacoes[tipo] || 0) + 1;
      }
      save();
    },
    addComentario: function (postId, texto) {
      var p = state.resenhas.filter(function (x) { return x.id === postId; })[0];
      if (!p) return null;
      var c = { id: 'c' + Date.now(), autor: state.session.nome, texto: texto, ts: Date.now() };
      p.comments.push(c);
      save();
      return c;
    },

    /* ---------- Ligas ---------- */
    allLeagues: function () {
      return RB.DATA.LEAGUES.concat(state.ligas || []);
    },
    findLeague: function (id) {
      return api.allLeagues().filter(function (l) { return l.id === id; })[0] || null;
    },
    addLeague: function (liga) {
      state.ligas = state.ligas || [];
      state.ligas.unshift(liga);
      save();
      return liga;
    },
    joinLeague: function (codigo) {
      var code = String(codigo || '').trim().toUpperCase();
      if (code.length < 4) return { error: 'Código inválido. Use pelo menos 4 caracteres.' };
      var existing = api.allLeagues().filter(function (l) { return l.codigo === code; })[0];
      if (existing) return { liga: existing, already: true };
      var seed = 0;
      for (var i = 0; i < code.length; i++) seed = (seed * 31 + code.charCodeAt(i)) % 997;
      var membros = [{ me: true }];
      RB.DATA.BOT_POOL.slice(0, 5).forEach(function (b, idx) {
        var pts = Math.round((78 + ((seed + idx * 37) % 58) + (idx % 3) * 0.5) * 10) / 10;
        membros.push({ nome: b[0], time: b[1], pts: pts });
      });
      var liga = {
        id: 'custom-' + Date.now(), nome: 'Liga ' + code, formato: 'Pontos corridos',
        codigo: code, membros: membros
      };
      api.addLeague(liga);
      return { liga: liga };
    },

    /* ---------- Config ---------- */
    updateCoachProfile: function (patch) {
      if (!patch || typeof patch !== 'object') return;
      Object.keys(patch).forEach(function (key) {
        if (['nome','timeNome','temporada','ranking','escudo','siglaEscudo','foto','camisaA','camisaB'].indexOf(key) >= 0) state.coachProfile[key] = String(patch[key] == null ? '' : patch[key]);
        if (key === 'cores' && Array.isArray(patch.cores)) state.coachProfile.cores = patch.cores.slice(0, 3);
      });
      save();
    },
    updateProfile: function (nome, timeNome) {
      if (nome) state.session.nome = nome;
      if (timeNome) state.session.timeNome = timeNome;
      save();
    },
    applyAuthenticatedUser: function (user) {
      if (!user || !user.username) return;
      var fullName = [user.first_name, user.last_name].filter(Boolean).join(' ').trim();
      var team = user.team || {};
      var teamName = team.name || 'SEU TIME';
      var folder = String(team.visual_profile || ('img/tecnicos/' + user.username)).trim();
      folder = folder.replace(/^\.\//, '').replace(/\/$/, '');
      var initials = teamName.split(/\s+/).filter(Boolean).slice(0, 2).map(function (part) {
        return part.charAt(0).toUpperCase();
      }).join('') || 'FC';
      state.session.logged = true;
      state.session.nome = fullName || user.username;
      state.session.timeNome = teamName;
      state.coachProfile = Object.assign({}, state.coachProfile, {
        nome: fullName || user.username,
        timeNome: teamName,
        escudo: './' + folder + '/escudo.png',
        siglaEscudo: initials,
        temporada: '2027',
        ranking: '—',
        foto: './' + folder + '/tecnico.png',
        camisaA: './' + folder + '/1A.png',
        camisaB: './' + folder + '/1B.png',
        cores: Array.isArray(team.colors) ? team.colors.slice(0, 3) : []
      });
      save();
    },
    setConfig: function (key, val) {
      state.config[key] = val;
      save();
    }
  };

  return api;
})();
