/* RESENHA BMP — Jogos da rodada (cards no layout do app real + pager flutuante) */
(function () {
  'use strict';

  RB.views.jogos = function (viewEl) {
    var ui = RB.ui;
    var C = RB.DATA.COMPETITION;
    var offset = 0;

    function pagerLabel() {
      var n = C.rodada + offset;
      return 'Rodada ' + n + (offset === 0 ? ' (Atual)' : '');
    }

    viewEl.innerHTML =
      '<div class="match-cards">' + RB.DATA.MATCHES.map(ui.matchCard).join('') + '</div>' +
      '<div class="round-pager">' +
        '<button class="rp-btn" data-rp="-1" aria-label="Rodada anterior">' + ui.icon('chevL') + '</button>' +
        '<strong id="rp-label">' + pagerLabel() + '</strong>' +
        '<button class="rp-btn" data-rp="1" aria-label="Próxima rodada">' + ui.icon('chevR') + '</button>' +
      '</div>';

    viewEl.querySelectorAll('[data-match]').forEach(function (el) {
      el.addEventListener('click', function () { ui.openMatch(el.getAttribute('data-match')); });
    });

    viewEl.querySelectorAll('[data-rp]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var dir = Number(btn.getAttribute('data-rp'));
        var next = offset + dir;
        if (C.rodada + next < 1 || C.rodada + next > C.totalRodadas) {
          ui.toast('Limite de rodadas da temporada');
          return;
        }
        offset = next;
        viewEl.querySelector('#rp-label').textContent = pagerLabel();
        if (offset !== 0) ui.toast('Rodada ' + (C.rodada + offset) + ' · jogos ainda não disponíveis no modo teste');
      });
    });
  };
})();
