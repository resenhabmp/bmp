/* RESENHA BMP — Tela de entrada (login de teste: entra sem usuário/senha) */
(function () {
  'use strict';
  RB.views.login = function (el) {
    var ui = RB.ui;
    var feats = [
      { illo: 'pulse', title: 'Parciais ao vivo' },
      { illo: 'trophy', title: 'Ligas com amigos' },
      { illo: 'chat', title: 'Resenha aberta' }
    ].map(function (f) {
      return '<div class="login-feat">' +
        '<span class="feat-ico">' + ui.illo(f.illo) + '</span>' +
        '<strong>' + f.title + '</strong>' +
      '</div>';
    }).join('');

    el.innerHTML =
      '<div class="login-top">' +
        '<div class="login-brand"><span class="brand-mark">' + ui.mark(34) + '</span>RESENHA BMP</div>' +
        '<span class="login-badge">' + ui.icon('spark') + 'Beta</span>' +
      '</div>' +
      '<div class="login-hero">' +
        '<div class="login-mark">' + ui.mark(76) + '</div>' +
        '<h1 class="login-title">O fantasy da <em>resenha</em>.</h1>' +
        '<p class="login-lead">Escale, pontue e zoque a liga toda.</p>' +
        '<div class="login-feats">' + feats + '</div>' +
      '</div>' +
      '<div class="login-actions">' +
        '<button class="btn primary block" id="btn-enter">' + ui.icon('bolt') + 'Entrar no Resenha BMP</button>' +
        '<div class="login-note">' + ui.icon('shield') + 'Acesso de teste · sem senha</div>' +
      '</div>';

    el.querySelector('#btn-enter').addEventListener('click', function () {
      RB.store.login();
      RB.go('escalacao');
    });
  };
})();
