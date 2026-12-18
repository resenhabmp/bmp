/* RESENHA BMP — Feed de resenhas (posts, reações e comentários) */
(function () {
  'use strict';

  var REACTIONS = [
    { key: 'haha', icon: 'smile', label: 'Rir' },
    { key: 'quente', icon: 'flame', label: 'Quente' },
    { key: 'aplausos', icon: 'clap', label: 'Aplausos' }
  ];

  RB.views.resenha = function (viewEl) {
    var ui = RB.ui, esc = ui.esc, st = RB.store.state;
    var filter = 'todas';
    var openThreads = {};
    var draft = '';

    function sorted() {
      return st.resenhas.slice().sort(function (a, b) { return b.ts - a.ts; });
    }

    function postHtml(p) {
      var reac = REACTIONS.map(function (r) {
        var on = p.minhas.indexOf(r.key) >= 0;
        return '<button class="react' + (on ? ' on' : '') + '" data-react="' + r.key + '" data-post="' + p.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
          ui.icon(r.icon) + '<span>' + r.label + '</span><span class="num">' + (p.reacoes[r.key] || 0) + '</span></button>';
      }).join('');

      var threadOpen = !!openThreads[p.id];
      var n = p.comments.length;
      var thread = '';
      if (threadOpen) {
        var commentsHtml = n
          ? p.comments.map(function (c) {
              return '<div class="comment">' + ui.avatar(c.autor, 'sm') +
                '<div class="comment-body"><strong>' + esc(c.autor) + '</strong>' + esc(c.texto) + '</div></div>';
            }).join('')
          : '<div class="muted sm" style="padding-left:36px">Ninguém comentou ainda.</div>';
        thread = '<div class="thread">' + commentsHtml +
          '<form class="comment-form" data-comment-form="' + p.id + '">' +
            '<input class="input" name="texto" placeholder="Escreva um comentário..." maxlength="240" autocomplete="off">' +
            '<button class="icon-btn orange" type="submit" aria-label="Enviar comentário">' + ui.icon('send') + '</button>' +
          '</form>' +
        '</div>';
      }

      return '<article class="card post" data-id="' + p.id + '">' +
        '<div class="post-head">' + ui.avatar(p.autor) +
          '<div class="post-who"><strong>' + esc(p.autor) + '</strong><span>' + esc(p.time) + ' · ' + ui.relTime(p.ts) + '</span></div>' +
          (p.meu ? '<button class="icon-btn sm danger" data-del="' + p.id + '" aria-label="Apagar resenha">' + ui.icon('trash') + '</button>' : '') +
        '</div>' +
        '<div class="post-text">' + esc(p.texto) + '</div>' +
        '<div class="post-actions">' + reac +
          '<button class="react push' + (threadOpen ? ' on' : '') + '" data-thread="' + p.id + '">' + ui.icon('chat') +
            '<span>' + (n ? n + (n === 1 ? ' comentário' : ' comentários') : 'Comentar') + '</span></button>' +
        '</div>' +
        thread +
      '</article>';
    }

    function draw() {
      var all = sorted();
      var mineCount = all.filter(function (p) { return p.meu; }).length;
      var list = filter === 'minhas' ? all.filter(function (p) { return p.meu; }) : all;

      viewEl.innerHTML =
        '<section class="card composer">' +
          '<textarea class="textarea" id="post-text" maxlength="500" placeholder="Qual é a resenha de hoje?"></textarea>' +
          '<div class="composer-foot">' +
            '<div class="composer-who">' + ui.avatar(st.session.nome, 'sm') + '<span>Como <strong>' + esc(st.session.nome) + '</strong></span></div>' +
            '<button class="btn primary sm" id="post-send">' + ui.icon('send') + 'Publicar</button>' +
          '</div>' +
        '</section>' +

        '<div class="chip-row">' +
          '<button class="chip' + (filter === 'todas' ? ' active' : '') + '" data-filter="todas">Todas · ' + all.length + '</button>' +
          '<button class="chip' + (filter === 'minhas' ? ' active' : '') + '" data-filter="minhas">Minhas · ' + mineCount + '</button>' +
        '</div>' +

        (list.length
          ? '<div class="feed">' + list.map(postHtml).join('') + '</div>'
          : '<div class="empty">' + ui.icon('chat') + '<strong>' + (filter === 'minhas' ? 'Você ainda não soltou nenhuma resenha' : 'Nada por aqui ainda') + '</strong>' +
            '<small>' + (filter === 'minhas' ? 'Escreve aí em cima e manda pra galera.' : 'Seja o primeiro a puxar assunto.') + '</small></div>');

      bind();
    }

    function bind() {
      var ta = viewEl.querySelector('#post-text');
      ta.value = draft;

      function publish() {
        var texto = (ta.value || '').trim();
        if (!texto) { ui.toast('Escreva algo antes de publicar', 'err'); ta.focus(); return; }
        RB.store.addResenha(texto);
        draft = '';
        filter = 'todas';
        draw();
        ui.toast('Resenha publicada!', 'ok');
      }

      ta.addEventListener('input', function () { draft = ta.value; });
      ta.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') publish();
      });
      viewEl.querySelector('#post-send').addEventListener('click', publish);

      viewEl.querySelectorAll('[data-filter]').forEach(function (chip) {
        chip.addEventListener('click', function () {
          filter = chip.getAttribute('data-filter');
          draw();
        });
      });

      viewEl.querySelectorAll('[data-react]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          RB.store.toggleReacao(btn.getAttribute('data-post'), btn.getAttribute('data-react'));
          draw();
        });
      });

      viewEl.querySelectorAll('[data-thread]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-thread');
          openThreads[id] = !openThreads[id];
          draw();
          if (openThreads[id]) {
            var form = viewEl.querySelector('[data-comment-form="' + id + '"]');
            if (form) {
              var input = form.querySelector('input');
              input.focus();
            }
          }
        });
      });

      viewEl.querySelectorAll('[data-del]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          RB.store.deleteResenha(btn.getAttribute('data-del'));
          draw();
          ui.toast('Resenha apagada');
        });
      });

      viewEl.querySelectorAll('[data-comment-form]').forEach(function (form) {
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var postId = form.getAttribute('data-comment-form');
          var input = form.querySelector('input[name="texto"]');
          var texto = (input.value || '').trim();
          if (!texto) return;
          openThreads[postId] = true;
          RB.store.addComentario(postId, texto);
          draw();
          var again = viewEl.querySelector('[data-comment-form="' + postId + '"] input');
          if (again) again.focus();
        });
      });
    }

    draw();
  };
})();
