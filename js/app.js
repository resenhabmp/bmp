/* ============================================================
   RESENHA BMP — Shell, roteador (hash) e navegação
   Layout do app real: header laranja + 4 abas (Meu time,
   Parciais, Jogos, Mais itens) + subpáginas com seta voltar.
   ============================================================ */
(function () {
  'use strict';
  var appEl = document.getElementById('app');
  var cleanup = null;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  var TABS = [
    { route: 'escalacao', label: 'Meu time', icon: 'shirt' },
    { route: 'parciais', label: 'Parciais', icon: 'ball' },
    { route: 'jogos', label: 'Jogos', icon: 'pitch' },
    { route: 'mais', label: 'Mais itens', icon: 'dotsH' }
  ];
  var SUBROUTES = ['inicio', 'resenha', 'ligas', 'config'];
  var SUBTITLES = { inicio: 'Início', resenha: 'Resenha', ligas: 'Ligas', config: 'Configurações' };

  function parseRoute() {
    return (location.hash || '').replace(/^#\/?/, '').split('?')[0].trim();
  }

  function currentRoute() {
    var name = parseRoute();
    var logged = RB.store.state.session.logged;
    if (!logged) return 'login';
    if (!name || name === 'login' || name === 'mais' || !RB.views[name]) return 'escalacao';
    return name;
  }

  RB.go = function (name) {
    RB.ui.closeSheet();
    if (location.hash === '#/' + name) { RB.rerender(); return; }
    location.hash = '#/' + name;
  };

  RB.rerender = function () { render(true); };

  function jumpTop() {
    var root = document.documentElement;
    var prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    root.style.scrollBehavior = prev;
  }

  function topbarHtml(route) {
    if (SUBTITLES[route]) {
      return '<header class="topbar sub">' +
        '<div class="topbar-row">' +
          '<button class="topbar-back" data-go="escalacao" aria-label="Voltar">' + RB.ui.icon('chevL') + '</button>' +
          '<h1 class="topbar-title">' + RB.ui.esc(SUBTITLES[route]) + '</h1>' +
        '</div>' +
      '</header>';
    }
    var C = RB.DATA.COMPETITION;
    var right = '<span></span>';
    if (route === 'escalacao') {
      right = '<button class="topbar-icon" data-act="budget" aria-label="Orçamento e regras">' + RB.ui.icon('dollar') + '</button>';
    } else if (route === 'jogos') {
      right = '<button class="topbar-icon" data-go="ligas" aria-label="Ligas">' + RB.ui.icon('trophy') + '</button>';
    }
    return '<header class="topbar">' +
      '<div class="topbar-row">' +
        '<span></span>' +
        '<div class="topbar-market">' +
          '<small>Mercado fecha <b>' + RB.ui.esc(C.mercado) + '</b></small>' +
          '<strong>Rodada ' + C.rodada + '</strong>' +
        '</div>' +
        right +
      '</div>' +
    '</header>';
  }

  function render(keepScroll) {
    if (typeof cleanup === 'function') {
      try { cleanup(); } catch (e) { /* noop */ }
    }
    cleanup = null;

    var route = currentRoute();
    var st = RB.store.state;

    if (route === 'login') {
      document.body.classList.add('is-login');
      appEl.innerHTML = '';
      var loginEl = document.createElement('div');
      loginEl.className = 'login';
      appEl.appendChild(loginEl);
      RB.views.login(loginEl, { go: RB.go });
      if (!keepScroll) jumpTop();
      return;
    }

    document.body.classList.remove('is-login');
    appEl.innerHTML =
      '<div class="shell">' +
        topbarHtml(route) +
        '<main class="view" id="view"></main>' +
        '<nav class="bottom-nav" aria-label="Navegação">' +
          TABS.map(function (t) {
            var active = t.route === route || (t.route === 'mais' && SUBROUTES.indexOf(route) >= 0);
            return '<button class="nav-item' + (active ? ' active' : '') + '" data-tab="' + t.route + '">' +
              RB.ui.icon(t.icon) + '<span>' + t.label + '</span></button>';
          }).join('') +
        '</nav>' +
      '</div>';

    var viewEl = document.getElementById('view');
    viewEl.classList.add('view-' + route);
    cleanup = RB.views[route](viewEl, { go: RB.go, rerender: RB.rerender }) || null;

    appEl.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () { RB.go(el.getAttribute('data-go')); });
    });
    appEl.querySelectorAll('[data-tab]').forEach(function (el) {
      el.addEventListener('click', function () {
        var t = el.getAttribute('data-tab');
        if (t === 'mais') { openMoreSheet(); return; }
        RB.go(t);
      });
    });
    appEl.querySelectorAll('[data-act="budget"]').forEach(function (el) {
      el.addEventListener('click', openBudgetInfo);
    });

    if (!keepScroll) jumpTop();
  }

  function openBudgetInfo() {
    var ui = RB.ui;
    var R = RB.RULES;
    var team = RB.computeTeam(RB.store.state.lineup, RB.DATA.playersById);
    var rows = [
      ['Patrimônio', ui.fmtMoney(R.orcamento)],
      ['Gasto com titulares', ui.fmtMoney(team.preco)],
      ['Saldo', ui.fmtMoney(team.saldo)],
      ['Valor em reservas', ui.fmtMoney(team.benchPreco)],
      ['Limite por clube', R.limitePorClube + ' jogadores'],
      ['Capitão', R.multiplicadorCapitao + 'x pontos'],
      ['Vice-capitão', String(R.multiplicadorVice).replace('.', ',') + 'x se o capitão não entrar']
    ];
    var html = '<div class="info-rows">' + rows.map(function (r) {
      return '<div class="info-row"><span>' + ui.esc(r[0]) + '</span><strong>' + ui.esc(r[1]) + '</strong></div>';
    }).join('') + '</div>' +
      '<div class="note">' + ui.icon('info') + '<span>Os reservas não entram no orçamento, mas cada um não pode custar mais que o titular mais barato da mesma posição. O técnico não conta no limite por clube.</span></div>';
    ui.openSheet({ title: 'Orçamento', sub: 'Regras da escalação · Rodada ' + RB.DATA.COMPETITION.rodada, html: html });
  }

  function openMoreSheet() {
    var items = [
      { id: 'inicio', icon: 'home', title: 'Início', sub: 'Resumo do seu time' },
      { id: 'resenha', icon: 'chat', title: 'Resenha', sub: 'Posts, reações e comentários' },
      { id: 'ligas', icon: 'trophy', title: 'Ligas', sub: 'Rankings e convites' },
      { id: 'config', icon: 'sliders', title: 'Configurações', sub: 'Perfil e preferências' },
      { id: 'logout', icon: 'logout', title: 'Sair', red: true }
    ];
    var html = '<div class="menu">' + items.map(function (it) {
      return '<button class="menu-item" data-more="' + it.id + '">' +
        '<span class="menu-ico' + (it.red ? ' red' : '') + '">' + (it.red ? RB.ui.icon(it.icon) : RB.ui.illo(it.icon)) + '</span>' +
        '<span class="menu-main"><strong>' + it.title + '</strong>' + (it.sub ? '<small>' + it.sub + '</small>' : '') + '</span>' +
        RB.ui.icon('chevR', 'chev') +
      '</button>';
    }).join('') + '</div>';

    RB.ui.openSheet({
      title: 'Mais itens',
      html: html,
      onMount: function (root) {
        root.querySelectorAll('[data-more]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var v = btn.getAttribute('data-more');
            RB.ui.closeSheet();
            if (v === 'logout') {
              RB.store.logout();
              RB.go('login');
            } else {
              RB.go(v);
            }
          });
        });
      }
    });
  }

  window.addEventListener('hashchange', function () { render(false); });

  // rota inicial
  var initial = RB.store.state.session.logged ? 'escalacao' : 'login';
  if (!location.hash || location.hash === '#' || location.hash === '#/') {
    try { history.replaceState(null, '', '#/' + initial); }
    catch (e) { location.hash = '#/' + initial; }
  }
  render(false);

  // Service Worker (PWA)
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () { /* offline sem SW */ });
    });
  }
})();
