/* RESENHA BMP — Configurações (perfil, preferências, dados) */
(function () {
  'use strict';

  RB.views.config = function (viewEl) {
    var ui = RB.ui, esc = ui.esc, st = RB.store.state;

    function toggleRow(key, title, sub) {
      var on = !!st.config[key];
      return '<button class="toggle-row" data-toggle="' + key + '" role="switch" aria-checked="' + (on ? 'true' : 'false') + '">' +
        '<span class="toggle-main"><strong>' + title + '</strong><small>' + sub + '</small></span>' +
        '<span class="switch' + (on ? ' on' : '') + '"></span>' +
      '</button>';
    }

    function draw() {
      viewEl.innerHTML =
        '<section class="card">' +
          '<div class="card-row" style="margin-bottom:12px">' +
            ui.avatar(st.session.nome, 'lg') +
            '<div class="grow"><strong style="font-size:14.5px">' + esc(st.session.timeNome) + '</strong>' +
              '<div class="muted sm">' + esc(st.session.nome) + '</div></div>' +
            '<span class="badge pos">Teste</span>' +
          '</div>' +
          '<div class="field-row">' +
            '<div class="field"><label>Seu nome</label><input class="input" id="cfg-nome" value="' + esc(st.session.nome) + '" maxlength="24" autocomplete="off"></div>' +
            '<div class="field"><label>Nome do time</label><input class="input" id="cfg-time" value="' + esc(st.session.timeNome) + '" maxlength="28" autocomplete="off"></div>' +
          '</div>' +
          '<button class="btn primary block" id="cfg-save" style="margin-top:12px">' + ui.icon('check') + 'Salvar perfil</button>' +
        '</section>' +

        '<div class="section-head"><h2>Notificações</h2></div>' +
        '<section class="card" style="padding:4px 14px">' +
          toggleRow('notifGols', 'Gols e parciais', 'Quando seu time pontuar') +
          toggleRow('notifEscalacao', 'Fechamento do mercado', 'Antes do prazo da rodada') +
          toggleRow('notifResenha', 'Movimento na resenha', 'Reações e comentários') +
        '</section>' +
        '<div class="note">' + ui.icon('info') + '<span>Preferências salvas só neste aparelho (modo teste).</span></div>' +

        '<div class="section-head"><h2>Dados do app</h2></div>' +
        '<section class="card" style="padding:4px">' +
          '<div class="menu">' +
            '<button class="menu-item" id="cfg-reset">' +
              '<span class="menu-ico red">' + ui.icon('refresh') + '</span>' +
              '<span class="menu-main"><strong>Zerar dados de teste</strong><small>Apaga tudo e volta ao início</small></span>' +
              ui.icon('chevR', 'chev') +
            '</button>' +
            '<button class="menu-item" id="cfg-logout">' +
              '<span class="menu-ico red">' + ui.icon('logout') + '</span>' +
              '<span class="menu-main"><strong>Sair</strong><small>Voltar para a tela de entrada</small></span>' +
              ui.icon('chevR', 'chev') +
            '</button>' +
          '</div>' +
        '</section>';

      bind();
    }

    function bind() {
      viewEl.querySelector('#cfg-save').addEventListener('click', function () {
        var nome = (viewEl.querySelector('#cfg-nome').value || '').trim();
        var timeNome = (viewEl.querySelector('#cfg-time').value || '').trim();
        if (nome.length < 2) { ui.toast('Informe seu nome', 'err'); return; }
        if (timeNome.length < 2) { ui.toast('Informe o nome do time', 'err'); return; }
        RB.store.updateProfile(nome, timeNome);
        RB.rerender();
        ui.toast('Perfil atualizado!', 'ok');
      });

      viewEl.querySelectorAll('[data-toggle]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var key = btn.getAttribute('data-toggle');
          var next = !st.config[key];
          RB.store.setConfig(key, next);
          btn.setAttribute('aria-checked', next ? 'true' : 'false');
          btn.querySelector('.switch').classList.toggle('on', next);
        });
      });

      viewEl.querySelector('#cfg-reset').addEventListener('click', function () {
        ui.openSheet({
          title: 'Zerar dados de teste?',
          sub: 'Isso apaga escalação, resenhas, ligas criadas e perfil.',
          html: '<div class="btn-row">' +
            '<button class="btn secondary" id="reset-no">Cancelar</button>' +
            '<button class="btn danger" id="reset-yes">' + ui.icon('refresh') + 'Zerar tudo</button>' +
          '</div>',
          onMount: function (root) {
            root.querySelector('#reset-no').addEventListener('click', function () { ui.closeSheet(); });
            root.querySelector('#reset-yes').addEventListener('click', function () {
              RB.store.reset();
              ui.closeSheet();
              RB.go('login');
              ui.toast('Dados de teste zerados');
            });
          }
        });
      });

      viewEl.querySelector('#cfg-logout').addEventListener('click', function () {
        RB.store.logout();
        RB.go('login');
      });
    }

    draw();
  };
})();
