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

      '<div class="section-head"><h2>Jogos</h2><button class="link" data-go="jogos">Todos' + ui.icon('chevR') + '</button></div>' +
      '<div class="hscroll">' + RB.DATA.MATCHES.map(ui.miniMatch).join('') + '</div>' +

      '<div class="section-head"><h2>Resenha</h2><button class="link" data-go="resenha">Abrir' + ui.icon('chevR') + '</button></div>' +
      resenhaHtml +

    viewEl.querySelectorAll('[data-match]').forEach(function (btn) {
      btn.addEventListener('click', function () { ui.openMatch(btn.getAttribute('data-match')); });
    });
  };
})();
