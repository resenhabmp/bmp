/* ============================================================
   RESENHA BMP — Escalação (layout do app real)
   Time: 11 titulares + técnico, 5 reservas (4 em 3-4-3/3-5-2),
   capitão, vice, reserva de ouro, limite por clube e mercado.
   ============================================================ */
(function () {
  'use strict';

  var PERSON_SVG = '<svg class="person" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="13.5" r="7.6" fill="#9AA1AC"/><path d="M4.5 41c1.4-8.8 7.4-13.2 15.5-13.2S34.1 32.2 35.5 41z" fill="#9AA1AC"/></svg>';
  var SHIELD_BIG = '<svg viewBox="0 0 44 48" aria-hidden="true"><path d="M22 2.5 40 9v13.5c0 10-6.4 17-18 21.5C10.4 39.5 4 32.5 4 22.5V9z" fill="#B4BAC3"/><path d="M22 2.5 40 9v4L22 6.7 4 13V9z" fill="#A6ADB7"/></svg>';

  function esc(s) { return RB.ui.esc(s); }

  function clubCrestHtml(club) {
    var c = club;
    if (!c) return SHIELD_BIG;
    var a = esc(c.primary || '#D71920'), b = esc(c.secondary || '#172B4D'), w = esc(c.detail || '#FFFFFF');
    var txt = esc((c.shortName || 'FC').slice(0,3).toUpperCase());
    var frame = c.crestStyle === 'round'
      ? '<circle cx="22" cy="22" r="19" fill="' + a + '" stroke="' + w + '" stroke-width="2"/>'
      : (c.crestStyle === 'diamond'
        ? '<path d="M22 2 41 22 22 42 3 22Z" fill="' + a + '" stroke="' + w + '" stroke-width="2"/>'
        : '<path d="M4 4h36v18c0 11-7 17-18 22C11 39 4 33 4 22Z" fill="' + a + '" stroke="' + w + '" stroke-width="2"/>');
    var symbol = c.crestSymbol === 'star' ? '<path d="m22 9 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z" fill="' + w + '"/>'
      : (c.crestSymbol === 'crown' ? '<path d="m9 15 8 5 5-11 5 11 8-5-3 15H12Z" fill="' + w + '"/>'
      : (c.crestSymbol === 'bolt' ? '<path d="M24 8 13 24h8l-2 12 12-18h-9Z" fill="' + w + '"/>'
      : (c.crestSymbol === 'lion' ? '<circle cx="22" cy="20" r="8" fill="' + w + '"/><path d="M17 19h2m6 0h2m-9 5q4 4 8 0" stroke="' + b + '" stroke-width="1.5" fill="none"/>'
      : '<circle cx="22" cy="20" r="8" fill="' + w + '"/><path d="M14 20h16m-8-8v16" stroke="' + b + '" stroke-width="1.3"/>')));
    return '<svg viewBox="0 0 44 48" aria-hidden="true">' + frame + symbol + '<path d="M7 30h30v7H7Z" fill="' + b + '"/><text x="22" y="35.5" text-anchor="middle" font-size="8" font-weight="900" fill="' + w + '">' + txt + '</text></svg>';
  }

  function miniShield(clubeId) {
    var c = RB.DATA.clubsById[clubeId] || { abbr: '?' };
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8 21 5v7.2c0 5.2-3.5 8.8-9 10.4-5.5-1.6-9-5.2-9-10.4V5z" fill="#AEB4BD"/><text x="12" y="14.2" text-anchor="middle" font-size="6.4" font-weight="800" fill="#fff" font-family="Arial, sans-serif">' + esc(c.abbr) + '</text></svg>';
  }

  function statusLabel(status) {
    if (status === 'em_campo') return 'Provável';
    if (status === 'saiu') return 'Saiu';
    return 'Não entrou';
  }

  function pitchSvg() {
    var s = 'rgba(255,255,255,.78)';
    return '<svg class="pitch-svg" viewBox="0 0 350 480" preserveAspectRatio="none" aria-hidden="true">' +
      '<rect x="12" y="12" width="326" height="456" rx="3" fill="none" stroke="' + s + '" stroke-width="2"/>' +
      '<line x1="12" y1="240" x2="338" y2="240" stroke="' + s + '" stroke-width="2"/>' +
      '<circle cx="175" cy="240" r="46" fill="none" stroke="' + s + '" stroke-width="2"/>' +
      '<circle cx="175" cy="240" r="3" fill="' + s + '"/>' +
      '<rect x="92" y="12" width="166" height="74" fill="none" stroke="' + s + '" stroke-width="2"/>' +
      '<rect x="130" y="12" width="90" height="30" fill="none" stroke="' + s + '" stroke-width="2"/>' +
      '<path d="M138 86a44 44 0 0 0 74 0" fill="none" stroke="' + s + '" stroke-width="2"/>' +
      '<circle cx="175" cy="64" r="2.5" fill="' + s + '"/>' +
      '<rect x="92" y="394" width="166" height="74" fill="none" stroke="' + s + '" stroke-width="2"/>' +
      '<rect x="130" y="438" width="90" height="30" fill="none" stroke="' + s + '" stroke-width="2"/>' +
      '<path d="M138 394a44 44 0 0 1 74 0" fill="none" stroke="' + s + '" stroke-width="2"/>' +
      '<circle cx="175" cy="416" r="2.5" fill="' + s + '"/>' +
    '</svg>';
  }

  RB.views.escalacao = function (viewEl) {
    var ui = RB.ui;
    var st = RB.store.state;
    var playersById = RB.DATA.playersById;
    var adTimer = null;

    function adCarouselHtml() {
      return '<div class="pitch-ad-carousel" aria-label="Carrossel de publicidade" aria-live="off"></div>';
    }

    function startAdCarousel() {
      if (adTimer) window.clearInterval(adTimer);
      adTimer = null;

      var container = viewEl.querySelector('.pitch-ad-carousel');
      if (!container) return;

      // Lista automaticamente os arquivos que estiverem diretamente em assets/publicidade.
      var cached = window.__RESENHA_PUBLICIDADE_FILES;
      var source = cached
        ? Promise.resolve(cached)
        : fetch('https://api.github.com/repos/resenhabmp/bmp/contents/assets/publicidade?ref=main', {
            headers: { 'Accept': 'application/vnd.github+json' }
          }).then(function (response) {
            if (!response.ok) throw new Error('Não foi possível consultar a pasta de publicidade.');
            return response.json();
          }).then(function (items) {
            var images = (Array.isArray(items) ? items : []).filter(function (item) {
              return item && item.type === 'file' &&
                /\.(webp|png|jpe?g)$/i.test(item.name || '') &&
                typeof item.download_url === 'string';
            }).sort(function (a, b) {
              return a.name.localeCompare(b.name, 'pt-BR', { numeric: true, sensitivity: 'base' });
            });
            window.__RESENHA_PUBLICIDADE_FILES = images;
            return images;
          });

      source.then(function (images) {
        if (!container.isConnected) return;
        if (!images.length) {
          container.style.display = 'none';
          return;
        }

        var track = document.createElement('div');
        track.className = 'pitch-ad-track';
        track.style.width = (images.length * 100) + '%';

        images.forEach(function (item) {
          var slide = document.createElement('div');
          slide.className = 'pitch-ad-slide';
          slide.style.flex = '0 0 ' + (100 / images.length) + '%';

          var img = document.createElement('img');
          img.src = item.download_url;
          img.alt = 'Publicidade: ' + item.name;
          img.loading = 'eager';
          img.decoding = 'async';

          slide.appendChild(img);
          track.appendChild(slide);
        });

        container.textContent = '';
        container.appendChild(track);

        if (images.length < 2) return;

        var active = 0;
        adTimer = window.setInterval(function () {
          active = (active + 1) % images.length;
          track.style.transform = 'translate3d(-' + (active * 100 / images.length) + '%,0,0)';
        }, 3000);
      }).catch(function () {
        if (container.isConnected) container.style.display = 'none';
      });
    }

    function L() { return st.lineup; }

    function countPlayers() {
      var Ln = L(), n = 0;
      Object.keys(Ln.slots).forEach(function (k) { if (Ln.slots[k]) n++; });
      Object.keys(Ln.bench).forEach(function (k) { if (Ln.bench[k]) n++; });
      return n;
    }

    function benchInfo() {
      var Ln = L();
      var f = RB.formacaoAtual(Ln);
      var posList = RB.benchPositions(f);
      var filled = 0;
      posList.forEach(function (pos) { if (playersById[Ln.bench[pos]]) filled++; });
      return { posList: posList, filled: filled, total: posList.length };
    }

    function reservasCaras() {
      var Ln = L(), list = [];
      var f = RB.formacaoAtual(Ln);
      RB.benchPositions(f).forEach(function (pos) {
        var p = playersById[Ln.bench[pos]];
        if (!p) return;
        var teto = RB.tetoReserva(Ln, pos, playersById);
        if (teto != null && p.preco > teto + 0.004) list.push({ p: p, pos: pos, teto: teto });
      });
      return list;
    }

    /* Jogadores já usados, ignorando a vaga que está sendo trocada */
    function usedMap(except) {
      var map = {}, Ln = L();
      Object.keys(Ln.slots).forEach(function (k) {
        if (Ln.slots[k] && !(except && except.kind === 'slot' && except.id === k)) map[Ln.slots[k]] = true;
      });
      Object.keys(Ln.bench).forEach(function (k) {
        if (Ln.bench[k] && !(except && except.kind === 'bench' && except.id === k)) map[Ln.bench[k]] = true;
      });
      return map;
    }

    /* Contagem por clube desconsiderando o jogador que será substituído */
    function countsExcept(except) {
      var counts = RB.clubeCounts(L(), playersById);
      if (except) {
        var curId = except.kind === 'slot' ? L().slots[except.id] : L().bench[except.id];
        var p = playersById[curId];
        if (p && p.posicao !== 'TEC') {
          counts[p.clubeId] = Math.max(0, (counts[p.clubeId] || 0) - 1);
          if (!counts[p.clubeId]) delete counts[p.clubeId];
        }
      }
      return counts;
    }

    function slotHtml(d) {
      var Ln = L();
      var p = playersById[Ln.slots[d.id]];
      var posLabel = (RB.POS[d.pos] && RB.POS[d.pos].abbr) || d.pos;
      var style = 'left:' + d.left + '%;top:' + d.top + '%';
      var edge = d.left <= 10 ? ' edge-l' : (d.left >= 90 ? ' edge-r' : '');
      var cls = 'slot ' + (p ? 'is-filled' : 'is-empty') + (d.pos === 'TEC' ? ' slot-tec' : '') + edge;
      if (!p) {
        return '<button class="' + cls + '" data-slot="' + d.id + '" style="' + style + '" aria-label="Escalar ' + ui.posName(d.pos) + '">' +
          '<span class="slot-name ghost">' + posLabel + '</span>' +
          '<span class="slot-circle"><span class="slot-plus">' + ui.icon('plus') + '</span></span>' +
          '<span class="slot-tagpos">' + posLabel + '</span>' +
        '</button>';
      }
      var tag = '';
      if (Ln.capitao === p.id) tag = '<span class="slot-faixa c">C</span>';
      else if (Ln.vice === p.id) tag = '<span class="slot-faixa v">V</span>';
      return '<button class="' + cls + '" data-slot="' + d.id + '" style="' + style + '" aria-label="' + esc(p.apelido) + '">' +
        '<span class="slot-name">' + esc(p.apelido) + '</span>' +
        '<span class="slot-circle">' +
          '<span class="slot-face">' + PERSON_SVG + '</span>' +
          '<span class="slot-club">' + miniShield(p.clubeId) + '</span>' +
          '<span class="slot-check">' + ui.icon('check') + '</span>' +
          tag +
        '</span>' +
        '<span class="slot-tagpos price">' + ui.fmtMoney(p.preco) + '</span>' +
      '</button>';
    }

    function benchHtml() {
      var Ln = L();
      var f = RB.formacaoAtual(Ln);
      return RB.benchPositions(f).map(function (pos) {
        var p = playersById[Ln.bench[pos]];
        var teto = RB.tetoReserva(Ln, pos, playersById);
        if (!p) {
          return '<button class="bslot is-empty" data-bench="' + pos + '" aria-label="Escolher reserva ' + ui.posName(pos) + '">' +
            '<span class="bslot-name ghost">' + pos + '</span>' +
            '<span class="bslot-circle"><span class="slot-plus">' + ui.icon('plus') + '</span></span>' +
            '<span class="bslot-pos">' + pos + '</span>' +
          '</button>';
        }
        var over = teto != null && p.preco > teto + 0.004;
        var ouro = Ln.reservaOuro === p.id;
        return '<button class="bslot is-filled' + (over ? ' over' : '') + '" data-bench="' + pos + '" aria-label="' + esc(p.apelido) + '">' +
          '<span class="bslot-name">' + esc(ui.playerShort(p)) + '</span>' +
          '<span class="bslot-circle">' +
            '<span class="slot-face">' + PERSON_SVG + '</span>' +
            '<span class="slot-club">' + miniShield(p.clubeId) + '</span>' +
            '<span class="slot-check">' + ui.icon('check') + '</span>' +
            (ouro ? '<span class="slot-faixa ouro">' + ui.icon('star') + '</span>' : '') +
          '</span>' +
          '<span class="bslot-pos">' + pos + '</span>' +
        '</button>';
      }).join('');
    }

    function clubStripHtml() {
      var counts = RB.clubeCounts(L(), playersById);
      var used = RB.CLUBS.filter(function (c) { return counts[c.id]; });
      if (!used.length) return '';
      var limit = RB.RULES.limitePorClube;
      return '<div class="club-strip">' +
        '<div class="club-strip-label"><strong>Por clube</strong><small>máx. ' + limit + '</small></div>' +
        '<div class="club-chips">' + used.map(function (c) {
          var n = counts[c.id];
          var cls = 'club-chip' + (n > limit ? ' over' : (n === limit ? ' full' : ''));
          return '<span class="' + cls + '"><span class="cc-shield">' + esc(c.abbr.charAt(0)) + '</span>' + esc(c.abbr) + ' <b>' + n + '/' + limit + '</b></span>';
        }).join('') + '</div>' +
      '</div>';
    }

    function draw() {
      var Ln = L();
      var f = RB.formacaoAtual(Ln);
      var defs = RB.slotDefs(f);
      var bench = benchInfo();
      var team = RB.computeTeam(Ln, playersById);
      var orc = RB.RULES.orcamento;
      var valido = RB.validateLineup(Ln, playersById).length === 0;
      var caras = reservasCaras();
      var warnHtml = caras.length
        ? '<p class="bench-warn">Acima do teto: ' + caras.map(function (c) { return esc(c.p.apelido) + ' (' + esc(c.pos) + ')'; }).join(', ') + '</p>'
        : '';

      viewEl.innerHTML =
        '<section class="team-card">' +
          '<div class="team-card-top">' +
            '<span class="team-shield">' + clubCrestHtml(st.club) + '</span>' +
            '<span class="team-id"><strong>' + esc(st.session.timeNome) + '</strong><small>' + esc(st.session.nome) + '</small></span>' +
            '<button class="team-edit" aria-label="Editar perfil">' + ui.icon('chevD') + '</button>' +
          '</div>' +
          '<div class="team-card-stats">' +
            '<div><small>Patrimônio</small><strong class="num">' + ui.fmtMoney(orc) + '</strong></div>' +
            '<div><small>Saldo</small><strong class="num' + (team.saldo < -0.004 ? ' neg' : '') + '">' + ui.fmtMoney(team.saldo) + '</strong></div>' +
          '</div>' +
        '</section>' +

        '<div class="lineup-bar">' +
          '<button class="lb-btn lb-icon" id="lb-tools" aria-label="Ferramentas">' + ui.icon('dotsV') + '</button>' +
          '<button class="lb-btn lb-scheme" id="lb-scheme" aria-label="Esquema ' + esc(f.label) + '. Trocar esquema">' + esc(f.label) + ui.icon('chevD') + '</button>' +
          '<button class="lb-btn lb-icon lb-bench" id="lb-bench" aria-label="Ir para os reservas">' + ui.icon('bench') + '</button>' +
          '<button class="lb-btn lb-res" id="lb-res"><small>reservas</small><strong class="' + (bench.filled === bench.total ? 'ready' : '') + '">' + bench.filled + '/' + bench.total + '</strong></button>' +
          '<button class="lb-save' + (valido ? ' on' : '') + '" id="lb-save">Salvar</button>' +
        '</div>' +

        clubStripHtml() +

        adCarouselHtml() +

        '<div class="pitch">' +
          defs.map(slotHtml).join('') +
        '</div>' +

        '<section class="bench-section" id="bench-section">' +
          '<div class="bench-head"><h3>Reservas</h3><small>' + bench.filled + '/' + bench.total + '</small></div>' +
          '<div class="bench-row' + (bench.posList.length === 4 ? ' four' : '') + '">' + benchHtml() + '</div>' +
          warnHtml +
        '</section>' +

        '<div class="lineup-hint">' + ui.icon('info') + '<span>Toque em um jogador para definir <b>capitão</b>, <b>vice</b> ou <b>reserva de ouro</b>. O reserva não pode custar mais que o titular mais barato da posição.</span></div>';

      bind();
      startAdCarousel();
    }

    function bind() {
      viewEl.querySelector('.team-edit').addEventListener('click', function () { RB.go('config'); });

      viewEl.querySelectorAll('[data-slot]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-slot');
          var p = playersById[L().slots[id]];
          if (p) {
            openPlayerSheet(p.id, { kind: 'slot', id: id });
          } else {
            var def = RB.slotDefById(L().esquema, id);
            if (def) openPicker({ kind: 'slot', id: id, pos: def.pos });
          }
        });
      });

      viewEl.querySelectorAll('[data-bench]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var pos = btn.getAttribute('data-bench');
          var p = playersById[L().bench[pos]];
          if (p) openPlayerSheet(p.id, { kind: 'bench', id: pos });
          else openPicker({ kind: 'bench', id: pos, pos: pos });
        });
      });

      viewEl.querySelector('#lb-tools').addEventListener('click', openTools);
      viewEl.querySelector('#lb-scheme').addEventListener('click', openSchemePicker);
      viewEl.querySelector('#lb-bench').addEventListener('click', focusBench);
      viewEl.querySelector('#lb-res').addEventListener('click', focusBench);
      viewEl.querySelector('#lb-save').addEventListener('click', saveLineup);
    }

    function focusBench() {
      var el = viewEl.querySelector('#bench-section');
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.add('pulse');
      setTimeout(function () { el.classList.remove('pulse'); }, 900);
    }

    /* ---------------- Esquema ---------------- */
    function openSchemePicker() {
      var cur = RB.formacaoAtual(L());
      var html = '<div class="scheme-list">' + RB.RULES.formacoes.map(function (f) {
        var res = f.lat ? 5 : 4;
        return '<button class="scheme-row' + (f.id === cur.id ? ' current' : '') + '" data-esquema="' + f.id + '">' +
          '<strong>' + f.label + '</strong>' +
          '<small>' + f.zag + ' ZAG' + (f.lat ? ' · ' + f.lat + ' LAT' : '') + ' · ' + f.mei + ' MEI · ' + f.ata + ' ATA · ' + res + ' reservas</small>' +
          (f.id === cur.id ? '<span class="scheme-check">' + ui.icon('check') + '</span>' : '') +
        '</button>';
      }).join('') + '</div>';

      ui.openSheet({
        title: 'Esquema',
        sub: 'Escolha a formação do time',
        html: html,
        onMount: function (root) {
          root.querySelectorAll('[data-esquema]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              var id = btn.getAttribute('data-esquema');
              var before = countPlayers();
              RB.store.setEsquema(id);
              ui.closeSheet();
              draw();
              var after = countPlayers();
              ui.toast('Esquema ' + id + ' aplicado' + (after < before ? ' · ' + (before - after) + ' saíram' : ''), 'ok');
            });
          });
        }
      });
    }

    /* ---------------- Ficha do jogador ---------------- */
    function openPlayerSheet(playerId, ctx) {
      var Ln = L();
      var p = playersById[playerId];
      if (!p) return;
      var club = RB.DATA.clubsById[p.clubeId] || { nome: '—', abbr: '?' };
      var isSlot = ctx.kind === 'slot';
      var isCap = Ln.capitao === p.id;
      var isVice = Ln.vice === p.id;
      var isOuro = Ln.reservaOuro === p.id;
      var posLabel = (RB.POS[p.posicao] && RB.POS[p.posicao].abbr) || p.posicao;

      var varTxt = p.variacao > 0 ? '↑ ' + ui.fmtPts(p.variacao)
        : (p.variacao < 0 ? '↓ ' + ui.fmtPts(Math.abs(p.variacao)) : '—');
      var varCls = p.variacao > 0 ? 'up' : (p.variacao < 0 ? 'down' : '');

      var scouts = p.scouts && p.scouts.length
        ? p.scouts.map(function (sc) {
            return '<span class="scout' + (sc.p < 0 ? ' neg' : '') + '"><b>' + esc(sc.s) + '</b> ' + esc(sc.n) + ' · ' + sc.q + '×' + ui.fmtPts(sc.p) + '</span>';
          }).join('')
        : '<span class="scout">Sem scouts nesta rodada</span>';

      var html =
        '<div class="ps-player">' +
          '<span class="ps-avatar">' + PERSON_SVG + '<span class="slot-club">' + miniShield(p.clubeId) + '</span></span>' +
          '<span class="ps-main">' +
            '<strong>' + esc(p.apelido) + '</strong>' +
            '<small>' + esc(ui.posName(p.posicao)) + ' · ' + esc(club.nome) + '</small>' +
            '<span class="ps-tags"><span class="badge pos">' + esc(posLabel) + '</span><span class="badge ' + (p.status === 'em_campo' ? 'done' : 'sched') + '">' + statusLabel(p.status) + '</span></span>' +
          '</span>' +
        '</div>' +

        '<div class="ps-stats">' +
          '<div><small>Preço</small><strong>' + ui.fmtMoney(p.preco) + '</strong></div>' +
          '<div><small>Pontos</small><strong class="num' + (p.pontos < 0 ? ' neg' : '') + '">' + ui.fmtPts(p.pontos) + '</strong></div>' +
          '<div><small>Média</small><strong>' + ui.fmtPts(p.media) + '</strong></div>' +
          '<div><small>Variação</small><strong class="' + varCls + '">' + varTxt + '</strong></div>' +
        '</div>' +

        '<div class="scout-wrap">' + scouts + '</div>';

      if (isSlot && p.posicao !== 'TEC') {
        html += '<div class="btn-row">' +
          '<button class="btn ' + (isCap ? 'secondary' : 'primary') + ' sm" data-ps="cap"' + (isCap ? ' disabled' : '') + '>' + (isCap ? 'Capitão atual' : 'Escolher como capitão') + '</button>' +
          '<button class="btn ' + (isVice ? 'secondary' : 'primary') + ' sm" data-ps="vice"' + (isVice ? ' disabled' : '') + '>' + (isVice ? 'Vice atual' : 'Escolher como vice') + '</button>' +
        '</div>';
      }
      if (isSlot && p.posicao === 'TEC') {
        html += '<div class="note">' + ui.icon('info') + '<span>Técnico não entra no limite por clube e não pode ser capitão ou vice.</span></div>';
      }
      if (!isSlot) {
        var teto = RB.tetoReserva(Ln, p.posicao, playersById);
        var over = teto != null && p.preco > teto + 0.004;
        html += '<div class="btn-row">' +
          '<button class="btn ' + (isOuro ? 'secondary' : 'primary') + ' sm" data-ps="ouro"' + (isOuro ? ' disabled' : '') + '>' + ui.icon('star') + (isOuro ? 'Reserva de ouro atual' : 'Definir reserva de ouro') + '</button>' +
        '</div>';
        html += '<div class="note' + (over ? ' note-bad' : '') + '">' + ui.icon('info') + '<span>' +
          (teto != null
            ? 'Teto da posição: <b>' + ui.fmtMoney(teto) + '</b> (titular mais barato de ' + esc(posLabel) + ').' + (over ? ' Este reserva está acima do teto.' : '')
            : 'Escale um titular de ' + esc(posLabel) + ' para liberar o teto do reserva.') +
        '</span></div>';
      }

      html += '<div class="btn-row">' +
        '<button class="btn secondary sm" data-ps="swap">' + ui.icon('refresh') + 'Trocar jogador</button>' +
        '<button class="btn danger sm" data-ps="remove">' + ui.icon('trash') + 'Remover</button>' +
      '</div>';

      ui.openSheet({
        title: p.apelido,
        sub: ui.posName(p.posicao) + ' · ' + club.nome + ' · ' + ui.fmtMoney(p.preco),
        html: html,
        onMount: function (root) {
          root.querySelectorAll('[data-ps]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              var act = btn.getAttribute('data-ps');
              if (act === 'cap') {
                RB.store.setCapitao(p.id);
                ui.closeSheet(); draw();
                ui.toast(p.apelido + ' é o capitão!', 'ok');
              } else if (act === 'vice') {
                RB.store.setVice(p.id);
                ui.closeSheet(); draw();
                ui.toast(p.apelido + ' é o vice-capitão!', 'ok');
              } else if (act === 'ouro') {
                RB.store.setReservaOuro(p.id);
                ui.closeSheet(); draw();
                ui.toast(p.apelido + ' é o reserva de ouro!', 'ok');
              } else if (act === 'swap') {
                if (ctx.kind === 'slot') {
                  var def = RB.slotDefById(L().esquema, ctx.id);
                  if (def) openPicker({ kind: 'slot', id: ctx.id, pos: def.pos });
                } else {
                  openPicker({ kind: 'bench', id: ctx.id, pos: ctx.id });
                }
              } else if (act === 'remove') {
                if (ctx.kind === 'slot') RB.store.setSlot(ctx.id, null);
                else RB.store.setBench(ctx.id, null);
                ui.closeSheet(); draw();
                ui.toast(p.apelido + ' saiu do time');
              }
            });
          });
        }
      });
    }

    /* ---------------- Mercado (escolher jogador) ---------------- */
    function openPicker(target) {
      var R = RB.RULES;
      var SORTS = [
        { key: 'media', label: 'Média' },
        { key: 'pontos', label: 'Pontos' },
        { key: 'preco', label: 'Preço' },
        { key: 'nome', label: 'Nome' }
      ];
      var STATUS_OPTS = [
        { v: 'todos', l: 'Todos' },
        { v: 'em_campo', l: 'Provável' },
        { v: 'saiu', l: 'Saiu' },
        { v: 'nao_entrou', l: 'Não entrou' }
      ];
      var PRECO_OPTS = [
        { v: 'todos', l: 'Todos' },
        { v: '0-5', l: 'Até C$ 5' },
        { v: '5-10', l: 'C$ 5 a 10' },
        { v: '10+', l: 'C$ 10+' }
      ];
      var sortIdx = 0;
      var filters = { status: 'todos', clube: 'todos', preco: 'todos' };
      var openFilter = null;

      var used = usedMap(target);
      var counts = countsExcept(target);
      var curId = target.kind === 'slot' ? (L().slots[target.id] || null) : (L().bench[target.id] || null);
      var curP = playersById[curId] || null;
      var basePrice = RB.startersPrice(L(), playersById);
      var saldoTitular = R.orcamento - (basePrice - (target.kind === 'slot' && curP ? curP.preco : 0));
      var teto = target.kind === 'bench' ? RB.tetoReserva(L(), target.pos, playersById) : null;

      var clubOpts = [{ v: 'todos', l: 'Todos' }].concat(RB.CLUBS.filter(function (c) {
        return RB.DATA.players.some(function (p) { return p.posicao === target.pos && p.clubeId === c.id; });
      }).map(function (c) { return { v: c.id, l: c.abbr + ' · ' + c.nome }; }));

      function optLabel(opts, val) {
        for (var i = 0; i < opts.length; i++) if (opts[i].v === val) return opts[i].l;
        return 'Todos';
      }

      function popularidade(id) {
        var n = 0;
        for (var i = 0; i < id.length; i++) n = (n * 31 + id.charCodeAt(i) * 97 + 13) % 90000;
        n += 4200 + (id.charCodeAt(id.length - 1) * 137) % 7000;
        return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      }

      function evaluate(p) {
        if (p.id === curId) return { ok: true, same: true };
        if (used[p.id]) return { ok: false, reason: 'Já escalado' };
        if (p.posicao !== target.pos) return { ok: false, reason: 'Posição' };
        if (target.kind === 'slot') {
          if (p.preco > saldoTitular + 0.004) return { ok: false, reason: 'Sem saldo' };
        } else if (teto != null && p.preco > teto + 0.004) {
          return { ok: false, reason: 'Acima do teto' };
        }
        if (p.posicao !== 'TEC' && (counts[p.clubeId] || 0) >= R.limitePorClube) return { ok: false, reason: 'Limite do clube' };
        return { ok: true };
      }

      function filteredList() {
        var list = RB.DATA.players.filter(function (p) {
          if (p.posicao !== target.pos) return false;
          if (filters.status !== 'todos' && p.status !== filters.status) return false;
          if (filters.clube !== 'todos' && p.clubeId !== filters.clube) return false;
          if (filters.preco === '0-5' && !(p.preco <= 5.004)) return false;
          if (filters.preco === '5-10' && !(p.preco > 5.004 && p.preco <= 10.004)) return false;
          if (filters.preco === '10+' && !(p.preco > 10.004)) return false;
          return true;
        });
        var sort = SORTS[sortIdx];
        list.sort(function (a, b) {
          if (sort.key === 'nome') return a.apelido < b.apelido ? -1 : (a.apelido > b.apelido ? 1 : 0);
          if (sort.key === 'preco') return a.preco - b.preco || b.pontos - a.pontos;
          return (b[sort.key] - a[sort.key]) || (a.preco - b.preco) || (a.apelido < b.apelido ? -1 : 1);
        });
        return list;
      }

      var html =
        '<div class="market" id="market">' +
          '<div class="market-top">' +
            '<span>Saldo: <b>' + ui.fmtMoney(Math.max(0, saldoTitular)) + '</b>' +
              (target.kind === 'bench' ? (teto != null ? ' · Teto: <b>' + ui.fmtMoney(teto) + '</b>' : ' · Sem teto') : '') +
            '</span>' +
            '<button class="chip" id="mk-sort">Ordem: ' + SORTS[sortIdx].label + ' ' + ui.icon('chevD') + '</button>' +
          '</div>' +
          '<div class="market-filters" id="mk-filters"></div>' +
          '<div id="mk-panel"></div>' +
          '<div class="market-list" id="mk-list"></div>' +
        '</div>';

      ui.openSheet({
        title: (target.kind === 'slot' ? 'Escolher ' : 'Escolher reserva ') + ui.posName(target.pos).toLowerCase().replace(/^./, function (c) { return c.toUpperCase(); }),
        sub: 'Mercado · ' + RB.DATA.COMPETITION.nome + ' · Rodada ' + RB.DATA.COMPETITION.rodada,
        tall: true,
        windowClass: 'market-window',
        html: html,
        onMount: function (root) {
          var wrap = root.querySelector('#market');
          var filtersEl = root.querySelector('#mk-filters');
          var panelEl = root.querySelector('#mk-panel');
          var listEl = root.querySelector('#mk-list');
          var sortEl = root.querySelector('#mk-sort');

          function renderFilters() {
            function btn(id, label, val) {
              return '<button class="mf-btn' + (openFilter === id ? ' open' : '') + '" data-mf="' + id + '">' +
                '<small>' + label + '</small>' +
                '<strong><span>' + esc(val) + '</span>' + ui.icon('chevD') + '</strong>' +
              '</button>';
            }
            var clubeLabel = filters.clube === 'todos' ? 'Todos' : ((RB.DATA.clubsById[filters.clube] || {}).abbr || 'Todos');
            filtersEl.innerHTML =
              btn('status', 'Status', optLabel(STATUS_OPTS, filters.status)) +
              btn('pos', 'Posição', target.pos) +
              btn('clube', 'Clube', clubeLabel) +
              btn('preco', 'Preço', optLabel(PRECO_OPTS, filters.preco));

            var opts = null;
            if (openFilter === 'status') opts = STATUS_OPTS;
            else if (openFilter === 'clube') opts = clubOpts;
            else if (openFilter === 'preco') opts = PRECO_OPTS;
            else if (openFilter === 'pos') opts = [{ v: target.pos, l: target.pos + ' · ' + ui.posName(target.pos) }];

            if (opts) {
              var curVal = openFilter === 'pos' ? target.pos : filters[openFilter];
              panelEl.innerHTML = '<div class="mf-panel">' + opts.map(function (o) {
                return '<button class="chip' + (o.v === curVal ? ' active' : '') + '" data-mf-opt="' + esc(o.v) + '">' + esc(o.l) + '</button>';
              }).join('') + '</div>';
            } else {
              panelEl.innerHTML = '';
            }
          }

          function renderList() {
            var rows = filteredList();
            if (!rows.length) {
              listEl.innerHTML = '<div class="empty">' + ui.icon('search') + '<strong>Nenhum jogador encontrado</strong><small>Tente limpar os filtros.</small></div>';
              return;
            }
            listEl.innerHTML = rows.map(function (p) {
              var club = RB.DATA.clubsById[p.clubeId] || { abbr: '?', nome: '?' };
              var ev = evaluate(p);
              var same = !!ev.same;
              var ok = ev.ok;
              var varCls = p.variacao > 0 ? 'up' : (p.variacao < 0 ? 'down' : '');
              var varTxt = p.variacao > 0 ? '↑ ' + ui.fmtPts(p.variacao) : (p.variacao < 0 ? '↓ ' + ui.fmtPts(Math.abs(p.variacao)) : '—');
              var buyLabel = same ? 'ATUAL' : (ok ? 'ESCALAR' : ev.reason);
              return '<button class="mk-card' + (ok ? '' : ' off') + (same ? ' current' : '') + '" data-mk-pick="' + p.id + '">' +
                '<span class="mk-avatar">' +
                  '<span class="mk-face">' + PERSON_SVG + '</span>' +
                  '<span class="slot-club">' + miniShield(p.clubeId) + '</span>' +
                  '<span class="mk-check">' + ui.icon('check') + '</span>' +
                '</span>' +
                '<span class="mk-main">' +
                  '<small class="mk-pop">' + popularidade(p.id) + ' escalações</small>' +
                  '<strong>' + esc(p.apelido) + '</strong>' +
                  '<small class="mk-pos">' + esc(p.posicao) + ' | ' + esc(club.nome) + '</small>' +
                '</span>' +
                '<span class="mk-price"><strong class="num">' + ui.fmtMoney(p.preco) + '</strong><small>' + ui.fmtPts(p.pontos) + ' pts</small></span>' +
                '<span class="mk-buy">' + ui.icon('dollar') + '<small>' + esc(buyLabel) + '</small></span>' +
                '<span class="mk-stats">' +
                  '<span><small>Média</small><b>' + ui.fmtPts(p.media) + '</b></span>' +
                  '<span><small>Última</small><b class="' + (p.pontos < 0 ? 'down' : '') + '">' + ui.fmtPts(p.pontos) + '</b></span>' +
                  '<span><small>Status</small><b>' + statusLabel(p.status) + '</b></span>' +
                  '<span><small>Variação</small><b class="' + varCls + '">' + varTxt + '</b></span>' +
                '</span>' +
              '</button>';
            }).join('');
          }

          wrap.addEventListener('click', function (e) {
            var t = e.target.closest ? e.target.closest('[data-mf],[data-mf-opt],[data-mk-pick],#mk-sort') : null;
            if (!t) return;
            if (t.id === 'mk-sort') {
              sortIdx = (sortIdx + 1) % SORTS.length;
              sortEl.innerHTML = 'Ordem: ' + SORTS[sortIdx].label + ' ' + ui.icon('chevD');
              renderList();
              return;
            }
            if (t.hasAttribute('data-mf')) {
              var id = t.getAttribute('data-mf');
              openFilter = (openFilter === id) ? null : id;
              renderFilters();
              return;
            }
            if (t.hasAttribute('data-mf-opt')) {
              if (openFilter && openFilter !== 'pos') filters[openFilter] = t.getAttribute('data-mf-opt');
              openFilter = null;
              renderFilters();
              renderList();
              return;
            }
            if (t.hasAttribute('data-mk-pick')) {
              var p = playersById[t.getAttribute('data-mk-pick')];
              if (!p) return;
              var ev = evaluate(p);
              if (!ev.ok) { ui.toast(ev.reason + ': ' + p.apelido, 'err'); return; }
              if (ev.same) { ui.closeSheet(); return; }
              if (target.kind === 'slot') RB.store.setSlot(target.id, p.id);
              else RB.store.setBench(target.id, p.id);
              ui.closeSheet();
              draw();
              ui.toast(p.apelido + (target.kind === 'slot' ? ' escalado!' : ' no banco!'), 'ok');
            }
          });

          renderFilters();
          renderList();
        }
      });
    }

    /* ---------------- Ferramentas ---------------- */
    function openTools() {
      var items = [
        { id: 'auto', icon: 'bolt', title: 'Escalação automática', sub: 'Melhor time dentro do orçamento e do limite por clube' },
        { id: 'reservas', icon: 'bench', title: 'Preencher reservas', sub: 'Completa os reservas respeitando o teto de preço' },
        { id: 'limpar', icon: 'trash', title: 'Limpar escalação', sub: 'Remove titulares, reservas e capitães', red: true }
      ];
      var html = '<div class="menu">' + items.map(function (it) {
        return '<button class="menu-item" data-tool="' + it.id + '">' +
          '<span class="menu-ico' + (it.red ? ' red' : '') + '">' + ui.icon(it.icon) + '</span>' +
          '<span class="menu-main"><strong>' + it.title + '</strong><small>' + it.sub + '</small></span>' +
          ui.icon('chevR', 'chev') +
        '</button>';
      }).join('') + '</div>';

      ui.openSheet({
        title: 'Ferramentas',
        sub: 'Esquema ' + RB.formacaoAtual(L()).label,
        html: html,
        onMount: function (root) {
          root.querySelectorAll('[data-tool]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              var id = btn.getAttribute('data-tool');
              if (id === 'auto') { ui.closeSheet(); autoLineup(); }
              else if (id === 'reservas') { ui.closeSheet(); fillReserves(); }
              else if (id === 'limpar') { confirmClear(); }
            });
          });
        }
      });
    }

    function autoLineup() {
      var res = RB.autoLineup(L(), playersById);
      if (!res) { ui.toast('Não deu para montar o time dentro das regras', 'err'); return; }
      RB.store.applyLineup(res);
      draw();
      ui.toast('Escalação automática montada', 'ok');
    }

    function fillReserves() {
      var f = RB.formacaoAtual(L());
      var posList = RB.benchPositions(f);
      var used = usedMap(null);
      var counts = RB.clubeCounts(L(), playersById);
      var filled = 0, missing = [];

      posList.forEach(function (pos) {
        if (playersById[L().bench[pos]]) return;
        var teto = RB.tetoReserva(L(), pos, playersById);
        var cands = RB.DATA.players.filter(function (p) { return p.posicao === pos && !used[p.id]; })
          .sort(function (a, b) { return a.preco - b.preco || b.pontos - a.pontos; });
        var pick = null;
        for (var i = 0; i < cands.length; i++) {
          var p = cands[i];
          if (teto != null && p.preco > teto + 0.004) continue;
          if (p.posicao !== 'TEC' && (counts[p.clubeId] || 0) >= RB.RULES.limitePorClube) continue;
          pick = p; break;
        }
        if (pick) {
          RB.store.setBench(pos, pick.id);
          used[pick.id] = true;
          counts[pick.clubeId] = (counts[pick.clubeId] || 0) + 1;
          filled++;
        } else {
          missing.push(pos);
        }
      });

      if (!L().reservaOuro) {
        var first = posList.map(function (pos) { return L().bench[pos]; }).filter(Boolean)[0];
        if (first) RB.store.setReservaOuro(first);
      }

      draw();
      if (filled) {
        ui.toast(filled + (filled === 1 ? ' reserva preenchido' : ' reservas preenchidas') + (missing.length ? ' · sem opção para ' + missing.join(', ') : ''), 'ok');
      } else {
        ui.toast(missing.length ? 'Sem opções dentro do teto para ' + missing.join(', ') : 'Os reservas já estão completos', 'err');
      }
    }

    function confirmClear() {
      ui.openSheet({
        title: 'Limpar escalação?',
        sub: 'Todos os titulares e reservas serão removidos.',
        html: '<div class="btn-row">' +
          '<button class="btn secondary" id="cl-no">Cancelar</button>' +
          '<button class="btn danger" id="cl-yes">' + ui.icon('trash') + 'Limpar</button>' +
        '</div>',
        onMount: function (root) {
          root.querySelector('#cl-no').addEventListener('click', ui.closeSheet);
          root.querySelector('#cl-yes').addEventListener('click', function () {
            RB.store.clearLineup();
            ui.closeSheet();
            draw();
            ui.toast('Escalação limpa');
          });
        }
      });
    }

    /* ---------------- Salvar ---------------- */
    function saveLineup() {
      var issues = RB.validateLineup(L(), playersById);
      if (issues.length) {
        var html = '<div class="issue-list">' + issues.map(function (i) {
          return '<div class="issue-row">' + ui.icon('info') + '<span>' + esc(i) + '</span></div>';
        }).join('') + '</div>' +
          '<button class="btn primary block" id="sv-back">Voltar e ajustar</button>';
        ui.openSheet({
          title: 'Confira sua escalação',
          sub: 'Ajuste os pontos abaixo para salvar',
          html: html,
          onMount: function (root) {
            root.querySelector('#sv-back').addEventListener('click', ui.closeSheet);
          }
        });
        return;
      }

      RB.store.markSaved();
      var C = RB.DATA.COMPETITION;
      var okHtml = '<div class="save-ok">' +
        '<span class="save-ok-ico">' + ui.icon('check') + '</span>' +
        '<strong>Escalação salva!</strong>' +
        '<p>Seu time está escalado para a rodada ' + C.rodada + '.</p>' +
        '<button class="btn primary block" id="sv-ok">OK</button>' +
      '</div>';
      ui.openSheet({
        html: okHtml,
        onMount: function (root) {
          root.querySelector('#sv-ok').addEventListener('click', ui.closeSheet);
        }
      });
    }

    draw();
  };
})();
