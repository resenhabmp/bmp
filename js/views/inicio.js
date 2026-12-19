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
    var coachNameRaw = coach.nome || st.session.nome || 'SEU NOME';
    var coachName = esc(coachNameRaw);
    var teamName = esc(coach.timeNome || st.session.timeNome || 'RESENHA FC');
    var season = esc(coach.temporada || '2026/27');
    var ranking = esc(coach.ranking || '—');
    var crest = coach.escudo
      ? '<img class="coach-crest-img" src="' + esc(coach.escudo) + '" alt="Escudo ' + teamName + '">'
      : '<span class="coach-crest-fallback"><b>' + esc(coach.siglaEscudo || 'RF') + '</b><i>⚽</i></span>';
    var coachPhoto = String(coach.foto || '').trim();
    var coachInitials = String(coachNameRaw).split(/\s+/).filter(Boolean).slice(0, 2).map(function (part) { return part.charAt(0).toUpperCase(); }).join('') || 'FC';
    var coachPhotoMarkup = coachPhoto
      ? '<img class="coach-photo" src="' + esc(coachPhoto) + '" alt="Técnico ' + coachName + '">'
      : '<div class="coach-photo-placeholder" aria-label="Imagem do técnico ainda não cadastrada"><span>' + esc(coachInitials) + '</span></div>';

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
        coachPhotoMarkup +
        '<span class="coach-card-index">RBM / MANAGER</span>' +
      '</section>' +
      '<div class="section-head"><h2>Resenha</h2><button class="link" data-go="resenha">Abrir' + ui.icon('chevR') + '</button></div>' +
      resenhaHtml;

    var coachImage = viewEl.querySelector('.coach-photo');
    if (coachImage) {
      coachImage.addEventListener('error', function () {
        var placeholder = document.createElement('div');
        placeholder.className = 'coach-photo-placeholder';
        placeholder.setAttribute('aria-label', 'Imagem do técnico ainda não cadastrada');
        var initials = document.createElement('span');
        initials.textContent = coachInitials;
        placeholder.appendChild(initials);
        coachImage.replaceWith(placeholder);
      }, { once: true });
    }
    var crestImage = viewEl.querySelector('.coach-crest-img');
    if (crestImage) {
      crestImage.addEventListener('error', function () {
        var fallback = document.createElement('span');
        fallback.className = 'coach-crest-fallback';
        var initials = document.createElement('b');
        initials.textContent = coach.siglaEscudo || 'FC';
        var ball = document.createElement('i');
        ball.textContent = '⚽';
        fallback.appendChild(initials);
        fallback.appendChild(ball);
        crestImage.replaceWith(fallback);
      }, { once: true });
    }
  };
})();
