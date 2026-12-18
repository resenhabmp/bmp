/* RESENHA BMP — Início (clean: hero compacto, atalhos ilustrados, carrossel de jogos) */
(function () {
  'use strict';
  RB.views.inicio = function (viewEl) {
    var ui = RB.ui, esc = ui.esc, st = RB.store.state;
    var playersById = RB.DATA.playersById;
    var team = RB.computeTeam(st.lineup, playersById);
    var leagues = RB.store.allLeagues();
    var main = leagues[0] || null;
    var mainRows = main ? RB.buildRanking(main) : [];
    var me = null;
    mainRows.forEach(function (r) { if (r.me) me = r; });

    function leagueRow(l) {
      var rk = RB.buildRanking(l);
      var mine = null;
      rk.forEach(function (r) { if (r.me) mine = r; });
      return '<button class="league-row" data-go="ligas">' +
        '<span class="league-row-ico">' + ui.illo('trophy') + '</span>' +
        '<span class="league-row-main"><strong>' + esc(l.nome) + '</strong><small>' + esc(l.formato) + ' · ' + rk.length + ' times</small></span>' +
        '<span class="league-row-right"><strong class="num">' + (mine ? '#' + mine.pos : '—') + '</strong><small>' + ui.fmtPts(mine ? mine.pts : 0) + ' pts</small></span>' +
      '</button>';
    }

    var resenhas = st.resenhas.slice().sort(function (a, b) { return b.ts - a.ts; });
    var resenhaHtml = resenhas.length
      ? resenhas.slice(0, 1).map(function (r) {
          return '<button class="teaser" data-go="resenha">' +
            '<span class="teaser-head">' + ui.avatar(r.autor, 'sm') + '<strong>' + esc(r.autor) + '</strong><span>· ' + ui.relTime(r.ts) + '</span></span>' +
            '<span class="teaser-text">' + esc(r.texto) + '</span>' +
          '</button>';
        }).join('')
      : '<div class="empty">' + ui.icon('chat') + '<strong>A resenha está vazia</strong><small>Seja o primeiro a soltar uma zoeira.</small></div>';

    var capHtml = team.capitao
      ? esc(ui.playerShort(team.capitao)) + (team.capEntrou && team.bonusCapitao ? ' <b class="num">+' + ui.fmtPts(team.bonusCapitao) + '</b>' : '')
      : '—';

    var quickLigaSub = main ? (me ? '#' + me.pos + ' · ' + main.nome : main.nome) : 'Crie ou entre';
    var titulares = 0;
    Object.keys(st.lineup.slots).forEach(function (k) { if (st.lineup.slots[k]) titulares++; });
    var totalVagas = RB.slotDefs(st.lineup.esquema).length;
    var quickEscSub = titulares + '/' + totalVagas + ' · ' + ui.fmtMoney(team.preco);

    viewEl.innerHTML =
      '<p class="hello">Fala, <b>' + esc(st.session.nome) + '</b></p>' +

      '<section class="card orange hero-card">' +
        '<div class="hero-main">' +
          '<div class="hero-kicker">Seu time</div>' +
          '<div class="hero-team">' + esc(st.session.timeNome) + '</div>' +
          '<div class="hero-score"><span class="hero-num num">' + ui.fmtPts(team.total) + '</span><span class="hero-unit">pts</span></div>' +
        '</div>' +
        '<div class="hero-side">' +
          (me ? '<span class="badge pos">#' + me.pos + ' · ' + esc(main.nome) + '</span>' : '') +
          '<span class="hero-illo">' + ui.illo('bolt') + '</span>' +
        '</div>' +
        '<div class="hero-meta">' +
          '<span>Base <b class="num">' + ui.fmtPts(team.base) + '</b></span>' +
          '<span>Cap <b>' + capHtml + '</b></span>' +
          '<span>Vice <b>' + (team.vice ? esc(ui.playerShort(team.vice)) : '—') + '</b></span>' +
        '</div>' +
      '</section>' +

      '<div class="quick-grid">' +
        '<button class="quick-tile" data-go="escalacao">' +
          '<span class="quick-ico">' + ui.illo('shirt') + '</span>' +
          '<span class="quick-main"><strong>Escalação</strong><small>' + esc(quickEscSub) + '</small></span>' +
        '</button>' +
        '<button class="quick-tile" data-go="ligas">' +
          '<span class="quick-ico">' + ui.illo('trophy') + '</span>' +
          '<span class="quick-main"><strong>Ligas</strong><small>' + esc(quickLigaSub) + '</small></span>' +
        '</button>' +
      '</div>' +

      '<div class="section-head"><h2>Jogos</h2><button class="link" data-go="jogos">Todos' + ui.icon('chevR') + '</button></div>' +
      '<div class="hscroll">' + RB.DATA.MATCHES.map(ui.miniMatch).join('') + '</div>' +

      '<div class="section-head"><h2>Resenha</h2><button class="link" data-go="resenha">Abrir' + ui.icon('chevR') + '</button></div>' +
      resenhaHtml +

      '<div class="section-head"><h2>Ligas</h2><button class="link" data-go="ligas">Ver todas' + ui.icon('chevR') + '</button></div>' +
      '<div class="league-list">' + leagues.slice(0, 2).map(leagueRow).join('') + '</div>';

    viewEl.querySelectorAll('[data-match]').forEach(function (btn) {
      btn.addEventListener('click', function () { ui.openMatch(btn.getAttribute('data-match')); });
    });
  };
})();
