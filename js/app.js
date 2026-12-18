/* ============================================================
   RESENHA BMP — Shell e CoverFlow baseado no terrao.html
   Sete páginas reais no mesmo trilho. A página ativa ocupa o
   centro; anterior e próxima ficam nas laterais em perspectiva.
   A navegação avança um cartão por vez e fecha em loop.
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

  // As duas páginas extras continuam acessíveis pelo cabeçalho.
  var ROUTES = ['inicio', 'parciais', 'escalacao', 'jogos', 'ligas', 'resenha', 'config'];
  var ROUTE_INFO = {
    inicio: { title: 'Início', sub: 'Resumo da sua rodada', icon: 'home' },
    parciais: { title: 'Parciais', sub: 'Pontuação ao vivo dos atletas', icon: 'ball' },
    escalacao: { title: 'Meu time', sub: 'Monte sua escalação para a rodada', icon: 'shirt' },
    jogos: { title: 'Jogos', sub: 'Partidas da rodada', icon: 'pitch' },
    ligas: { title: 'Ligas', sub: 'Rankings com a galera', icon: 'trophy' },
    resenha: { title: 'Resenha', sub: 'Posts, reações e comentários', icon: 'chat' },
    config: { title: 'Configurações', sub: 'Perfil e preferências', icon: 'sliders' }
  };

  var shellEl = null;
  var stageEl = null;
  var screens = {};
  var activeRoute = null;
  var navigationTimer = null;
  var navigationToken = 0;
  var desiredRoute = null;
  var scrollPositions = {};
  var pointerStart = null;
  var keyboardBound = false;

  function parseRoute() {
    return (location.hash || '').replace(/^#\/?/, '').split('?')[0].trim();
  }

  function currentRoute() {
    var name = parseRoute();
    if (!RB.store.state.session.logged) return 'login';
    if (!name || name === 'login' || name === 'mais' || !RB.views[name]) return 'escalacao';
    return name;
  }

  function routeIndex(route) {
    return ROUTES.indexOf(route);
  }

  function wrapIndex(index) {
    return (index + ROUTES.length) % ROUTES.length;
  }

  function routeDirection(from, to) {
    var a = routeIndex(from), b = routeIndex(to);
    if (a < 0 || b < 0 || a === b) return 1;
    var forward = wrapIndex(b - a);
    var backward = wrapIndex(a - b);
    return forward <= backward ? 1 : -1;
  }

  function adjacentRoute(route, direction) {
    return ROUTES[wrapIndex(routeIndex(route) + direction)];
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

  function screenMarkup(route) {
    return '<section class="screen' + (route === activeRoute ? ' active' : ' screen-away') +
      '" data-screen="' + route + '" id="screen-' + route + '" aria-label="' + ROUTE_INFO[route].title + '">' +
      '<main class="view view-' + route + '" id="view-' + route + '"></main>' +
    '</section>';
  }

  function createShell(initialRoute) {
    document.body.classList.remove('is-login');
    screens = {};
    scrollPositions = {};

    appEl.innerHTML =
      '<div class="shell" id="app-shell">' +
        topbarHtml() +
        '<main class="stage no-transition" id="stage" aria-label="Navegação CoverFlow">' +
          ROUTES.map(screenMarkup).join('') +
        '</main>' +
        '<nav class="bottom-nav" aria-label="Navegação">' +
          TABS.map(function (tab) {
            var selected = tab.route === initialRoute;
            return '<button class="nav-item' + (selected ? ' active' : '') + '" data-tab="' + tab.route + '"' +
              (selected ? ' aria-current="page"' : '') + '>' +
              RB.ui.icon(tab.icon) + '<span>' + tab.label + '</span></button>';
          }).join('') +
        '</nav>' +
      '</div>';

    shellEl = document.getElementById('app-shell');
    stageEl = document.getElementById('stage');
    ROUTES.forEach(function (route) {
      screens[route] = document.getElementById('screen-' + route);
    });
    bindShellEvents();
    bindCoverFlow();
    setScreenPositions(initialRoute, true);
  }

  function destroyShell() {
    if (navigationTimer) window.clearTimeout(navigationTimer);
    navigationTimer = null;
    navigationToken++;
    shellEl = null;
    stageEl = null;
    screens = {};
    activeRoute = null;
    desiredRoute = null;
  }

  function renderLogin() {
    if (activeRoute === 'login' && appEl.querySelector('.login')) return;
    destroyShell();
    activeRoute = 'login';
    document.body.classList.add('is-login');
    appEl.innerHTML = '';
    var loginEl = document.createElement('div');
    loginEl.className = 'login';
    appEl.appendChild(loginEl);
    RB.views.login(loginEl, { go: RB.go });
  }

  function addScreenHeading(route, viewEl) {
    if (route === 'parciais') return; // O módulo já possui título e subtítulo próprios.
    var info = ROUTE_INFO[route];
    var sub = info.sub;
    if (route === 'inicio') sub = 'Sua rodada em um só lugar';
    if (route === 'escalacao') sub = RB.store.state.session.timeNome || info.sub;
    viewEl.insertAdjacentHTML('afterbegin',
      '<div class="scr-head">' +
        '<span class="scr-ico">' + RB.ui.icon(info.icon) + '</span>' +
        '<span class="scr-title"><h1>' + RB.ui.esc(info.title) + '</h1><small>' + RB.ui.esc(sub) + '</small></span>' +
      '</div>'
    );
  }

  function mountRoute(route) {
    var screen = screens[route];
    if (!screen || !RB.views[route]) return;
    var viewEl = screen.querySelector('.view');
    if (!viewEl) return;

    var oldScroll = screen.scrollTop;
    viewEl.innerHTML = '';
    RB.views[route](viewEl, { go: RB.go, rerender: RB.rerender });
    addScreenHeading(route, viewEl);
    screen.scrollTop = Math.min(oldScroll, Math.max(0, screen.scrollHeight - screen.clientHeight));
  }

  function setScreenPositions(route, immediate) {
    if (!stageEl) return;
    var index = routeIndex(route);
    if (index < 0) return;

    if (immediate) {
      stageEl.classList.remove('transitioning');
      stageEl.classList.add('no-transition');
    }
    ROUTES.forEach(function (name, i) {
      var screen = screens[name];
      if (!screen) return;

      var delta = wrapIndex(i - index);
      screen.classList.remove('active', 'side-l', 'side-r', 'screen-away');
      screen.setAttribute('aria-hidden', 'true');

      if (delta === 0) {
        screen.classList.add('active');
        screen.style.zIndex = '5';
        screen.setAttribute('aria-hidden', 'false');
      } else if (delta === 1) {
        screen.classList.add('side-r');
        screen.style.zIndex = '2';
        screen.setAttribute('aria-hidden', 'false');
      } else if (delta === ROUTES.length - 1) {
        screen.classList.add('side-l');
        screen.style.zIndex = '2';
        screen.setAttribute('aria-hidden', 'false');
      } else {
        screen.classList.add('screen-away');
        screen.style.zIndex = '1';
      }
    });

    if (!immediate) stageEl.classList.remove('transitioning');

    activeRoute = route;
    updateNavigation(route);

    if (immediate) {
      // Força o navegador a registrar a posição inicial antes de liberar as transições.
      void stageEl.offsetWidth;
      requestAnimationFrame(function () {
        if (stageEl) stageEl.classList.remove('no-transition');
      });
    }
  }

  function updateNavigation(route) {
    if (!shellEl) return;
    shellEl.querySelectorAll('[data-tab]').forEach(function (button) {
      var selected = button.getAttribute('data-tab') === route;
      button.classList.toggle('active', selected);
      if (selected) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
  }

  function startNavigation(target) {
    if (!target || !RB.views[target]) return;
    if (target === 'login') {
      renderLogin();
      return;
    }
    if (!shellEl) {
      activeRoute = target;
      createShell(target);
      mountRoute(target);
      setScreenPositions(target, true);
      desiredRoute = null;
      return;
    }

    if (navigationTimer) window.clearTimeout(navigationTimer);
    navigationTimer = null;
    var token = ++navigationToken;

    // Se uma navegação anterior ainda estava a meio, alinha o trilho
    // no cartão que já foi escolhido antes de iniciar a próxima.
    if (desiredRoute) setScreenPositions(activeRoute, true);

    if (target === activeRoute) {
      mountRoute(target);
      setScreenPositions(target, true);
      desiredRoute = null;
      return;
    }

    desiredRoute = target;
    var from = activeRoute;
    var direction = routeDirection(from, target);
    var fromScreen = screens[from];
    var targetScreen = screens[target];
    if (!fromScreen || !targetScreen) return;

    if (screens[from]) scrollPositions[from] = screens[from].scrollTop;
    mountRoute(target);

    // Mostra as telas laterais apenas enquanto os dois cartões estão em movimento.
    stageEl.classList.add('transitioning');

    // Primeiro posiciona o cartão de destino na lateral escolhida,
    // sem transição. Depois libera o CSS para o movimento 3D real.
    stageEl.classList.add('no-transition');
    ROUTES.forEach(function (name) {
      var screen = screens[name];
      if (!screen) return;
      screen.classList.remove('active', 'side-l', 'side-r', 'screen-away');
      screen.classList.add('screen-away');
      screen.style.zIndex = '1';
      screen.setAttribute('aria-hidden', 'true');
    });

    fromScreen.classList.remove('screen-away', 'side-l', 'side-r');
    fromScreen.classList.add('active');
    fromScreen.style.zIndex = '5';
    fromScreen.setAttribute('aria-hidden', 'false');

    targetScreen.classList.remove('screen-away', 'active', 'side-l', 'side-r');
    targetScreen.classList.add(direction > 0 ? 'side-r' : 'side-l');
    targetScreen.style.zIndex = '2';
    targetScreen.setAttribute('aria-hidden', 'false');

    void stageEl.offsetWidth;
    stageEl.classList.remove('no-transition');

    requestAnimationFrame(function () {
      if (token !== navigationToken) return;
      fromScreen.classList.remove('active');
      fromScreen.classList.add(direction > 0 ? 'side-l' : 'side-r');
      fromScreen.style.zIndex = '2';
      fromScreen.setAttribute('aria-hidden', 'false');

      targetScreen.classList.remove('side-l', 'side-r', 'screen-away');
      targetScreen.classList.add('active');
      targetScreen.style.zIndex = '5';
      targetScreen.setAttribute('aria-hidden', 'false');

      activeRoute = target;
      updateNavigation(target);
    });

    // Após a animação, deixa apenas a página ativa e as duas vizinhas
    // visíveis, como no exemplo HTML. Nenhuma tela fica empilhada atrás.
    navigationTimer = window.setTimeout(function () {
      if (token !== navigationToken) return;
      setScreenPositions(target, false);
      navigationTimer = null;
      desiredRoute = null;
    }, 650);
  }
  function bindShellEvents() {
    if (!shellEl || shellEl.dataset.eventsBound === '1') return;
    shellEl.dataset.eventsBound = '1';

    shellEl.addEventListener('click', function (event) {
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
  }

  function canSwipeFrom(target) {
    if (!target || !target.closest) return true;
    // Campos e áreas com rolagem própria ficam com o gesto nativo.
    // Botões podem iniciar um swipe: um toque curto continua sendo clique.
    return !target.closest(
      'a,input,textarea,select,label,[contenteditable="true"],' +
      '[data-no-swipe],.sheet,.scrim,.market-list,.hscroll,.chip-row,' +
      '.scroll-x,.table-wrap,.mf-panel'
    );
  }

  function bindCoverFlow() {
    if (!stageEl) return;

    // Um toque curto mantém os cliques. Um gesto horizontal só navega
    // depois de o movimento ficar claramente diferente da rolagem vertical.
    var suppressClickUntil = 0;

    stageEl.addEventListener('click', function (event) {
      if (Date.now() < suppressClickUntil) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      var screen = event.target.closest && event.target.closest('.screen.side-l,.screen.side-r');
      if (!screen) return;
      var route = screen.getAttribute('data-screen');
      if (route) {
        event.preventDefault();
        event.stopPropagation();
        RB.go(route);
      }
    }, true);

    stageEl.addEventListener('pointerdown', function (event) {
      if (!event.isPrimary || event.button > 0 || !activeRoute || !canSwipeFrom(event.target)) return;

      var sheetRoot = document.getElementById('sheet-root');
      if (sheetRoot && sheetRoot.classList.contains('open')) return;

      pointerStart = {
        x: event.clientX,
        y: event.clientY,
        pointerId: event.pointerId,
        pointerType: event.pointerType,
        startedAt: Date.now(),
        lastX: event.clientX,
        lastAt: Date.now(),
        intent: 'pending',
        captured: false
      };
      // NÃO capturar aqui. A captura prematura atrapalha o scroll nativo
      // vertical em alguns navegadores mobile.
    }, { passive: true });

    stageEl.addEventListener('pointermove', function (event) {
      var start = pointerStart;
      if (!start || start.pointerId !== event.pointerId) return;

      var dx = event.clientX - start.x;
      var dy = event.clientY - start.y;
      var ax = Math.abs(dx);
      var ay = Math.abs(dy);

      if (start.intent === 'pending') {
        if (Math.max(ax, ay) < 8) return;

        // Movimento vertical: entrega imediatamente ao navegador.
        if (ay > ax * 1.12) {
          pointerStart = null;
          return;
        }

        // Movimento diagonal ainda ambíguo: espera mais alguns pixels.
        if (ax < ay * 1.12) return;

        // Movimento horizontal confirmado: agora o app assume o gesto.
        start.intent = 'horizontal';
        stageEl.classList.add('is-swiping');
        if (stageEl.setPointerCapture) {
          try {
            stageEl.setPointerCapture(event.pointerId);
            start.captured = true;
          } catch (e) { /* fallback sem captura */ }
        }
      }

      if (start.intent === 'horizontal') {
        if (event.cancelable) event.preventDefault();
        start.lastX = event.clientX;
        start.lastAt = Date.now();
      }
    }, { passive: false });

    stageEl.addEventListener('pointerup', function (event) {
      var start = pointerStart;
      if (!start || start.pointerId !== event.pointerId) return;
      pointerStart = null;
      stageEl.classList.remove('is-swiping');

      if (start.intent !== 'horizontal') return;

      var dx = event.clientX - start.x;
      var distance = Math.abs(dx);
      var elapsed = Math.max(1, Date.now() - start.startedAt);
      var velocity = distance / elapsed;
      var threshold = Math.max(38, Math.min(66, stageEl.clientWidth * 0.12));
      var quickFlick = distance >= 22 && elapsed <= 260 && velocity >= 0.28;

      // Evita que o gesto horizontal dispare também o clique do botão
      // que estava embaixo do dedo.
      suppressClickUntil = Date.now() + 500;

      if (distance >= threshold || quickFlick) {
        RB.go(adjacentRoute(activeRoute, dx < 0 ? 1 : -1));
      }
    }, { passive: true });

    stageEl.addEventListener('pointercancel', function () {
      pointerStart = null;
      stageEl.classList.remove('is-swiping');
    }, { passive: true });

    if (!keyboardBound) {
      keyboardBound = true;
      document.addEventListener('keydown', function (event) {
        if (!activeRoute || activeRoute === 'login') return;
        if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement && document.activeElement.tagName)) return;
        var sheetRoot = document.getElementById('sheet-root');
        if (sheetRoot && sheetRoot.classList.contains('open')) return;
        if (event.key === 'ArrowRight') RB.go(adjacentRoute(activeRoute, 1));
        if (event.key === 'ArrowLeft') RB.go(adjacentRoute(activeRoute, -1));
      });
    }
  }
  RB.go = function (name) {
    RB.ui.closeSheet();
    if (name === 'mais') name = 'inicio';

    if (name === 'login' || !RB.store.state.session.logged) {
      syncHash('login', false);
      renderLogin();
      return;
    }

    if (!RB.views[name]) return;
    if (name === activeRoute && location.hash === '#/' + name) {
      RB.rerender();
      return;
    }
    syncHash(name, false);
    startNavigation(name);
  };

  RB.rerender = function () {
    if (!activeRoute || activeRoute === 'login') {
      renderLogin();
      return;
    }
    if (navigationTimer) window.clearTimeout(navigationTimer);
    navigationTimer = null;
    navigationToken++;
    desiredRoute = null;
    mountRoute(activeRoute);
    setScreenPositions(activeRoute, true);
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

  function openMoreSheet() {
    var items = [
      { id: 'inicio', icon: 'home', title: 'Início', sub: 'Resumo do seu time' },
      { id: 'resenha', icon: 'chat', title: 'Resenha', sub: 'Posts, reações e comentários' },
      { id: 'ligas', icon: 'trophy', title: 'Ligas', sub: 'Rankings e convites' },
      { id: 'config', icon: 'sliders', title: 'Configurações', sub: 'Perfil e preferências' },
      { id: 'logout', icon: 'logout', title: 'Sair', red: true }
    ];
    var html = '<div class="menu">' + items.map(function (item) {
      return '<button class="menu-item" data-more="' + item.id + '">' +
        '<span class="menu-ico' + (item.red ? ' red' : '') + '">' +
          (item.red ? RB.ui.icon(item.icon) : RB.ui.illo(item.icon)) + '</span>' +
        '<span class="menu-main"><strong>' + item.title + '</strong><small>' + (item.sub || '') + '</small></span>' +
        RB.ui.icon('chevR', 'chev') +
      '</button>';
    }).join('') + '</div>';

    RB.ui.openSheet({
      title: 'Mais itens',
      html: html,
      onMount: function (root) {
        root.querySelectorAll('[data-more]').forEach(function (button) {
          button.addEventListener('click', function () {
            var value = button.getAttribute('data-more');
            RB.ui.closeSheet();
            if (value === 'logout') {
              RB.store.logout();
              RB.go('login');
            } else {
              RB.go(value);
            }
          });
        });
      }
    });
  }

  window.addEventListener('hashchange', function () {
    var route = currentRoute();
    if (route === 'login') {
      renderLogin();
      return;
    }
    if (route === desiredRoute) return;
    if (route === activeRoute) {
      if (desiredRoute) {
        if (navigationTimer) window.clearTimeout(navigationTimer);
        navigationTimer = null;
        navigationToken++;
        desiredRoute = null;
        setScreenPositions(activeRoute, true);
      }
      return;
    }
    startNavigation(route);
  });

  var initial = currentRoute();
  if (!location.hash || location.hash === '#' || location.hash === '#/') {
    syncHash(initial, true);
  }

  if (initial === 'login') {
    renderLogin();
  } else {
    activeRoute = initial;
    createShell(initial);
    mountRoute(initial);
    setScreenPositions(initial, true);
  }

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () { /* offline sem SW */ });
    });
  }
})();