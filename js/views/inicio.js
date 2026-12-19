/* RESENHA BMP — Início */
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

    var coach = st.coachProfile || {};
    var coachName = esc(coach.nome || 'MARIO CÉSAR');
    var teamName = esc(coach.timeNome || st.session.timeNome || 'RESENHA FC');
    var season = esc(coach.temporada || '2026/27');
    var ranking = esc(coach.ranking || '—');
    var crest = coach.escudo
      ? '<img class="coach-crest-img" src="' + esc(coach.escudo) + '" alt="Escudo ' + teamName + '">'
      : '<span class="coach-crest-fallback"><b>' + esc(coach.siglaEscudo || 'RF') + '</b><i>⚽</i></span>';
    var coachPhoto = esc(coach.foto || './img/tecnicos/mario-cesar.jfif');

    var resenhas = st.resenhas.slice().sort(function (a, b) { return b.ts - a.ts; });
    var resenhaHtml = resenhas.length
      ? resenhas.slice(0, 1).map(function (r) {
          return '<button class="teaser" data-go="resenha">' +
            '<span class="teaser-head">' + ui.avatar(r.autor, 'sm') + '<strong>' + esc(r.autor) + '</strong><span>· ' + ui.relTime(r.ts) + '</span></span>' +
            '<span class="teaser-text">' + esc(r.texto) + '</span>' +
          '</button>';
        }).join('')
      : '<div class="empty">' + ui.icon('chat') + '<strong>A resenha está vazia</strong><small>Seja o primeiro a soltar uma zoeira.</small></div>';

    viewEl.innerHTML =
      '<p class="hello">Fala, <b>' + esc(st.session.nome) + '</b></p>' +
      '<section class="coach-card" aria-label="Carteira do técnico">' +
        '<div class="coach-card-panel">' +
          '<div class="coach-card-grid"></div>' +
          '<div class="coach-card-glow"></div>' +
        '</div>' +
        '<div class="coach-card-content">' +
          '<div class="coach-kicker"><span class="coach-kicker-mark">◆</span> TÉCNICO <small>FANTASY MANAGER</small></div>' +
          '<h2 class="coach-name">' + coachName + '</h2>' +
          '<div class="coach-team-row">' +
            '<div class="coach-crest">' + crest + '</div>' +
            '<div class="coach-team-copy"><strong>' + teamName + '</strong><small>SEU CLUBE</small></div>' +
          '</div>' +
          '<div class="coach-stats">' +
            '<div class="coach-stat"><small>TEMPORADA</small><strong>' + season + '</strong></div>' +
            '<div class="coach-stat coach-rank"><small>RANKING</small><strong>' + ranking + '</strong></div>' +
          '</div>' +
        '</div>' +
        '<img class="coach-photo" src="' + coachPhoto + '" alt="Técnico ' + coachName + '">' +
        '<span class="coach-card-index">RBM / MANAGER</span>' +
      '</section>' +
      '<div class="section-head"><h2>Resenha</h2><button class="link" data-go="resenha">Abrir' + ui.icon('chevR') + '</button></div>' +
      resenhaHtml;
  };
})();
