/* RESENHA BMP — Ligas (rankings ao vivo com top 3, criar liga, entrar com código) */
(function () {
  'use strict';

  function genCode() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var out = '';
    for (var i = 0; i < 6; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
    return out;
  }

  RB.views.ligas = function (viewEl) {
    var ui = RB.ui, esc = ui.esc;
    var expanded = {};

    function copyText(text) {
      function done() { ui.toast('Código ' + text + ' copiado!', 'ok'); }
      function fallback() {
        try {
          var ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
          done();
        } catch (e) {
          ui.toast('Não deu para copiar. Código: ' + text, 'err');
        }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(fallback);
      } else {
        fallback();
      }
    }

    function rankRow(r) {
      return '<div class="rank-row' + (r.me ? ' me' : '') + '">' +
        '<span class="rank-pos' + (r.pos <= 3 ? ' top' : '') + '">' + r.pos + 'º</span>' +
        ui.avatar(r.time || r.nome, 'sm' + (r.me ? '' : ' ghost')) +
        '<span class="rank-who"><strong>' + esc(r.time) + '</strong><small>' + esc(r.me ? 'Você · ' + r.nome : r.nome) + '</small></span>' +
        '<span class="rank-pts num">' + ui.fmtPts(r.pts) + '</span>' +
      '</div>';
    }

    function leagueCard(l) {
      var rows = RB.buildRanking(l);
      var mine = null;
      rows.forEach(function (r) { if (r.me) mine = r; });
      var isOpen = !!expanded[l.id];
      var collapsible = rows.length > 5;
      var body;

      if (!collapsible || isOpen) {
        body = rows.map(rankRow).join('');
      } else {
        body = rows.slice(0, 3).map(rankRow).join('');
        if (mine && mine.pos > 3) body += '<div class="rank-sep">···</div>' + rankRow(mine);
      }

      return '<section class="card league-card">' +
        '<div class="league-head">' +
          '<div><h3>' + esc(l.nome) + '</h3>' +
            '<div class="league-meta">' +
              '<span class="badge done">' + esc(l.formato) + '</span>' +
              '<button class="code-chip" data-copy="' + esc(l.codigo) + '" title="Copiar código">CÓD · ' + esc(l.codigo) + '</button>' +
            '</div>' +
          '</div>' +
          (mine ? '<span class="badge pos">#' + mine.pos + ' de ' + rows.length + '</span>' : '') +
        '</div>' +
        '<div class="rank-list">' + body + '</div>' +
        (collapsible ? '<button class="rank-more" data-toggle-league="' + esc(l.id) + '">' + (isOpen ? 'Recolher' : 'Ver todos (' + rows.length + ')') + '</button>' : '') +
      '</section>';
    }

    function openCreateLeague() {
      var format = 'Pontos corridos';
      var html =
        '<div class="field"><label>Nome da liga</label><input class="input" id="league-name" placeholder="Ex.: Liga dos Cria" maxlength="40" autocomplete="off"></div>' +
        '<div class="field"><label>Formato</label><div class="chip-row" id="league-format">' +
          ['Pontos corridos', 'Mensal', 'Mata-mata'].map(function (f) {
            return '<button type="button" class="chip' + (f === format ? ' active' : '') + '" data-format="' + f + '">' + f + '</button>';
          }).join('') +
        '</div></div>' +
        '<div class="field"><label>Código do convite</label><input class="input" id="league-code" value="' + genCode() + '" maxlength="10" autocomplete="off" style="font-family:var(--mono);letter-spacing:.1em;text-transform:uppercase"></div>' +
        '<button class="btn primary block" id="league-create">' + ui.icon('trophy') + 'Criar liga</button>' +
        '<div class="note">' + ui.icon('info') + '<span>Quem tiver o código entra na liga.</span></div>';

      ui.openSheet({
        title: 'Nova liga',
        html: html,
        onMount: function (root) {
          var fmtEl = root.querySelector('#league-format');
          fmtEl.querySelectorAll('[data-format]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              format = btn.getAttribute('data-format');
              fmtEl.querySelectorAll('[data-format]').forEach(function (b) { b.classList.toggle('active', b === btn); });
            });
          });

          root.querySelector('#league-create').addEventListener('click', function () {
            var nome = (root.querySelector('#league-name').value || '').trim();
            var codigo = (root.querySelector('#league-code').value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
            if (nome.length < 3) { ui.toast('Dê um nome com pelo menos 3 letras', 'err'); return; }
            if (codigo.length < 4) { ui.toast('O código precisa ter pelo menos 4 caracteres', 'err'); return; }
            var exists = RB.store.allLeagues().some(function (l) { return l.codigo === codigo; });
            if (exists) { ui.toast('Já existe uma liga com esse código', 'err'); return; }

            var membros = [{ me: true }];
            RB.DATA.BOT_POOL.slice(0, 5).forEach(function (b, i) {
              var pts = Math.round((88 + i * 6 + Math.random() * 30) * 10) / 10;
              membros.push({ nome: b[0], time: b[1], pts: pts });
            });

            RB.store.addLeague({ id: 'custom-' + Date.now(), nome: nome, formato: format, codigo: codigo, membros: membros });
            ui.closeSheet();
            draw();
            ui.toast('Liga criada! Código ' + codigo, 'ok');
          });
        }
      });
    }

    function draw() {
      var leagues = RB.store.allLeagues();

      viewEl.innerHTML =
        '<div class="page-actions">' +
          '<span class="result-count">' + leagues.length + (leagues.length === 1 ? ' liga' : ' ligas') + '</span>' +
          '<button class="btn primary sm" id="btn-new-league">' + ui.icon('plus') + 'Nova liga</button>' +
        '</div>' +

        leagues.map(leagueCard).join('') +

        '<section class="card">' +
          '<div class="section-head" style="margin:0 0 10px"><h2>Entrar com código</h2></div>' +
          '<form id="join-form" style="display:flex;gap:8px">' +
            '<input class="input" id="join-code" placeholder="Código da liga" maxlength="12" autocomplete="off" style="font-family:var(--mono);letter-spacing:.08em;text-transform:uppercase">' +
            '<button class="btn primary" type="submit">Entrar</button>' +
          '</form>' +
          '<div style="font-size:11px;color:var(--dim);margin-top:8px;text-align:center">Teste: <b style="color:var(--muted)">RESENHA</b> · <b style="color:var(--muted)">BMP2026</b> · <b style="color:var(--muted)">CRIA10</b></div>' +
        '</section>';

      viewEl.querySelector('#btn-new-league').addEventListener('click', openCreateLeague);
      viewEl.querySelectorAll('[data-copy]').forEach(function (btn) {
        btn.addEventListener('click', function () { copyText(btn.getAttribute('data-copy')); });
      });
      viewEl.querySelectorAll('[data-toggle-league]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-toggle-league');
          expanded[id] = !expanded[id];
          draw();
        });
      });

      viewEl.querySelector('#join-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var input = viewEl.querySelector('#join-code');
        var res = RB.store.joinLeague(input.value);
        if (res.error) { ui.toast(res.error, 'err'); return; }
        if (res.already) { ui.toast('Você já está na liga ' + res.liga.nome); return; }
        draw();
        ui.toast('Você entrou na liga ' + res.liga.nome + '!', 'ok');
      });
    }

    draw();
  };
})();
