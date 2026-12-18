/* ============================================================
   RESENHA BMP — UI kit (ícones de linha, toast, sheet, helpers)
   ============================================================ */
window.RB = window.RB || {};
RB.views = RB.views || {};

(function () {
  'use strict';
  var ICONS = {
    home: '<path d="M3 10.8 12 3.5l9 7.3V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    shirt: '<path d="M8.5 3 4 5.6l2 4 2.3-1.1V21h7.4V8.5L18 9.6l2-4L15.5 3a3.6 3.6 0 0 1-7 0z"/>',
    chat: '<path d="M4 5.5h16v11H9.5L4 20.5z"/>',
    pulse: '<path d="M3 12h4l2.5-7 4.5 14 2.5-7H21"/>',
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="m12 7.2 4 2.9-1.5 4.7h-5L8 10.1z"/><path d="M12 3v4.2M4.6 9.4l3.5 1M19.4 9.4l-3.5 1M7.2 19.8l2.4-5M16.8 19.8l-2.4-5"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 3M16 6h3a3 3 0 0 1-3 3M12 13v4M8.5 20.5h7M10 17h4v3.5h-4z"/>',
    sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    logout: '<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 8l4 4-4 4M19 12H9"/>',
    chevL: '<path d="m14.5 5-7 7 7 7"/>',
    chevR: '<path d="m9.5 5 7 7-7 7"/>',
    chevD: '<path d="m6 9 6 6 6-6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4.5 4.5"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    send: '<path d="M4 12 20.5 4l-6.1 16-2.6-6.3z"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.2a4.2 4.2 0 0 0 7 0M9 9.6h.01M15 9.6h.01"/>',
    flame: '<path d="M12 3c.5 3 4 4.8 4 8.7A4 4 0 0 1 8 12c0-1.6.8-2.7 1.8-3.7.2 1.4.9 2 1.6 2 0-2.2.3-4.5.6-7.3z"/><path d="M8 20h8"/>',
    clap: '<path d="M7 11v9H4v-9zM7 11l4-7c1.5 0 2.2 1.2 1.6 2.6L12 9h6a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 16.8 19H7"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l.9 13h9.2l.9-13M10 11v5M14 11v5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    arrowUp: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    arrowDown: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    bolt: '<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.4 8-8 9-4.6-1-8-4-8-9V6z"/>',
    pencil: '<path d="M4 20h4l10.5-10.5a2 2 0 0 0 0-2.8l-1.2-1.2a2 2 0 0 0-2.8 0L4 16z"/><path d="m13.5 6.5 4 4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8h.01"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.3-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.5L20 16M20 20v-4h-4"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.6a6 6 0 0 1 3.5 5.4"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>',
    dotsV: '<circle cx="12" cy="5.2" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="18.8" r="1.7" fill="currentColor" stroke="none"/>',
    dotsH: '<circle cx="5.2" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="18.8" cy="12" r="1.7" fill="currentColor" stroke="none"/>',
    dollar: '<circle cx="12" cy="12" r="9"/><path d="M12 6.2v11.6M14.8 9.2a2.8 2.8 0 0 0-2.5-1.2h-.7a2.3 2.3 0 0 0 0 4.6h.8a2.3 2.3 0 0 1 0 4.6h-.6a2.8 2.8 0 0 1-2.5-1.2"/>',
    bench: '<circle cx="8" cy="7.2" r="2.4"/><path d="M2.8 18.5v-1.2A4.2 4.2 0 0 1 7 13.1h2a4.2 4.2 0 0 1 4.2 4.2v1.2M14.6 5.2a2.4 2.4 0 0 1 0 4.8M16.8 12.9a4 4 0 0 1 2.8 3.8v1"/><path d="M18.6 10.2v5M20.8 11.4c-.4-.6-1.1-.9-1.9-.9-.9 0-1.6.5-1.6 1.3 0 1.7 3.6.8 3.6 2.6 0 .8-.8 1.4-1.9 1.4-.9 0-1.7-.4-2.1-1"/>',
    pitch: '<rect x="3.5" y="4.5" width="17" height="15" rx="1.6"/><path d="M12 4.5v15M3.5 9.2H6.5v5.6H3.5M20.5 9.2h-3v5.6h3"/><circle cx="12" cy="12" r="2.3"/>',
    star: '<path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.7l5.8-.8z"/>'
  };

  /* Ilustrações duotone (laranja + preto) — usadas nos destaques, atalhos e menus */
  var ILLO = {
    shirt: '<path d="M11.3 4.5 5.4 7.8l2.6 5.2 3-1.4v15.9h10V11.6l3 1.4 2.6-5.2-5.9-3.3a4.7 4.7 0 0 1-9.4 0z" fill="rgba(255,106,0,.14)" stroke="#FF8A3D" stroke-width="1.7" stroke-linejoin="round"/><path d="M13.4 14.6v8.6M18.6 14.6v8.6" stroke="#FF6A00" stroke-width="1.7" stroke-linecap="round" opacity=".9"/>',
    pulse: '<rect x="4" y="5.5" width="24" height="21" rx="6.5" fill="rgba(255,106,0,.10)" stroke="#FF8A3D" stroke-width="1.7"/><path d="M7.8 18.6h4.1l2.3-6.2 3.4 9.4 2.3-6h4.3" stroke="#FF6A00" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="21.3" cy="10.6" r="1.4" fill="#FF8A3D"/>',
    chat: '<path d="M27 16.2a4.6 4.6 0 0 1-4.6 4.6H14l-6 5.1v-5.5A4.6 4.6 0 0 1 5 16.1V8.9A4.6 4.6 0 0 1 9.6 4.3h12.8A4.6 4.6 0 0 1 27 8.9z" fill="rgba(255,106,0,.12)" stroke="#FF8A3D" stroke-width="1.7" stroke-linejoin="round"/><circle cx="11.4" cy="12.6" r="1.6" fill="#FF6A00"/><circle cx="16" cy="12.6" r="1.6" fill="#FF6A00"/><circle cx="20.6" cy="12.6" r="1.6" fill="#FFB37A"/>',
    trophy: '<path d="M11 4.8h10v6.6a5 5 0 0 1-10 0z" fill="rgba(255,106,0,.18)" stroke="#FF8A3D" stroke-width="1.7" stroke-linejoin="round"/><path d="M11 6.9H7.3a3.5 3.5 0 0 0 3.5 3.6M21 6.9h3.7a3.5 3.5 0 0 1-3.5 3.6M16 16.4v4.4M11.2 26.6h9.6" stroke="#FF8A3D" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M24.6 11.4l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z" fill="#FF6A00"/><path d="M16 7.6l1 2 2.2.3-1.6 1.6.4 2.2-2-1-2 1 .4-2.2-1.6-1.6 2.2-.3z" fill="rgba(255,106,0,.55)"/>',
    ball: '<circle cx="16" cy="16" r="11" fill="rgba(255,106,0,.08)" stroke="#FF8A3D" stroke-width="1.7"/><path d="M16 11.3l4.4 3.2-1.7 5.2h-5.4l-1.7-5.2z" fill="rgba(255,106,0,.55)"/><path d="M16 11.3V5.2M20.4 14.5l5.4-1.8M14.2 19.7l-3.3 4.5M17.8 19.7l3.3 4.5M11.6 14.5l-5.4-1.8" stroke="#FF8A3D" stroke-width="1.4" stroke-linecap="round" opacity=".75"/>',
    home: '<path d="M5 14.6 16 5.2l11 9.4V26a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" fill="rgba(255,106,0,.10)" stroke="#FF8A3D" stroke-width="1.7" stroke-linejoin="round"/><path d="M13.4 28v-7a2.6 2.6 0 0 1 5.2 0v7z" fill="#FF6A00"/>',
    flame: '<path d="M16.2 3.8c.8 4.7 6.2 7.4 6.2 13.5a6.4 6.4 0 0 1-12.8 0c0-2.4 1.2-4.2 2.8-5.8.2 2.1 1.3 3.1 2.4 3.1 0-3.6.9-7.3 1.4-10.8z" fill="rgba(255,106,0,.18)" stroke="#FF8A3D" stroke-width="1.7" stroke-linejoin="round"/><path d="M16 19.3c1 1.7 2.4 2.6 2.4 4.5a2.5 2.5 0 0 1-5 0c0-1.4.9-2.2 1.7-3 .2.8.5 1.2 1 1.4z" fill="#FF6A00"/>',
    bolt: '<path d="M18.6 3.4 7 18.3h7.3L13 28.6 25 13.4h-7.3z" fill="rgba(255,106,0,.26)" stroke="#FF8A3D" stroke-width="1.7" stroke-linejoin="round"/><path d="M17.2 7.6 11.4 15.6h4.2l-.9 4.8 5.8-8h-4.2z" fill="#FF6A00"/>',
    sliders: '<path d="M6 10.2h7.6M20.4 10.2H26M6 21.8h3.6M16.4 21.8H26" stroke="#FF8A3D" stroke-width="1.8" stroke-linecap="round"/><circle cx="17" cy="10.2" r="3" fill="rgba(255,106,0,.25)" stroke="#FF8A3D" stroke-width="1.7"/><circle cx="13" cy="21.8" r="3" fill="#FF6A00"/>',
    users: '<circle cx="12" cy="11" r="4.2" fill="rgba(255,106,0,.22)" stroke="#FF8A3D" stroke-width="1.7"/><path d="M4.4 26a7.6 7.6 0 0 1 15.2 0z" fill="rgba(255,106,0,.10)" stroke="#FF8A3D" stroke-width="1.7" stroke-linejoin="round"/><path d="M21.4 7.8a3.4 3.4 0 0 1 0 6.6M23 19.6a5.7 5.7 0 0 1 4.6 5.6v.8h-5" stroke="#FF8A3D" stroke-width="1.7" stroke-linecap="round" opacity=".7"/>',
    logout: '<path d="M13.2 5H8.4a2.2 2.2 0 0 0-2.2 2.2v17.6A2.2 2.2 0 0 0 8.4 27h4.8" stroke="#FF8A3D" stroke-width="1.8" stroke-linecap="round"/><path d="M14.2 16h12.6M21.6 10.6 27 16l-5.4 5.4" stroke="#FF6A00" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    shield: '<path d="M16 4l10 3.6v7.6c0 6-4.2 10.2-10 12.3C10.2 25.4 6 21.2 6 15.2V7.6z" fill="rgba(255,106,0,.10)" stroke="#FF8A3D" stroke-width="1.7" stroke-linejoin="round"/><path d="m11.4 15.8 3.2 3.2 6-6.3" stroke="#FF6A00" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
  };

  var markSeq = 0;

  function shieldSvg() {
    return '<svg viewBox="0 0 44 48" aria-hidden="true"><path d="M22 2.5 40 9v13.5c0 10-6.4 17-18 21.5C10.4 39.5 4 32.5 4 22.5V9z" fill="#B7BDC6"/><path d="M22 2.5 40 9v4L22 6.8 4 13V9z" fill="#A8AFB9"/></svg>';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function fmtPts(n) {
    n = Number(n) || 0;
    var neg = n < 0;
    n = Math.abs(Math.round(n * 100) / 100);
    var s = n.toFixed(2).replace(/0+$/, '');
    if (/\.$/.test(s)) s += '0';
    return (neg ? '-' : '') + s.replace('.', ',');
  }

  function fmtMoney(n) {
    return 'C$ ' + (Number(n) || 0).toFixed(2).replace('.', ',');
  }

  function relTime(ts) {
    var m = Math.floor(Math.max(0, Date.now() - ts) / 60000);
    if (m < 1) return 'agora';
    if (m < 60) return 'há ' + m + ' min';
    var h = Math.floor(m / 60);
    if (h < 24) return 'há ' + h + ' h';
    return 'há ' + Math.floor(h / 24) + ' d';
  }

  function initials(name) {
    var parts = String(name || '?').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function mark(size) {
    var id = 'rbg' + (++markSeq);
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 64 64" aria-hidden="true">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#FF9142"/><stop offset="1" stop-color="#F25C00"/></linearGradient></defs>' +
      '<rect x="1" y="1" width="62" height="62" rx="18" fill="url(#' + id + ')"/>' +
      '<path d="M1 47C17 52 48 35 63 15v30q0 18-18 18H19Q1 63 1 45Z" fill="rgba(0,0,0,.14)"/>' +
      '<text x="31" y="34" text-anchor="middle" dominant-baseline="central" font-family="\'Arial Black\',\'Segoe UI Black\',Arial,sans-serif" font-weight="900" font-size="37" fill="#140A03">R</text>' +
      '</svg>';
  }

  var ui = {
    icon: function (name, cls) {
      return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
    },
    esc: esc,
    fmtPts: fmtPts,
    fmtMoney: fmtMoney,
    relTime: relTime,
    initials: initials,
    mark: mark,
    illo: function (name, cls) {
      return '<svg class="illo ' + (cls || '') + '" viewBox="0 0 32 32" fill="none" aria-hidden="true">' + (ILLO[name] || '') + '</svg>';
    },
    avatar: function (name, cls) {
      return '<span class="avatar ' + (cls || '') + '">' + esc(initials(name)) + '</span>';
    },
    club: function (clubId, cls) {
      var c = RB.DATA.clubsById[clubId] || { abbr: '?' };
      return '<span class="club-badge ' + (cls || '') + '">' + esc(c.abbr) + '</span>';
    },
    playerShort: function (p) {
      return p ? String(p.apelido).split(' ')[0] : '';
    },
    posName: function (pos) {
      return (RB.POS[pos] && RB.POS[pos].nome) || pos;
    },
    matchCard: function (m) {
      var c = RB.DATA.clubsById;
      var home = c[m.casa] || { abbr: '?', nome: '?' };
      var away = c[m.fora] || { abbr: '?', nome: '?' };
      var mid;
      if (m.status === 'live') {
        mid = '<span class="mc-score num">' + m.placarCasa + '<i>X</i>' + m.placarFora + '</span><span class="badge live">Ao vivo · ' + m.minuto + "'</span>";
      } else if (m.status === 'done') {
        mid = '<span class="mc-score num">' + m.placarCasa + '<i>X</i>' + m.placarFora + '</span><span class="badge done">Encerrado</span>';
      } else {
        mid = '<span class="mc-score sched">–<i>X</i>–</span><span class="badge sched">Indefinido</span>';
      }
      var countCasa = m.countCasa ? '<span class="mc-count">' + m.countCasa + '</span>' : '';
      var countFora = m.countFora ? '<span class="mc-count">' + m.countFora + '</span>' : '';
      var quando = String(m.quando || ''), bar = quando.indexOf('|'), quandoHtml;
      if (bar >= 0) {
        quandoHtml = esc(quando.slice(0, bar).trim()) + ' | <b>' + esc(quando.slice(bar + 1).trim()) + '</b>';
      } else {
        quandoHtml = esc(quando);
      }
      return '<button class="match-card" data-match="' + esc(m.id) + '">' +
        '<span class="mc-team"><span class="mc-shield">' + shieldSvg() + countCasa + '</span><span class="mc-abbr">' + esc(home.abbr) + '</span></span>' +
        '<span class="mc-mid"><span class="mc-when">' + quandoHtml + '</span>' + mid + '</span>' +
        '<span class="mc-team"><span class="mc-shield">' + shieldSvg() + countFora + '</span><span class="mc-abbr">' + esc(away.abbr) + '</span></span>' +
        '</button>';
    },
    matchRow: function (m) {
      var c = RB.DATA.clubsById;
      var home = c[m.casa] || { abbr: '?', nome: '?' };
      var away = c[m.fora] || { abbr: '?', nome: '?' };
      var mid;
      if (m.status === 'live') mid = '<strong class="num">' + m.placarCasa + ' × ' + m.placarFora + '</strong><small class="live">' + m.minuto + "'</small>";
      else if (m.status === 'done') mid = '<strong class="num">' + m.placarCasa + ' × ' + m.placarFora + '</strong><small>Encerrado</small>';
      else mid = '<strong class="num">' + esc(m.hora || '--:--') + '</strong><small>Agendado</small>';
      return '<button class="match-line" data-match="' + esc(m.id) + '">' +
        '<span class="ml-team"><span class="club-badge sm">' + esc(home.abbr) + '</span><strong>' + esc(home.nome) + '</strong></span>' +
        '<span class="ml-mid">' + mid + '</span>' +
        '<span class="ml-team away"><span class="club-badge sm">' + esc(away.abbr) + '</span><strong>' + esc(away.nome) + '</strong></span>' +
      '</button>';
    },
    miniMatch: function (m) {
      var c = RB.DATA.clubsById;
      var home = c[m.casa] || { abbr: '?', nome: '?' };
      var away = c[m.fora] || { abbr: '?', nome: '?' };
      var top, hs = '–', as = '–';
      if (m.status === 'live') { top = '<span class="badge live">' + m.minuto + "'</span>"; hs = m.placarCasa; as = m.placarFora; }
      else if (m.status === 'done') { top = '<span class="badge done">Encerrado</span>'; hs = m.placarCasa; as = m.placarFora; }
      else { top = '<span class="badge sched">' + esc(m.hora || '--:--') + '</span>'; }
      return '<button class="match-mini" data-match="' + esc(m.id) + '">' +
        '<span class="mm-top">' + top + '</span>' +
        '<span class="mm-row"><span class="club-badge sm">' + esc(home.abbr) + '</span><strong>' + esc(home.nome) + '</strong><b class="num">' + hs + '</b></span>' +
        '<span class="mm-row"><span class="club-badge sm">' + esc(away.abbr) + '</span><strong>' + esc(away.nome) + '</strong><b class="num">' + as + '</b></span>' +
      '</button>';
    },
    openMatch: function (id) {
      var m = null;
      RB.DATA.MATCHES.forEach(function (x) { if (x.id === id) m = x; });
      if (!m) return;
      var ui = RB.ui, esc = ui.esc;
      var clubs = RB.DATA.clubsById;
      var home = clubs[m.casa] || { abbr: '?', nome: '?' };
      var away = clubs[m.fora] || { abbr: '?', nome: '?' };
      var C = RB.DATA.COMPETITION;
      var badgeCls = m.status === 'live' ? 'live' : (m.status === 'done' ? 'done' : 'sched');
      var statusText = m.status === 'live' ? 'Ao vivo · ' + m.minuto + "'" : (m.status === 'done' ? 'Encerrado' : 'Agendado · ' + (m.hora || '--:--'));
      var scoreText = m.status === 'sched' ? (m.hora || '--:--') : (m.placarCasa + ' × ' + m.placarFora);
      var html =
        '<div class="sheet-match">' +
          '<div class="sm-team"><span class="mc-shield">' + shieldSvg() + '</span><strong>' + esc(home.nome) + '</strong></div>' +
          '<div class="sm-mid">' +
            '<div class="mc-score num">' + esc(scoreText) + '</div>' +
            '<div class="badge ' + badgeCls + '">' + esc(statusText) + '</div>' +
          '</div>' +
          '<div class="sm-team"><span class="mc-shield">' + shieldSvg() + '</span><strong>' + esc(away.nome) + '</strong></div>' +
        '</div>' +
        (m.quando ? '<div class="sheet-when">' + ui.icon('info') + '<span>' + esc(m.quando) + '</span></div>' : '') +
        '<div class="note">' + ui.icon('info') + '<span>Scouts dos jogadores em <b>Parciais</b>.</span></div>';
      ui.openSheet({ title: home.nome + ' × ' + away.nome, sub: 'Rodada ' + C.rodada + ' · ' + C.nome + ' ' + C.temporada, html: html });
    },
    toast: function (msg, type) {
      var root = document.getElementById('toast-root');
      if (!root) return;
      var el = document.createElement('div');
      el.className = 'toast ' + (type || '');
      el.innerHTML = ui.icon(type === 'err' ? 'info' : (type === 'ok' ? 'check' : 'bolt')) + '<span>' + esc(msg) + '</span>';
      root.appendChild(el);
      setTimeout(function () {
        el.classList.add('out');
        setTimeout(function () { el.remove(); }, 240);
      }, 2300);
    },
    openSheet: function (opts) {
      var root = document.getElementById('sheet-root');
      if (!root) return;
      root.innerHTML =
        '<div class="sheet-backdrop" data-sheet-close></div>' +
        '<div class="sheet' + (opts.tall ? ' tall' : '') + (opts.windowClass === 'market-window' ? ' market-window' : '') + '" role="dialog" aria-modal="true">' +
          '<div class="sheet-handle"></div>' +
          (opts.title !== undefined
            ? '<div class="sheet-head"><div><h3>' + esc(opts.title) + '</h3>' + (opts.sub ? '<small>' + esc(opts.sub) + '</small>' : '') + '</div>' +
              '<button class="icon-btn sm" data-sheet-close aria-label="Fechar">' + ui.icon('close') + '</button></div>'
            : '') +
          '<div class="sheet-body">' + (opts.html || '') + '</div>' +
        '</div>';
      document.body.style.overflow = 'hidden';
      void root.offsetWidth;
      root.classList.add('open');
      root.querySelectorAll('[data-sheet-close]').forEach(function (el) {
        el.addEventListener('click', function () { ui.closeSheet(); });
      });
      if (opts.onMount) opts.onMount(root);
    },
    closeSheet: function () {
      var root = document.getElementById('sheet-root');
      if (!root || !root.classList.contains('open')) return;
      root.classList.remove('open');
      document.body.style.overflow = '';
      setTimeout(function () {
        if (!root.classList.contains('open')) root.innerHTML = '';
      }, 280);
    }
  };

  RB.ui = ui;

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') ui.closeSheet();
  });
})();
