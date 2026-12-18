/* RESENHA BMP — Parciais (pontuação ao vivo, filtros, busca, scouts) */
(function () {
  'use strict';

  RB.views.parciais = function (viewEl) {
    var ui = RB.ui, esc = ui.esc, st = RB.store.state;
    var filterPos = 'TODOS';
    var query = '';
    var sortKey = 'pontos';
    var SORTS = [
      { key: 'pontos', label: 'Pontos' },
      { key: 'media', label: 'Média' },
      { key: 'preco', label: 'Preço' }
    ];

    var lineupIds = {};
    Object.keys(st.lineup.slots).forEach(function (k) {
      if (st.lineup.slots[k]) lineupIds[st.lineup.slots[k]] = true;
    });
    Object.keys(st.lineup.bench || {}).forEach(function (k) {
      if (st.lineup.bench[k]) lineupIds[st.lineup.bench[k]] = true;
    });

    function sortDef() {
      var d = SORTS[0];
      SORTS.forEach(function (s) { if (s.key === sortKey) d = s; });
      return d;
    }

    function filtered() {
      var q = query.trim().toLowerCase();
      var list = RB.DATA.players.filter(function (p) {
        if (filterPos !== 'TODOS' && p.posicao !== filterPos) return false;
        if (!q) return true;
        var club = RB.DATA.clubsById[p.clubeId] || {};
        return p.apelido.toLowerCase().indexOf(q) >= 0 ||
          String(club.nome || '').toLowerCase().indexOf(q) >= 0 ||
          String(club.abbr || '').toLowerCase().indexOf(q) >= 0;
      });
      list.sort(function (a, b) {
        return (b[sortKey] - a[sortKey]) || (a.apelido < b.apelido ? -1 : 1);
      });
      return list;
    }

    function rowHtml(p) {
      var club = RB.DATA.clubsById[p.clubeId] || { abbr: '?' };
      var varHtml;
      if (p.status === 'nao_entrou') varHtml = '<small class="off">Não entrou</small>';
      else if (p.status === 'saiu') varHtml = '<small class="off">Saiu</small>';
      else if (p.variacao > 0) varHtml = '<small>↑ ' + ui.fmtPts(p.variacao) + '</small>';
      else if (p.variacao < 0) varHtml = '<small class="down">↓ ' + ui.fmtPts(Math.abs(p.variacao)) + '</small>';
      else varHtml = '<small class="off">—</small>';

      return '<button class="pl-row" data-player="' + p.id + '">' +
        ui.avatar(p.apelido, 'sm') +
        '<span class="pl-main">' +
          '<strong>' + esc(p.apelido) + (lineupIds[p.id] ? ' <span class="badge pos" style="height:17px;padding:0 6px;font-size:8.5px;vertical-align:middle">NO TIME</span>' : '') + '</strong>' +
          '<small>' + esc(club.abbr) + ' · ' + p.posicao + ' · Média ' + ui.fmtPts(p.media) + '</small>' +
        '</span>' +
        '<span class="pl-pts"><strong class="num' + (p.pontos < 0 ? ' neg' : '') + '">' + ui.fmtPts(p.pontos) + '</strong>' + varHtml + '</span>' +
      '</button>';
    }

    var listEl, countEl;

    function renderList() {
      var list = filtered();
      countEl.textContent = list.length + (list.length === 1 ? ' jogador' : ' jogadores');
      if (!list.length) {
        listEl.innerHTML = '<div class="empty">' + ui.icon('search') + '<strong>Nenhum jogador encontrado</strong><small>Tente outro nome ou clube.</small></div>';
        return;
      }
      listEl.innerHTML = '<div class="card list-card">' + list.map(rowHtml).join('') + '</div>';
      listEl.querySelectorAll('[data-player]').forEach(function (btn) {
        btn.addEventListener('click', function () { openPlayer(btn.getAttribute('data-player')); });
      });
    }

    function draw() {
      var total = RB.DATA.players.length;
      var posChips = [{ key: 'TODOS', label: 'Todos' }, { key: 'GOL', label: 'GOL' }, { key: 'LAT', label: 'LAT' },
        { key: 'ZAG', label: 'ZAG' }, { key: 'MEI', label: 'MEI' }, { key: 'ATA', label: 'ATA' }, { key: 'TEC', label: 'TEC' }];

      viewEl.innerHTML =
        '<h1 class="page-title">Parciais</h1>' +

        '<div class="chip-row">' + posChips.map(function (c) {
          var n = c.key === 'TODOS' ? total : RB.DATA.players.filter(function (p) { return p.posicao === c.key; }).length;
          return '<button class="chip' + (filterPos === c.key ? ' active' : '') + '" data-pos="' + c.key + '">' + c.label + ' · ' + n + '</button>';
        }).join('') + '</div>' +

        '<div class="search">' + ui.icon('search') + '<input class="input" id="pl-search" placeholder="Buscar jogador ou clube" autocomplete="off"></div>' +

        '<div class="card-row">' +
          '<span class="result-count" id="pl-count"></span>' +
          '<button class="chip" id="pl-sort">Ordenar: ' + sortDef().label + ' ' + ui.icon('chevD') + '</button>' +
        '</div>' +

        '<div id="pl-results"></div>';

      listEl = viewEl.querySelector('#pl-results');
      countEl = viewEl.querySelector('#pl-count');
      var searchEl = viewEl.querySelector('#pl-search');
      searchEl.value = query;
      searchEl.addEventListener('input', function () {
        query = searchEl.value;
        renderList();
      });

      viewEl.querySelectorAll('[data-pos]').forEach(function (chip) {
        chip.addEventListener('click', function () {
          filterPos = chip.getAttribute('data-pos');
          draw();
        });
      });

      viewEl.querySelector('#pl-sort').addEventListener('click', function () {
        var idx = 0;
        SORTS.forEach(function (s, i) { if (s.key === sortKey) idx = i; });
        sortKey = SORTS[(idx + 1) % SORTS.length].key;
        draw();
      });

      renderList();
    }

    function openPlayer(id) {
      var p = RB.DATA.playersById[id];
      if (!p) return;
      var club = RB.DATA.clubsById[p.clubeId] || { nome: '—', abbr: '?' };
      var scouts = p.scouts && p.scouts.length
        ? p.scouts.map(function (sc) {
            return '<span class="scout' + (sc.p < 0 ? ' neg' : '') + '"><b>' + esc(sc.s) + '</b> ' + esc(sc.n) + ' · ' + sc.q + '×' + ui.fmtPts(sc.p) + '</span>';
          }).join('')
        : '<span class="scout">Sem scouts nesta rodada</span>';
      var statusText = p.status === 'em_campo' ? 'Em campo' : (p.status === 'saiu' ? 'Saiu de campo' : 'Não entrou');
      var varText = p.variacao > 0 ? ' · valorização +' + ui.fmtPts(p.variacao)
        : (p.variacao < 0 ? ' · desvalorização ' + ui.fmtPts(p.variacao) : '');

      var html =
        '<div class="pick-row current" style="pointer-events:none">' +
          ui.avatar(p.apelido) +
          '<span class="pick-main"><strong>' + esc(p.apelido) + '</strong><small>' + esc(club.nome) + ' · ' + ui.posName(p.posicao) + ' · Média ' + ui.fmtPts(p.media) + '</small></span>' +
          '<span class="pick-right"><strong class="num">' + ui.fmtPts(p.pontos) + '</strong><small>' + ui.fmtMoney(p.preco) + '</small></span>' +
        '</div>' +
        '<div class="scout-wrap">' + scouts + '</div>' +
        '<div class="note">' + ui.icon('info') + '<span>' + statusText + varText + (lineupIds[p.id] ? ' · <b>No seu time</b>' : '') + '</span></div>';

      ui.openSheet({
        title: p.apelido,
        sub: ui.posName(p.posicao) + ' · ' + ui.fmtPts(p.pontos) + ' pts na rodada',
        html: html
      });
    }

    draw();
  };
})();
