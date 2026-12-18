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
    { route: 'inicio', label: 'Início', icon: 'home' },
    { route: 'parciais', label: 'Parciais', icon: 'ball' },
    { route: 'escalacao', label: 'Meu time', icon: 'shirt' },
    { route: 'jogos', label: 'Jogos', icon: 'pitch' },
    { route: 'ligas', label: 'Ligas', icon: 'trophy' }
  ];
  var SUBROUTES = ['inicio', 'resenha', 'ligas', 'config'];
  var SUBTITLES = { inicio: 'Início', resenha: 'Resenha', ligas: 'Ligas', config: 'Configurações' };
  // Sequência circular do CoverFlow. Cada rota é renderizada sozinha: nunca há telas empilhadas ao fundo.
  var CAROUSEL_ROUTES = ['inicio', 'parciais', 'escalacao', 'jogos', 'ligas', 'resenha', 'config'];
  var transitionDirection = 0;
  var transitionTimer = null;
  var transitionSnapshot = null;
  var transitionSnapshotDirection = 0;
  var transitionSnapshotHeight = 0;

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

  function routeDirection(from, to) {
    var a = CAROUSEL_ROUTES.indexOf(from), b = CAROUSEL_ROUTES.indexOf(to);
    if (a < 0 || b < 0 || a === b) return 1;
    var forward = (b - a + CAROUSEL_ROUTES.length) % CAROUSEL_ROUTES.length;
    var backward = (a - b + CAROUSEL_ROUTES.length) % CAROUSEL_ROUTES.length;
    return forward <= backward ? 1 : -1;
  }

  RB.go = function (name) {
    RB.ui.closeSheet();
    if (location.hash === '#/' + name) { RB.rerender(); return; }
    var from = currentRoute();
    var dir = routeDirection(from, name);
    if (transitionTimer) window.clearTimeout(transitionTimer);
    transitionTimer = null;

    var oldWindow = document.getElementById('page-window');
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    transitionSnapshot = null;
    transitionSnapshotDirection = 0;
    transitionSnapshotHeight = 0;

    // Guarda a janela ativa para animá-la em paralelo com a próxima.
    // O clone é temporário, não fica no DOM depois da transição.
    if (oldWindow && from !== 'login' && name !== 'login' && !reduceMotion) {
      transitionSnapshot = oldWindow.cloneNode(true);
      transitionSnapshotDirection = dir;
      transitionSnapshotHeight = oldWindow.offsetHeight;
    }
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
    var C = RB.DATA.COMPETITION;
    return '<header class="topbar">' +
      '<div class="topbar-row">' +
        '<div class="topbar-brand" aria-label="Resenha BMP">' +
          '<span class="brand-mark">' + RB.ui.icon('ball') + '</span>' +
          '<span class="brand-word">RESENHA <b>BMP</b></span>' +
        '</div>' +
        '<div class="topbar-market">' +
          '<small>Mercado fecha <b>' + RB.ui.esc(C.mercado) + '</b></small>' +
          '<strong>Rodada ' + C.rodada + '</strong>' +
        '</div>' +
        '<button class="topbar-icon" data-go="resenha" aria-label="Resenha">' + RB.ui.icon('chat') + '</button>' +
        '<button class="topbar-icon" data-go="config" aria-label="Configurações">' + RB.ui.icon('sliders') + '</button>' +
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
        '<section class="page-window" id="page-window" aria-live="polite"><main class="view" id="view"></main></section>' +
        '<nav class="bottom-nav" aria-label="Navegação">' +
          TABS.map(function (t) {
            var active = t.route === route;
            return '<button class="nav-item' + (active ? ' active' : '') + '" data-tab="' + t.route + '">' +
              RB.ui.icon(t.icon) + '<span>' + t.label + '</span></button>';
          }).join('') +
        '</nav>' +
      '</div>';

    var viewEl = document.getElementById('view');
    viewEl.classList.add('view-' + route);
    cleanup = RB.views[route](viewEl, { go: RB.go, rerender: RB.rerender }) || null;

    // CoverFlow real: a tela anterior sai enquanto a nova entra pelo lado oposto.
    var pageWindow = document.getElementById('page-window');
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (transitionSnapshot && pageWindow && pageWindow.animate && !reduceMotion) {
      var dir = transitionSnapshotDirection;
      var shell = appEl.querySelector('.shell');
      var ghost = transitionSnapshot;
      transitionSnapshot = null;
      ghost.classList.add('coverflow-ghost');
      ghost.removeAttribute('id');
      ghost.querySelectorAll('[id]').forEach(function (node) { node.removeAttribute('id'); });
      ghost.querySelectorAll('button,input,textarea,select,a').forEach(function (control) {
        control.disabled = true;
        control.tabIndex = -1;
      });
      ghost.inert = true;
      ghost.setAttribute('aria-hidden', 'true');
      ghost.style.position = 'absolute';
      ghost.style.left = pageWindow.offsetLeft + 'px';
      ghost.style.top = pageWindow.offsetTop + 'px';
      ghost.style.width = pageWindow.offsetWidth + 'px';
      ghost.style.height = transitionSnapshotHeight + 'px';
      ghost.style.margin = '0';
      ghost.style.zIndex = '3';
      ghost.style.pointerEvents = 'none';
      ghost.style.flex = 'none';
      shell.appendChild(ghost);
      pageWindow.style.zIndex = '2';

      var exitAnimation = ghost.animate([
        { opacity: 1, transform: 'perspective(1350px) translate3d(0,0,0) rotateY(0deg) scale(1)', filter: 'brightness(1)' },
        { opacity: .12, transform: 'perspective(1350px) translate3d(' + (-dir * 60) + '%,0,-300px) rotateY(' + (dir * 64) + 'deg) scale(.78)', filter: 'brightness(.76)' }
      ], { duration: 520, easing: 'cubic-bezier(.55,.02,.82,.36)', fill: 'forwards' });

      pageWindow.animate([
        { opacity: .28, transform: 'perspective(1350px) translate3d(' + (dir * 60) + '%,0,-300px) rotateY(' + (-dir * 64) + 'deg) scale(.78)', filter: 'brightness(.78)' },
        { opacity: 1, transform: 'perspective(1350px) translate3d(0,0,0) rotateY(0deg) scale(1)', filter: 'brightness(1)' }
      ], { duration: 560, easing: 'cubic-bezier(.16,.86,.22,1)', fill: 'both' });

      exitAnimation.onfinish = function () {
        if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
      };
      exitAnimation.oncancel = function () {
        if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
      };
    } else {
      transitionSnapshot = null;
    }
    transitionDirection = 0;
    // Deslize no cartão navega em loop. Os controles clicáveis continuam dedicados às suas ações.
    var gestureRoot = pageWindow || viewEl;
    var swipeStart = null;
    gestureRoot.addEventListener('touchstart', function (event) {
      var target = event.target;
      if (target && target.closest && target.closest('button,input,textarea,select,a,[contenteditable="true"],[data-no-swipe],.sheet,.scrim,.market-list,.hscroll,.chip-row,.scroll-x,.table-wrap')) {
        swipeStart = null; return;
      }
      var touch = event.touches && event.touches[0];
      swipeStart = touch ? { x: touch.clientX, y: touch.clientY } : null;
    }, { passive: true });
    gestureRoot.addEventListener('touchend', function (event) {
      if (!swipeStart) return;
      var touch = event.changedTouches && event.changedTouches[0];
      if (!touch) { swipeStart = null; return; }
      var dx = touch.clientX - swipeStart.x, dy = touch.clientY - swipeStart.y;
      swipeStart = null;
      if (Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
      var index = CAROUSEL_ROUTES.indexOf(currentRoute());
      if (index < 0) return;
      var next = (index + (dx < 0 ? 1 : -1) + CAROUSEL_ROUTES.length) % CAROUSEL_ROUTES.length;
      RB.go(CAROUSEL_ROUTES[next]);
    }, { passive: true });

    // Arraste com mouse no computador, com um cartão por gesto.
    var drag = null;
    gestureRoot.addEventListener('pointerdown', function (event) {
      if (event.pointerType === 'touch' || event.button !== 0) return;
      if (event.target.closest && event.target.closest('button,input,textarea,select,a,[contenteditable="true"],.sheet')) return;
      drag = { x: event.clientX, y: event.clientY, active: false, pointerId: event.pointerId };
    });
    gestureRoot.addEventListener('pointermove', function (event) {
      if (!drag || event.pointerId !== drag.pointerId) return;
      var dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        drag.active = true;
        gestureRoot.classList.add('dragging');
        if (gestureRoot.setPointerCapture) {
          try { gestureRoot.setPointerCapture(event.pointerId); } catch (e) { /* captura pode falhar em alguns navegadores */ }
        }
        if (event.cancelable) event.preventDefault();
      }
    });
    function finishDrag(event) {
      if (!drag || event.pointerId !== drag.pointerId) return;
      var dx = event.clientX - drag.x, moved = drag.active;
      drag = null;
      gestureRoot.classList.remove('dragging');
      if (!moved || Math.abs(dx) < 58) return;
      var index = CAROUSEL_ROUTES.indexOf(currentRoute());
      if (index < 0) return;
      RB.go(CAROUSEL_ROUTES[(index + (dx < 0 ? 1 : -1) + CAROUSEL_ROUTES.length) % CAROUSEL_ROUTES.length]);
    }
    gestureRoot.addEventListener('pointerup', finishDrag);
    gestureRoot.addEventListener('pointercancel', finishDrag);

    appEl.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () { RB.go(el.getAttribute('data-go')); });
    });
    appEl.querySelectorAll('[data-tab]').forEach(function (el) {
      el.addEventListener('click', function () {
        var t = el.getAttribute('data-tab');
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
