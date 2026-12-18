/* ============================================================
   RESENHA BMP — Shell, deck de páginas e navegação CoverFlow
   Páginas reais permanecem em um palco 3D persistente.
   Só a tela ativa fica visível em repouso; durante a troca,
   a atual sai e a próxima entra em lados opostos.
   ============================================================ */
(function () {
  'use strict';

  var appEl = document.getElementById('app');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  var TABS = [
    { route: 'inicio', label: 'Início', icon: 'home' },
    { route: 'parciais', label: 'Parciais', icon: 'ball' },
    { route: 'escalacao', label: 'Meu time', icon: 'shirt' },
    { route: 'jogos', label: 'Jogos', icon: 'pitch' },
    { route: 'ligas', label: 'Ligas', icon: 'trophy' }
  ];
  var ROUTES = ['inicio', 'parciais', 'escalacao', 'jogos', 'ligas', 'resenha', 'config'];
  var ROUTE_LABELS = {
    inicio: 'Início', parciais: 'Parciais', escalacao: 'Meu time',
    jogos: 'Jogos', ligas: 'Ligas', resenha: 'Resenha', config: 'Configurações'
  };

  var shellEl = null;
  var stageEl = null;
  var slides = {};
  var mounted = {};
  var activeRoute = null;
  var transitionTarget = null;
  var transitionToken = 0;
  var transitionAnimations = [];
  var gesture = null;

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

  function routeIndex(route) {
    return ROUTES.indexOf(route);
  }

  function routeDirection(from, to) {
    var a = routeIndex(from), b = routeIndex(to);
    if (a < 0 || b < 0 || a === b) return 1;
    var forward = (b - a + ROUTES.length) % ROUTES.length;
    var backward = (a - b + ROUTES.length) % ROUTES.length;
    return forward <= backward ? 1 : -1;
  }

  function adjacentRoute(route, direction) {
    var i = routeIndex(route);
    if (i < 0) return ROUTES[0];
    return ROUTES[(i + direction + ROUTES.length) % ROUTES.length];
  }

  function syncHash(route, replace) {
    var target = '#/' + route;
    if (location.hash === target) return;
    if (replace) {
      try { history.replaceState(null, '', target); }
      catch (e) { location.hash = target; }
    } else {
      location.hash = target;
    }
  }

  function topbarHtml() {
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

  function createShell(route) {
    document.body.classList.remove('is-login');
    slides = {};
    mounted = {};
    appEl.innerHTML =
      '<div class="shell" id="app-shell">' +
        topbarHtml() +
        '<main class="stage" id="stage" aria-label="Páginas do fantasy">' +
          '<div class="coverflow-deck" id="coverflow-deck">' +
            ROUTES.map(function (name) {
              return '<section class="page-slide' + (name === route ? ' active' : '') + '" id="slide-' + name +
                '" data-route="' + name + '" aria-label="' + ROUTE_LABELS[name] + '" aria-hidden="' +
                (name === route ? 'false' : 'true') + '">' +
                '<main class="view view-' + name + '" id="view-' + name + '"></main>' +
              '</section>';
            }).join('') +
          '</div>' +
        '</main>' +
        '<nav class="bottom-nav" aria-label="Navegação">' +
          TABS.map(function (t) {
            var active = t.route === route;
            return '<button class="nav-item' + (active ? ' active' : '') + '" data-tab="' + t.route + '"' +
              (active ? ' aria-current="page"' : '') + '>' +
              RB.ui.icon(t.icon) + '<span>' + t.label + '</span></button>';
          }).join('') +
        '</nav>' +
      '</div>';

    shellEl = document.getElementById('app-shell');
    stageEl = document.getElementById('stage');
    ROUTES.forEach(function (name) {
      slides[name] = document.getElementById('slide-' + name);
    });
    bindShellEvents();
    attachStageEvents();
  }

  function destroyLogin() {
    if (shellEl) {
      shellEl = null;
      stageEl = null;
      slides = {};
      mounted = {};
    }
  }

  function renderLogin() {
    if (activeRoute === 'login' && appEl.querySelector('.login')) return;
    destroyLogin();
    activeRoute = 'login';
    transitionTarget = null;
    document.body.classList.add('is-login');
    appEl.innerHTML = '';
    var loginEl = document.createElement('div');
    loginEl.className = 'login';
    appEl.appendChild(loginEl);
    RB.views.login(loginEl, { go: RB.go });
  }

  function mountRoute(route, force) {
    if (!slides[route] || !RB.views[route]) return;
    if (mounted[route] && !force) return;
    var viewEl = slides[route].querySelector('.view');
    viewEl.innerHTML = '';
    viewEl.className = 'view view-' + route;
    RB.views[route](viewEl, { go: RB.go, rerender: RB.rerender });
    mounted[route] = true;
  }

  function setDeckIdle(route) {
    ROUTES.forEach(function (name) {
      var slide = slides[name];
      if (!slide) return;
      var active = name === route;
      slide.classList.toggle('active', active);
      slide.setAttribute('aria-hidden', active ? 'false' : 'true');
      slide.style.visibility = active ? 'visible' : 'hidden';
      slide.style.opacity = active ? '1' : '0';
      slide.style.pointerEvents = active ? 'auto' : 'none';
      slide.style.transform = 'none';
      slide.style.zIndex = active ? '3' : '';
      slide.style.filter = '';
    });
    activeRoute = route;
    transitionTarget = null;
    updateNav(route);
  }

  function updateNav(route) {
    if (!shellEl) return;
    shellEl.querySelectorAll('[data-tab]').forEach(function (button) {
      var active = button.getAttribute('data-tab') === route;
      button.classList.toggle('active', active);
      if (active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
  }

  function cancelTransition() {
    transitionToken++;
    transitionAnimations.forEach(function (animation) {
      try { animation.cancel(); } catch (e) { /* noop */ }
    });
    transitionAnimations = [];
    if (transitionTarget && slides[transitionTarget]) setDeckIdle(transitionTarget);
    else if (activeRoute && slides[activeRoute]) setDeckIdle(activeRoute);
  }

  function transformAt(direction, progress, incoming) {
    var p = Math.max(0, Math.min(1, progress));
    var distance = incoming ? (1 - p) : p;
    var x = (incoming ? direction : -direction) * distance * 86;
    var y = distance * 6;
    var z = -distance * 190;
    var angle = (incoming ? -direction : direction) * distance * 36;
    var scale = 1 - distance * .16;
    return 'translate3d(' + x + '%, ' + y + 'px, ' + z + 'px) rotateY(' + angle + 'deg) scale(' + scale + ')';
  }

  function applyDragVisual(from, to, direction, progress) {
    var outgoing = slides[from], incoming = slides[to];
    if (!outgoing || !incoming) return;
    outgoing.style.visibility = 'visible';
    incoming.style.visibility = 'visible';
    outgoing.style.pointerEvents = 'none';
    incoming.style.pointerEvents = 'none';
    outgoing.style.zIndex = '3';
    incoming.style.zIndex = '4';
    outgoing.style.transform = transformAt(direction, progress, false);
    incoming.style.transform = transformAt(direction, progress, true);
    outgoing.style.opacity = String(1 - progress * .58);
    incoming.style.opacity = String(1 - (1 - progress) * .42);
    outgoing.style.filter = 'brightness(' + (1 - progress * .17) + ')';
    incoming.style.filter = 'brightness(' + (1 - (1 - progress) * .12) + ')';
    outgoing.classList.remove('active');
    incoming.classList.remove('active');
    outgoing.setAttribute('aria-hidden', 'true');
    incoming.setAttribute('aria-hidden', 'false');
  }

  function waitAnimation(animation) {
    if (!animation || !animation.finished) return Promise.resolve();
    return animation.finished.then(function () {}, function () {});
  }

  function animatePair(from, to, direction, progress) {
    var token = ++transitionToken;
    var outgoing = slides[from], incoming = slides[to];
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    transitionTarget = to;
    transitionAnimations = [];

    if (!outgoing || !incoming || reduce || !outgoing.animate || !incoming.animate) {
      setDeckIdle(to);
      return Promise.resolve();
    }

    if (progress <= 0) {
      outgoing.style.visibility = 'visible';
      outgoing.style.transform = 'translate3d(0,0,0) rotateY(0deg) scale(1)';
      outgoing.style.opacity = '1';
      outgoing.style.filter = 'brightness(1)';
      outgoing.style.zIndex = '3';
      incoming.style.visibility = 'visible';
      incoming.style.transform = transformAt(direction, 0, true);
      incoming.style.opacity = '.58';
      incoming.style.filter = 'brightness(.88)';
      incoming.style.zIndex = '4';
      outgoing.setAttribute('aria-hidden', 'true');
      incoming.setAttribute('aria-hidden', 'false');
    }

    var oldTransform = outgoing.style.transform || getComputedStyle(outgoing).transform;
    var newTransform = incoming.style.transform || transformAt(direction, progress, true);
    var oldOpacity = outgoing.style.opacity || '1';
    var newOpacity = incoming.style.opacity || String(1 - (1 - progress) * .42);
    var oldFilter = outgoing.style.filter || 'brightness(1)';
    var newFilter = incoming.style.filter || 'brightness(.88)';
    var duration = Math.max(170, Math.round(620 * (1 - progress)));

    var oldAnimation = outgoing.animate([
      { transform: oldTransform, opacity: oldOpacity, filter: oldFilter },
      { transform: transformAt(direction, 1, false), opacity: '.08', filter: 'brightness(.74)' }
    ], { duration: duration, easing: 'cubic-bezier(.55,.02,.82,.36)', fill: 'forwards' });

    var newAnimation = incoming.animate([
      { transform: newTransform, opacity: newOpacity, filter: newFilter },
      { transform: 'translate3d(0,0,0) rotateY(0deg) scale(1)', opacity: '1', filter: 'brightness(1)' }
    ], { duration: Math.round(duration * 1.08), easing: 'cubic-bezier(.16,.86,.22,1)', fill: 'forwards' });

    transitionAnimations = [oldAnimation, newAnimation];
    return Promise.all([waitAnimation(oldAnimation), waitAnimation(newAnimation)]).then(function () {
      if (token !== transitionToken) return;
      transitionAnimations = [];
      setDeckIdle(to);
    });
  }

  function restoreAfterDrag(from, to, direction, progress) {
    var outgoing = slides[from], incoming = slides[to];
    if (!outgoing || !incoming) { setDeckIdle(from); return Promise.resolve(); }
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !outgoing.animate || !incoming.animate) {
      setDeckIdle(from);
      return Promise.resolve();
    }
    var oldAnimation = outgoing.animate([
      { transform: outgoing.style.transform, opacity: outgoing.style.opacity },
      { transform: 'translate3d(0,0,0) rotateY(0deg) scale(1)', opacity: '1' }
    ], { duration: 230 + Math.round(180 * progress), easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
    var newAnimation = incoming.animate([
      { transform: incoming.style.transform, opacity: incoming.style.opacity },
      { transform: transformAt(direction, 0, true), opacity: '.58' }
    ], { duration: 230 + Math.round(180 * progress), easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
    return Promise.all([waitAnimation(oldAnimation), waitAnimation(newAnimation)]).then(function () {
      if (activeRoute === from) setDeckIdle(from);
    });
  }

  function navigateTo(route, direction, fromHistory, progress) {
    if (route === 'login' || !RB.views[route]) {
      renderLogin();
      return;
    }

    if (!shellEl) {
      createShell(route);
      mountRoute(route, true);
      setDeckIdle(route);
      return;
    }

    if (transitionTarget) cancelTransition();
    if (route === activeRoute) {
      mountRoute(route, true);
      setDeckIdle(route);
      return;
    }

    var from = activeRoute;
    if (!from || from === 'login' || !slides[from]) {
      mountRoute(route, true);
      setDeckIdle(route);
      return;
    }

    mountRoute(route, true);
    var dir = direction || routeDirection(from, route);
    animatePair(from, route, dir, progress || 0);
  }

  function syncAndNavigate(route) {
    var from = activeRoute || currentRoute();
    var direction = routeDirection(from, route);
    syncHash(route, false);
    navigateTo(route, direction, false, 0);
  }

  function bindShellEvents() {
    if (!appEl || appEl.dataset.shellEvents === '1') return;
    appEl.dataset.shellEvents = '1';

    appEl.addEventListener('click', function (event) {
      var tab = event.target.closest && event.target.closest('[data-tab]');
      if (tab) {
        event.preventDefault();
        RB.go(tab.getAttribute('data-tab'));
        return;
      }
      var go = event.target.closest && event.target.closest('[data-go]');
      if (go) {
        event.preventDefault();
        RB.go(go.getAttribute('data-go'));
        return;
      }
      var budget = event.target.closest && event.target.closest('[data-act="budget"]');
      if (budget) openBudgetInfo();
    });

    document.addEventListener('keydown', onDeckKeydown);
  }

  function attachStageEvents() {
    if (!stageEl) return;
    stageEl.addEventListener('pointerdown', onPointerDown);
    stageEl.addEventListener('pointermove', onPointerMove);
    stageEl.addEventListener('pointerup', onPointerUp);
    stageEl.addEventListener('pointercancel', onPointerCancel);
  }

  function canStartGesture(target) {
    if (!target || !target.closest) return true;
    return !target.closest(
      'button,a,input,textarea,select,label,[contenteditable="true"],' +
      '[data-no-swipe],.sheet,.scrim,.market-list,.hscroll,.chip-row,' +
      '.scroll-x,.table-wrap,.pitch .slot,.lineup-bar,.mf-panel'
    );
  }

  function onPointerDown(event) {
    if (gesture || !activeRoute || !stageEl || !event.isPrimary || event.button > 0) return;
    if (!canStartGesture(event.target)) return;
    gesture = {
      from: activeRoute, to: null, direction: 0, progress: 0,
      startX: event.clientX, startY: event.clientY,
      lastX: event.clientX, lastTime: Date.now(), velocity: 0,
      pointerId: event.pointerId, dragging: false
    };
  }

  function onPointerMove(event) {
    var g = gesture;
    if (!g || event.pointerId !== g.pointerId) return;
    var dx = event.clientX - g.startX;
    var dy = event.clientY - g.startY;

    if (!g.dragging) {
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      g.dragging = true;
      g.direction = dx < 0 ? 1 : -1;
      g.to = adjacentRoute(g.from, g.direction);
      mountRoute(g.to, true);
      stageEl.classList.add('dragging');
      if (stageEl.setPointerCapture) {
        try { stageEl.setPointerCapture(event.pointerId); } catch (e) { /* noop */ }
      }
    } else if ((dx < 0 ? 1 : -1) !== g.direction && Math.abs(dx) > 18) {
      var previousTarget = g.to;
      g.direction = dx < 0 ? 1 : -1;
      g.to = adjacentRoute(g.from, g.direction);
      if (previousTarget && slides[previousTarget]) {
        slides[previousTarget].style.visibility = 'hidden';
        slides[previousTarget].style.opacity = '0';
        slides[previousTarget].style.transform = 'none';
        slides[previousTarget].style.zIndex = '';
      }
      mountRoute(g.to, true);
    }

    var width = Math.max(1, stageEl.clientWidth);
    g.progress = Math.min(1, Math.abs(dx) / width);
    var now = Date.now();
    g.velocity = (event.clientX - g.lastX) / Math.max(1, now - g.lastTime);
    g.lastX = event.clientX;
    g.lastTime = now;
    applyDragVisual(g.from, g.to, g.direction, g.progress);
    if (event.cancelable) event.preventDefault();
  }

  function finishPointer(event, cancelled) {
    var g = gesture;
    if (!g || event.pointerId !== g.pointerId) return;
    gesture = null;
    if (stageEl) stageEl.classList.remove('dragging');
    if (!g.dragging || !g.to) return;

    var committed = !cancelled && (g.progress >= .18 ||
      (Math.abs(g.velocity) > .42 && g.progress >= .055));
    if (committed) {
      transitionTarget = g.to;
      syncHash(g.to, false);
      animatePair(g.from, g.to, g.direction, g.progress);
    } else {
      restoreAfterDrag(g.from, g.to, g.direction, g.progress);
    }
  }

  function onPointerUp(event) { finishPointer(event, false); }
  function onPointerCancel(event) { finishPointer(event, true); }

  function onDeckKeydown(event) {
    if (!activeRoute || activeRoute === 'login') return;
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement && document.activeElement.tagName)) return;
    if (event.key === 'ArrowRight') RB.go(adjacentRoute(activeRoute, 1));
    if (event.key === 'ArrowLeft') RB.go(adjacentRoute(activeRoute, -1));
  }

  function renderLogin() {
    destroyLogin();
    activeRoute = 'login';
    transitionTarget = null;
    document.body.classList.add('is-login');
    appEl.innerHTML = '';
    var loginEl = document.createElement('div');
    loginEl.className = 'login';
    appEl.appendChild(loginEl);
    RB.views.login(loginEl, { go: RB.go });
  }

  RB.go = function (name) {
    if (name === 'mais') name = 'inicio';
    if (name === activeRoute) {
      RB.rerender();
      return;
    }
    if (name === 'login' || !RB.store.state.session.logged) {
      syncHash('login', false);
      renderLogin();
      return;
    }
    if (!RB.views[name]) return;
    syncAndNavigate(name);
  };

  RB.rerender = function () {
    if (activeRoute === 'login' || !activeRoute) {
      renderLogin();
      return;
    }
    if (transitionTarget) cancelTransition();
    mountRoute(activeRoute, true);
    setDeckIdle(activeRoute);
  };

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
    var html = '<div class="info-rows">' + rows.map(function (row) {
      return '<div class="info-row"><span>' + ui.esc(row[0]) + '</span><strong>' + ui.esc(row[1]) + '</strong></div>';
    }).join('') + '</div>' +
      '<div class="note">' + ui.icon('info') + '<span>Os reservas não entram no orçamento, mas cada um não pode custar mais que o titular mais barato da mesma posição. O técnico não conta no limite por clube.</span></div>';
    ui.openSheet({ title: 'Orçamento', sub: 'Regras da escalação · Rodada ' + RB.DATA.COMPETITION.rodada, html: html });
  }

  function destroyLogin() {
    if (shellEl) {
      shellEl = null;
      stageEl = null;
      slides = {};
      mounted = {};
    }
  }

  window.addEventListener('hashchange', function () {
    var route = currentRoute();
    if (route === transitionTarget) return;
    if (route === activeRoute) return;
    if (route === 'login') {
      renderLogin();
      return;
    }
    navigateTo(route, routeDirection(activeRoute, route), true, 0);
  });

  var initial = currentRoute();
  if (!location.hash || location.hash === '#' || location.hash === '#/') {
    syncHash(initial, true);
  }
  if (initial === 'login') {
    renderLogin();
  } else {
    createShell(initial);
    mountRoute(initial, true);
    setDeckIdle(initial);
  }

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () { /* offline sem SW */ });
    });
  }
})();