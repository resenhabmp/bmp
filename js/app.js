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
  var mountedRoutes = {};
  var activeRoute = null;
  var navigationTimer = null;
  var touchResetTimer = null;
  var navigationToken = 0;
  var desiredRoute = null;
  var scrollPositions = {};
  var pointerStart = null;
  var keyboardBound = false;
  var navBallRotation = 0;
  var navImpactTimer = null;
  var deferredInstallPrompt = null;
  var pwaInstalled = false;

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

  function isPwaInstalled() {
    var standalone = false;
    try {
      standalone = !!(window.matchMedia &&
        (window.matchMedia('(display-mode: standalone)').matches ||
         window.matchMedia('(display-mode: fullscreen)').matches));
    } catch (e) { /* matchMedia indisponível */ }
    return pwaInstalled || standalone || navigator.standalone === true;
  }

  function syncInstallButton() {
    if (!shellEl) return;
    var button = shellEl.querySelector('[data-install]');
    var nav = shellEl.querySelector('.bottom-nav');
    if (!button || !nav) return;
    var installed = isPwaInstalled();
    button.hidden = installed;
    nav.classList.toggle('has-install', !installed);
    nav.classList.toggle('no-install', installed);
    button.setAttribute('aria-hidden', installed ? 'true' : 'false');
  }

  function showInstallInstructions() {
    var ua = navigator.userAgent || '';
    var isIOS = /iphone|ipad|ipod/i.test(ua);
    var isAndroid = /android/i.test(ua);
    var title = 'Instalar Resenha BMP';
    var message = isIOS
      ? 'No Safari, toque em Compartilhar e depois em “Adicionar à Tela de Início”.'
      : (isAndroid
        ? 'No Chrome, abra o menu ⋮ e escolha “Instalar aplicativo” ou “Adicionar à tela inicial”.'
        : 'No menu do navegador, escolha “Instalar Resenha BMP” ou use o ícone de instalação na barra de endereço.');
    RB.ui.openSheet({
      title: title,
      html: '<div class="install-guide">' +
        '<span class="install-guide-icon">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v11m-4-4 4 4 4-4M5 17v3h14v-3"/></svg>' +
        '</span>' +
        '<strong>Tenha o fantasy na sua tela inicial</strong>' +
        '<p>' + RB.ui.esc(message) + '</p>' +
        '<small>Depois de instalado, este botão desaparece automaticamente.</small>' +
      '</div>'
    });
  }

  function triggerPwaInstall() {
    if (isPwaInstalled()) {
      syncInstallButton();
      return;
    }

    if (!deferredInstallPrompt) {
      showInstallInstructions();
      return;
    }

    var promptEvent = deferredInstallPrompt;
    deferredInstallPrompt = null;
    syncInstallButton();

    try {
      var result = promptEvent.prompt();
      Promise.resolve(result).then(function () {
        return promptEvent.userChoice;
      }).then(function (choice) {
        if (choice && choice.outcome === 'accepted') {
          pwaInstalled = true;
        }
        syncInstallButton();
      }).catch(function () {
        showInstallInstructions();
        syncInstallButton();
      });
    } catch (e) {
      showInstallInstructions();
      syncInstallButton();
    }
  }

  function bindPwaInstallEvents() {
    if (window.__resenhaPwaEventsBound) return;
    window.__resenhaPwaEventsBound = true;

    pwaInstalled = isPwaInstalled();

    window.addEventListener('beforeinstallprompt', function (event) {
      event.preventDefault();
      deferredInstallPrompt = event;
      syncInstallButton();
    });

    window.addEventListener('appinstalled', function () {
      pwaInstalled = true;
      deferredInstallPrompt = null;
      syncInstallButton();
    });

    if (window.matchMedia) {
      var media = window.matchMedia('(display-mode: standalone)');
      var onModeChange = function () { syncInstallButton(); };
      if (media.addEventListener) media.addEventListener('change', onModeChange);
      else if (media.addListener) media.addListener(onModeChange);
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
    navBallRotation = 0;
    if (navImpactTimer) window.clearTimeout(navImpactTimer);
    navImpactTimer = null;
    screens = {};
    mountedRoutes = {};
    scrollPositions = {};

    appEl.innerHTML =
      '<div class="shell" id="app-shell">' +
        topbarHtml() +
        '<main class="stage no-transition" id="stage" aria-label="Navegação CoverFlow">' +
          ROUTES.map(screenMarkup).join('') +
        '</main>' +
        '<nav class="bottom-nav" aria-label="Navegação">' +
          '<span class="nav-ball" aria-hidden="true"><img src="./assets/bola-menu.webp" alt=""></span>' +
          TABS.map(function (tab) {
            var selected = tab.route === initialRoute;
            return '<button class="nav-item' + (selected ? ' active' : '') + '" data-tab="' + tab.route + '" aria-label="' + tab.label + '"' +
              (selected ? ' aria-current="page"' : '') + '>' +
              '<span class="nav-icon-wrap">' + (tab.route === 'escalacao' ? '<img class="nav-custom-icon" src="./assets/meu-time-icon.png" alt="">' : RB.ui.icon(tab.icon)) + '</span>' +
              '<span class="nav-label">' + tab.label + '</span></button>';
          }).join('') +
          '<button class="nav-install" type="button" data-install hidden aria-label="Instalar aplicativo">' +
            '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v11m-4-4 4 4 4-4M5 17v3h14v-3"/></svg>' +
            '<span>Instalar</span>' +
          '</button>' +
        '</nav>' +
      '</div>';

    shellEl = document.getElementById('app-shell');
    stageEl = document.getElementById('stage');
    ROUTES.forEach(function (route) {
      screens[route] = document.getElementById('screen-' + route);
    });
    bindShellEvents();
    bindCoverFlow();
    syncInstallButton();
    setScreenPositions(initialRoute, true);
  }

  function destroyShell() {
    if (navigationTimer) window.clearTimeout(navigationTimer);
    if (touchResetTimer) window.clearTimeout(touchResetTimer);
    navigationTimer = null;
    touchResetTimer = null;
    navigationToken++;
    shellEl = null;
    stageEl = null;
    screens = {};
    mountedRoutes = {};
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
    if (route === 'escalacao') {
      var previousHeader = viewEl.querySelector('.scr-head-team');
      if (previousHeader) previousHeader.remove();
      var st = RB.store.state;
      var team = RB.computeTeam(st.lineup, RB.DATA.playersById);
      var shield = '<svg viewBox="0 0 44 48" aria-hidden="true"><path d="M22 2.5 40 9v13.5c0 10-6.4 17-18 21.5C10.4 39.5 4 32.5 4 22.5V9z" fill="#B4BAC3"/><path d="M22 2.5 40 9v4L22 6.7 4 13V9z" fill="#A6ADB7"/></svg>';
      viewEl.insertAdjacentHTML('afterbegin',
        '<div class="scr-head scr-head-team">' +
          '<div class="scr-team-main">' +
            '<span class="scr-team-shield">' + shield + '</span>' +
            '<span class="scr-title"><h1>' + RB.ui.esc(st.session.timeNome) + '</h1><small>' + RB.ui.esc(st.session.nome) + '</small></span>' +
            '<button class="scr-team-edit" data-go="config" aria-label="Editar time">' + RB.ui.icon('chevD') + '</button>' +
          '</div>' +
          '<div class="scr-team-stats">' +
            '<div><small>PATRIMÔNIO</small><strong class="num">' + RB.ui.fmtMoney(RB.RULES.orcamento) + '</strong></div>' +
            '<div><small>SALDO</small><strong class="num' + (team.saldo < -0.004 ? ' neg' : '') + '">' + RB.ui.fmtMoney(team.saldo) + '</strong></div>' +
          '</div>' +
        '</div>'
      );
      return;
    }
    var sub = route === 'inicio' ? 'Sua rodada em um só lugar' : info.sub;
    viewEl.insertAdjacentHTML('afterbegin',
      '<div class="scr-head">' +
        '<span class="scr-ico">' + RB.ui.icon(info.icon) + '</span>' +
        '<span class="scr-title"><h1>' + RB.ui.esc(info.title) + '</h1><small>' + RB.ui.esc(sub) + '</small></span>' +
      '</div>'
    );
  }

  // Permite que a tela Meu Time atualize os valores do cabeçalho após cada ação.
  RB.addScreenHeading = addScreenHeading;

  function mountRoute(route, force) {
    var screen = screens[route];
    if (!screen || !RB.views[route]) return;
    if (mountedRoutes[route] && !force) return;
    var viewEl = screen.querySelector('.view');
    if (!viewEl) return;

    var oldScroll = screen.scrollTop;
    viewEl.innerHTML = '';
    RB.views[route](viewEl, { go: RB.go, rerender: RB.rerender });
    addScreenHeading(route, viewEl);
    mountedRoutes[route] = true;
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
      screen.style.removeProperty('transform');
      screen.style.removeProperty('transition');
      screen.style.removeProperty('opacity');
      screen.style.removeProperty('visibility');
      screen.style.removeProperty('--screen-dim');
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
      // Força o registro do estado estável e libera a próxima navegação
      // no mesmo ciclo, sem deixar um RAF atrasado interferir no menu.
      void stageEl.offsetWidth;
      stageEl.classList.remove('no-transition');
    }
  }

  function updateNavigation(route) {
    if (!shellEl) return;
    var nav = shellEl.querySelector('.bottom-nav');
    if (!nav) return;

    var targetButton = nav.querySelector('[data-tab="' + route + '"]');
    // Rotas extras abertas pelo cabeçalho (Resenha/Configurações)
    // mantêm a última aba principal marcada, sem mover a bola.
    if (!targetButton) return;

    var previousButton = nav.querySelector('.nav-item.active');
    var ball = nav.querySelector('.nav-ball');
    var ballSize = 44;

    if (ball && targetButton) {
      var navRect = nav.getBoundingClientRect();
      var targetRect = targetButton.getBoundingClientRect();
      var targetCenter = targetRect.left - navRect.left + targetRect.width / 2;
      var targetX = targetCenter - ballSize / 2;

      if (!nav.classList.contains('nav-ready') || !previousButton) {
        nav.classList.add('nav-no-motion');
        nav.style.setProperty('--nav-ball-x', targetX + 'px');
        nav.style.setProperty('--nav-ball-rotation', '0deg');
        navBallRotation = 0;
        void nav.offsetWidth;
        nav.classList.remove('nav-no-motion');
        nav.classList.add('nav-ready');
      } else if (previousButton !== targetButton) {
        var previousRect = previousButton.getBoundingClientRect();
        var previousCenter = previousRect.left - navRect.left + previousRect.width / 2;
        var distance = targetCenter - previousCenter;
        navBallRotation += distance / (ballSize / 2) * (180 / Math.PI);

        nav.style.setProperty('--nav-ball-x', targetX + 'px');
        nav.style.setProperty('--nav-ball-rotation', navBallRotation + 'deg');
        nav.classList.add('nav-moving');

        var iconWrap = targetButton.querySelector('.nav-icon-wrap');
        if (iconWrap) {
          iconWrap.classList.remove('impact-from-left', 'impact-from-right');
          void iconWrap.offsetWidth;
          iconWrap.classList.add(distance >= 0 ? 'impact-from-left' : 'impact-from-right');
          if (navImpactTimer) window.clearTimeout(navImpactTimer);
          navImpactTimer = window.setTimeout(function () {
            iconWrap.classList.remove('impact-from-left', 'impact-from-right');
            navImpactTimer = null;
          }, 460);
        }

        window.setTimeout(function () {
          nav.classList.remove('nav-moving');
        }, 480);
      }
    }

    nav.querySelectorAll('[data-tab]').forEach(function (button) {
      var selected = button === targetButton;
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
      mountRoute(target, true);
      setScreenPositions(target, true);
      desiredRoute = null;
      return;
    }

    // Uma nova ação (inclusive toque no menu) interrompe imediatamente
    // a animação anterior e parte da tela que já está selecionada.
    if (navigationTimer) window.clearTimeout(navigationTimer);
    if (touchResetTimer) window.clearTimeout(touchResetTimer);
    navigationTimer = null;
    touchResetTimer = null;

    if (desiredRoute || (stageEl && (stageEl.classList.contains('touch-dragging') || (touchResetTimer && stageEl.classList.contains('transitioning'))))) {
      navigationToken++;
      desiredRoute = null;
      if (stageEl) stageEl.classList.remove('touch-dragging');
      setScreenPositions(activeRoute, true);
    }

    var token = ++navigationToken;
    if (target === activeRoute) {
      mountRoute(target, true);
      setScreenPositions(target, true);
      desiredRoute = null;
      return;
    }

    var from = activeRoute;
    var direction = routeDirection(from, target);
    var fromScreen = screens[from];
    var targetScreen = screens[target];
    if (!fromScreen || !targetScreen) return;

    desiredRoute = target;
    if (screens[from]) scrollPositions[from] = screens[from].scrollTop;

    // Páginas já visitadas permanecem montadas: troca de cartão não
    // reconstrói listas, componentes e listeners a cada gesto.
    mountRoute(target, false);

    stageEl.classList.add('transitioning');
    stageEl.classList.add('no-transition');
    ROUTES.forEach(function (name) {
      var screen = screens[name];
      if (!screen) return;
      screen.style.removeProperty('transform');
      screen.style.removeProperty('transition');
      screen.style.removeProperty('opacity');
      screen.style.removeProperty('--screen-dim');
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

    // Apenas 390 ms de animação. Não há fila nem bloqueio de navegação.
    navigationTimer = window.setTimeout(function () {
      if (token !== navigationToken) return;
      setScreenPositions(target, false);
      navigationTimer = null;
      desiredRoute = null;
    }, 390);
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

      var install = event.target.closest && event.target.closest('[data-install]');
      if (install) {
        event.preventDefault();
        triggerPwaInstall();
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

    var suppressClickUntil = 0;
    var touchGesture = null;

    function getTouch(list, identifier) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].identifier === identifier) return list[i];
      }
      return null;
    }

    function clearTouchInline(route, targetRoute) {
      [route, targetRoute].forEach(function (name) {
        var screen = name && screens[name];
        if (!screen) return;
        screen.style.removeProperty('transform');
        screen.style.removeProperty('transition');
        screen.style.removeProperty('opacity');
        screen.style.removeProperty('visibility');
        screen.style.removeProperty('--screen-dim');
      });
    }

    function resetTouchPreview(animateBack) {
      var g = touchGesture;
      if (!g || g.intent !== 'horizontal') {
        touchGesture = null;
        return;
      }

      touchGesture = null;
      stageEl.classList.remove('touch-dragging');

      var from = screens[g.from];
      var next = g.to ? screens[g.to] : null;
      if (animateBack) {
        if (from) {
          from.style.transition = 'transform .2s cubic-bezier(.2,.8,.2,1)';
          from.style.removeProperty('transform');
          from.style.removeProperty('opacity');
          from.style.removeProperty('--screen-dim');
        }
        if (next) {
          next.style.transition = 'transform .2s cubic-bezier(.2,.8,.2,1), opacity .2s ease';
          next.style.removeProperty('transform');
          next.style.removeProperty('opacity');
          next.style.removeProperty('--screen-dim');
          next.style.removeProperty('visibility');
        }
        touchResetTimer = window.setTimeout(function () {
          touchResetTimer = null;
          if (!desiredRoute && activeRoute === g.from) setScreenPositions(g.from, false);
        }, 220);
      } else {
        clearTouchInline(g.from, g.to);
        stageEl.classList.remove('touch-dragging');
        if (activeRoute === g.from) setScreenPositions(g.from, false);
      }
    }

    function paintTouchPreview(g, dx) {
      var direction = dx < 0 ? 1 : -1;
      var target = adjacentRoute(g.from, direction);
      var currentScreen = screens[g.from];
      var targetScreen = screens[target];
      if (!currentScreen || !targetScreen) return;

      if (g.to && g.to !== target && screens[g.to]) {
        var previous = screens[g.to];
        previous.classList.remove('side-l', 'side-r');
        previous.classList.add('screen-away');
        previous.style.removeProperty('transform');
        previous.style.removeProperty('transition');
        previous.style.removeProperty('opacity');
        previous.style.removeProperty('--screen-dim');
        previous.style.removeProperty('visibility');
        previous.style.removeProperty('z-index');
      }

      g.direction = direction;
      g.to = target;
      var width = Math.max(1, stageEl.clientWidth);
      var progress = Math.min(1, Math.abs(dx) / (width * .64));
      var sideSign = direction > 0 ? 1 : -1;
      var angle = direction > 0 ? -34 : 34;
      var outgoingAngle = direction > 0 ? 22 : -22;

      stageEl.classList.add('transitioning', 'touch-dragging');
      currentScreen.style.transition = 'none';
      targetScreen.style.transition = 'none';
      targetScreen.classList.remove('screen-away', 'active', 'side-l', 'side-r');
      targetScreen.classList.add(direction > 0 ? 'side-r' : 'side-l');
      targetScreen.style.visibility = 'visible';
      targetScreen.style.zIndex = '6';
      targetScreen.setAttribute('aria-hidden', 'false');

      currentScreen.style.transform =
        'translate3d(' + (dx * .72) + 'px,0,0) rotateY(' + (Math.sign(dx) * outgoingAngle) + 'deg) scale(' + (1 - progress * .07) + ')';
      currentScreen.style.zIndex = '5';

      targetScreen.style.transform =
        'translate3d(' + (sideSign * 86 * (1 - progress)) + '%,0,0) rotateY(' + (angle * (1 - progress)) + 'deg) scale(' + (.84 + progress * .16) + ')';
      targetScreen.style.opacity = '1';
      targetScreen.style.setProperty('--screen-dim', String(1 - progress));
    }

    // Clique curto nas laterais ainda abre o cartão; um swipe cancela o click fantasma.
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

    // MOBILE: toque dedicado. O navegador continua responsável pelo scroll vertical.
    stageEl.addEventListener('touchstart', function (event) {
      if (event.touches.length !== 1 || !activeRoute || !canSwipeFrom(event.target)) {
        touchGesture = null;
        return;
      }
      var sheetRoot = document.getElementById('sheet-root');
      if (sheetRoot && sheetRoot.classList.contains('open')) return;

      var touch = event.touches[0];
      touchGesture = {
        identifier: touch.identifier,
        from: activeRoute,
        startX: touch.clientX,
        startY: touch.clientY,
        lastX: touch.clientX,
        startedAt: Date.now(),
        intent: 'pending',
        to: null,
        direction: 0
      };
    }, { passive: true });

    stageEl.addEventListener('touchmove', function (event) {
      var g = touchGesture;
      if (!g) return;
      if (event.touches.length !== 1) {
        resetTouchPreview(false);
        return;
      }
      var touch = getTouch(event.touches, g.identifier);
      if (!touch) return;

      var dx = touch.clientX - g.startX;
      var dy = touch.clientY - g.startY;
      var ax = Math.abs(dx);
      var ay = Math.abs(dy);

      if (g.intent === 'pending') {
        if (Math.max(ax, ay) < 5) return;

        // Deixa scroll vertical com o browser. Horizontal é do CoverFlow.
        if (ay > ax * 1.2) {
          g.intent = 'vertical';
          touchGesture = null;
          return;
        }
        if (ax < ay * 1.08) return;
        g.intent = 'horizontal';
      }

      if (g.intent === 'horizontal') {
        if (event.cancelable) event.preventDefault();
        g.lastX = touch.clientX;
        paintTouchPreview(g, dx);
      }
    }, { passive: false });

    stageEl.addEventListener('touchend', function (event) {
      var g = touchGesture;
      if (!g) return;
      var touch = getTouch(event.changedTouches, g.identifier);
      if (!touch) return;
      touchGesture = null;

      if (g.intent !== 'horizontal') return;
      var dx = touch.clientX - g.startX;
      var distance = Math.abs(dx);
      var elapsed = Math.max(1, Date.now() - g.startedAt);
      var velocity = distance / elapsed;
      var threshold = Math.max(20, Math.min(29, stageEl.clientWidth * .065));
      var quickFlick = distance >= 10 && elapsed <= 250 && velocity >= .075;

      suppressClickUntil = Date.now() + 420;
      stageEl.classList.remove('touch-dragging');

      if (distance >= threshold || quickFlick) {
        var target = g.to || adjacentRoute(g.from, dx < 0 ? 1 : -1);
        clearTouchInline(g.from, target);
        RB.go(target);
      } else {
        // Arraste curto volta suavemente ao cartão atual, sem travar a navegação.
        touchGesture = g;
        resetTouchPreview(true);
      }
    }, { passive: true });

    stageEl.addEventListener('touchcancel', function () {
      if (touchGesture && touchGesture.intent === 'horizontal') {
        resetTouchPreview(true);
      } else {
        touchGesture = null;
      }
    }, { passive: true });

    // DESKTOP: arraste com mouse; ponteiro touch é tratado acima para
    // não competir com o scroll nativo do navegador mobile.
    stageEl.addEventListener('pointerdown', function (event) {
      if (event.pointerType === 'touch') return;
      if (!event.isPrimary || event.button > 0 || !activeRoute || !canSwipeFrom(event.target)) return;
      pointerStart = {
        x: event.clientX, y: event.clientY, pointerId: event.pointerId,
        startedAt: Date.now(), intent: 'pending'
      };
    });

    stageEl.addEventListener('pointermove', function (event) {
      var start = pointerStart;
      if (!start || start.pointerId !== event.pointerId) return;
      var dx = event.clientX - start.x;
      var dy = event.clientY - start.y;
      var ax = Math.abs(dx), ay = Math.abs(dy);
      if (start.intent === 'pending') {
        if (Math.max(ax, ay) < 5) return;
        if (ay > ax * 1.2) { pointerStart = null; return; }
        if (ax < ay * 1.08) return;
        start.intent = 'horizontal';
        if (stageEl.setPointerCapture) {
          try { stageEl.setPointerCapture(event.pointerId); } catch (e) { /* fallback */ }
        }
      }
      if (start.intent === 'horizontal' && event.cancelable) event.preventDefault();
    }, { passive: false });

    stageEl.addEventListener('pointerup', function (event) {
      var start = pointerStart;
      if (!start || start.pointerId !== event.pointerId) return;
      pointerStart = null;
      if (start.intent !== 'horizontal') return;
      var dx = event.clientX - start.x;
      var distance = Math.abs(dx);
      var elapsed = Math.max(1, Date.now() - start.startedAt);
      if (distance >= Math.max(28, stageEl.clientWidth * .075) ||
          (distance >= 12 && elapsed <= 250 && distance / elapsed >= .09)) {
        RB.go(adjacentRoute(activeRoute, dx < 0 ? 1 : -1));
      }
    });

    stageEl.addEventListener('pointercancel', function () { pointerStart = null; });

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
    if (touchResetTimer) window.clearTimeout(touchResetTimer);
    navigationTimer = null;
    touchResetTimer = null;
    navigationToken++;
    desiredRoute = null;
    if (stageEl) stageEl.classList.remove('touch-dragging');
    mountRoute(activeRoute, true);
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

  bindPwaInstallEvents();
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