/* =====================================================================
   RÁDIO FM · MEC 2 — motor da apresentação
   Navegação (teclado, botões, toque), passos internos, progresso,
   tela cheia, notas, janela do apresentador e modo de impressão.
   Sem dependências externas; funciona abrindo o arquivo localmente.
   ===================================================================== */
(function () {
  'use strict';

  var W = 1920, H = 1080;
  var root = document.documentElement;
  var PRINT = root.classList.contains('print-mode');
  var hooks = {};
  var listeners = {};

  var Deck = window.Deck = {
    isPrint: PRINT,
    scale: 1,
    /* visuals.js registra comportamentos por slide: enter, leave, hidden, step, print */
    register: function (id, h) { hooks[id] = hooks[id] || []; hooks[id].push(h); },
    on: function (ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); },
    emit: function (ev, a) { (listeners[ev] || []).forEach(function (fn) { fn(a); }); }
  };

  function call(slide, name, arg) {
    (hooks[slide.id] || []).forEach(function (h) { if (h[name]) h[name](slide, arg); });
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    var stage = document.querySelector('.stage');
    var slides = Array.prototype.slice.call(stage.querySelectorAll('.slide'));
    var N = slides.length;
    var maxSteps = slides.map(function (s) { return +(s.dataset.steps || 0); });
    Deck.stage = stage;
    Deck.slides = slides;

    slides.forEach(function (s, i) {
      var f = s.querySelector('.foot-n');
      if (f) f.textContent = pad(i + 1) + ' / ' + pad(N);
      var ch = s.querySelector('.foot-ch');
      if (ch) ch.textContent = s.dataset.chapter || '';
      s.dataset.index = i + 1;
      s.dataset.at = 0;
    });

    Deck.emit('init');

    if (PRINT) { initPrint(stage, slides); return; }

    /* ---------- escala do palco ---------- */
    function fit() {
      var s = Math.min(window.innerWidth / W, window.innerHeight / H);
      Deck.scale = s;
      stage.style.setProperty('--scale', s);
      Deck.emit('resize', s);
    }
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(fit, 80); });
    fit();

    /* ---------- estado ---------- */
    var cur = -1, step = 0;
    var tune = stage.querySelector('.tune');
    var ui = {
      fill: document.querySelector('.progress-fill'),
      cur: document.querySelector('.c-cur'),
      tot: document.querySelector('.c-tot'),
      stp: document.querySelector('.c-step'),
      npTitle: document.querySelector('.np-title'),
      npBody: document.querySelector('.np-body'),
      goto: document.querySelector('.goto'),
      live: document.querySelector('.chrome [aria-live]')
    };
    ui.tot.textContent = pad(N);
    document.querySelector('.progress').style.setProperty('--segs', N - 1);

    function go(i, st, dir) {
      i = clamp(i, 0, N - 1);
      if (i === cur) { setStep(st == null ? step : st); return; }
      var from = slides[cur], to = slides[i];
      dir = dir || (i > cur ? 1 : -1);
      stage.style.setProperty('--dir', dir);
      if (from && tune) {
        tune.classList.remove('is-run', 'is-rev');
        void tune.offsetWidth;
        tune.classList.add('is-run');
        if (dir < 0) tune.classList.add('is-rev');
      }
      stage.style.setProperty('--gx', (-i * 12) + 'px');
      stage.dataset.cur = i + 1;

      if (from) {
        from.classList.remove('is-active', 'is-dragging', 'is-snap');
        from.classList.add('is-leaving');
        call(from, 'leave');
        clearTimeout(from._lt);
        from._lt = setTimeout(function () {
          from.classList.remove('is-leaving');
          call(from, 'hidden');
        }, 950);
      }
      slides.forEach(function (s, j) { if (j === i) s.removeAttribute('inert'); else s.setAttribute('inert', ''); });
      clearTimeout(to._lt);
      to.classList.remove('is-leaving');
      void to.offsetWidth;               /* reinicia as entradas ao revisitar */
      to.classList.add('is-active');
      cur = i;
      setStep(st || 0);
      call(to, 'enter');
      if (cur > 0) root.classList.remove('show-hint');
      if (ui.live) ui.live.textContent = 'Slide ' + (cur + 1) + ' de ' + N + ': ' + (to.dataset.title || '');
      markOverview();
    }

    function setStep(s) {
      var sl = slides[cur];
      step = clamp(s, 0, maxSteps[cur]);
      sl.dataset.at = step;
      call(sl, 'step', step);
      update();
    }

    function next() {
      if (step < maxSteps[cur]) setStep(step + 1);
      else if (cur < N - 1) go(cur + 1, 0, 1);
    }
    function prev() {
      if (step > 0) setStep(step - 1);
      else if (cur > 0) go(cur - 1, maxSteps[cur - 1], -1);
    }

    function update() {
      var frac = maxSteps[cur] ? step / (maxSteps[cur] + 1) : 0;
      ui.fill.style.transform = 'scaleX(' + ((cur + frac) / (N - 1)) + ')';
      ui.cur.textContent = pad(cur + 1);
      ui.stp.textContent = maxSteps[cur] ? '· ' + step + '/' + maxSteps[cur] : '';
      var sl = slides[cur];
      var notes = sl.querySelector('.notes');
      ui.npTitle.textContent = pad(cur + 1) + ' · ' + (sl.dataset.title || '');
      ui.npBody.textContent = notes ? notes.textContent.trim() : '';
      var h = '#' + (cur + 1) + (step ? '.' + step : '');
      if (location.hash !== h) { try { history.replaceState(null, '', h); } catch (e) { /* file:// em alguns navegadores */ } }
      syncPresenter();
    }

    Deck.next = next;
    Deck.prev = prev;
    Deck.go = function (i, st) { go(i, st); };
    Deck.setStep = function (slide, s) { if (slides[cur] === slide) setStep(s); };
    Deck.current = function () { return { index: cur, step: step, slide: slides[cur] }; };

    /* ---------- teclado ---------- */
    var gotoBuf = '', gotoT;
    function showGoto() {
      ui.goto.textContent = gotoBuf;
      ui.goto.classList.add('is-on');
      clearTimeout(gotoT);
      gotoT = setTimeout(function () { gotoBuf = ''; ui.goto.classList.remove('is-on'); }, 1800);
    }

    function onKey(e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      var k = e.key;
      if (root.classList.contains('show-lightbox')) {
        if (k !== 'Tab' && k !== 'Shift') { closeLightbox(); e.preventDefault(); }
        return;
      }
      if (root.classList.contains('show-overview')) { overviewKey(e); return; }
      if (/^[0-9]$/.test(k)) { gotoBuf = (gotoBuf + k).slice(-2); showGoto(); e.preventDefault(); return; }
      if (k === 'Enter' && gotoBuf) {
        var n = parseInt(gotoBuf, 10);
        gotoBuf = ''; ui.goto.classList.remove('is-on');
        if (n >= 1 && n <= N) go(n - 1, 0);
        e.preventDefault(); return;
      }
      switch (k) {
        case 'ArrowRight': case 'ArrowDown': case 'PageDown': case ' ': case 'Spacebar': case 'Enter':
          next(); break;
        case 'ArrowLeft': case 'ArrowUp': case 'PageUp': case 'Backspace':
          prev(); break;
        case 'Home': go(0, 0, -1); break;
        case 'End': go(N - 1, maxSteps[N - 1], 1); break;
        case 'f': case 'F': toggleFullscreen(); break;
        case 'n': case 'N': root.classList.toggle('show-notes'); syncButtons(); break;
        case 'g': case 'G': case 'o': case 'O': toggleOverview(true); break;
        case 'p': case 'P': openPresenter(); break;
        case 'b': case 'B': case '.': root.classList.toggle('is-black'); break;
        case 'h': case 'H': case '?': root.classList.toggle('show-help'); break;
        case 'Escape': root.classList.remove('show-help', 'show-notes', 'is-black', 'show-overview'); syncButtons(); return;
        default: return;
      }
      e.preventDefault();
    }
    document.addEventListener('keydown', onKey);
    Deck.onKey = onKey;

    /* ---------- botões ---------- */
    document.querySelector('.controls').addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]');
      if (!b) return;
      var a = b.dataset.act;
      if (a === 'next') next();
      else if (a === 'prev') prev();
      else if (a === 'fullscreen') toggleFullscreen();
      else if (a === 'notes') root.classList.toggle('show-notes');
      else if (a === 'help') root.classList.toggle('show-help');
      else if (a === 'overview') toggleOverview(true);
      syncButtons();
      b.blur();
    });
    var rot = document.querySelector('[data-act="dismiss-rotate"]');
    try { if (sessionStorage.getItem('radiofm-rotate-ok')) root.classList.add('rotate-ok'); } catch (e) {}
    if (rot) rot.addEventListener('click', function () {
      root.classList.add('rotate-ok');
      try { sessionStorage.setItem('radiofm-rotate-ok', '1'); } catch (e) {}
    });

    /* ---------- visão geral com miniaturas ---------- */
    var ov = document.querySelector('.overview'), ovBody = ov.querySelector('.ov-body'), cards = [];
    (function buildOverview() {
      var grid = document.createElement('div');
      grid.className = 'ov-grid';
      slides.forEach(function (sl, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'ov-card'; b.dataset.i = i;
        b.setAttribute('aria-label', 'Slide ' + (i + 1) + ': ' + (sl.dataset.title || ''));
        b.innerHTML = '<div class="ov-thumb"><img alt="" loading="lazy" src="assets/miniaturas/s' + pad(i + 1) + '.jpg"></div>' +
          '<div class="ov-meta"><b>' + pad(i + 1) + '</b><span>' + (sl.dataset.title || '') + '</span>' +
          '<em>' + (sl.dataset.chapter || 'Abertura') + '</em></div>';
        b.querySelector('img').addEventListener('error', function () { this.remove(); });
        grid.appendChild(b);
        cards[i] = b;
      });
      ovBody.appendChild(grid);
      ovBody.addEventListener('click', function (e) {
        var c = e.target.closest('.ov-card');
        if (!c) return;
        toggleOverview(false);
        go(+c.dataset.i, 0);
      });
    })();
    function markOverview() { cards.forEach(function (c, i) { if (c) c.classList.toggle('is-current', i === cur); }); }
    function toggleOverview(on) {
      root.classList.toggle('show-overview', on);
      if (on) { markOverview(); if (cards[cur]) cards[cur].focus({ preventScroll: false }); cards[cur] && cards[cur].scrollIntoView({ block: 'nearest' }); }
      else if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    }
    function overviewKey(e) {
      var k = e.key, idx = cards.indexOf(document.activeElement);
      if (k === 'Escape' || k === 'g' || k === 'G' || k === 'o' || k === 'O') { toggleOverview(false); e.preventDefault(); return; }
      var d = (k === 'ArrowRight' || k === 'ArrowDown') ? 1 : (k === 'ArrowLeft' || k === 'ArrowUp') ? -1 : 0;
      if (d) { var t = cards[clamp((idx < 0 ? cur : idx) + d, 0, N - 1)]; if (t) t.focus(); e.preventDefault(); }
    }

    function syncButtons() {
      var nb = document.querySelector('[data-act="notes"]');
      nb.classList.toggle('is-on', root.classList.contains('show-notes'));
    }

    /* ---------- tela cheia ---------- */
    function toggleFullscreen() {
      var d = document;
      if (!d.fullscreenElement && !d.webkitFullscreenElement) {
        var r = root.requestFullscreen || root.webkitRequestFullscreen;
        if (r) { try { var p = r.call(root); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
      } else {
        var x = d.exitFullscreen || d.webkitExitFullscreen;
        if (x) x.call(d);
      }
    }
    var wake = null;
    function keepAwake(on) {
      if (!navigator.wakeLock) return;
      if (on && !wake) {
        navigator.wakeLock.request('screen').then(function (l) {
          wake = l; l.addEventListener('release', function () { wake = null; });
        }).catch(function () {});
      } else if (!on && wake) { wake.release().catch(function () {}); wake = null; }
    }
    function fsChange() {
      var fs = !!(document.fullscreenElement || document.webkitFullscreenElement);
      root.classList.toggle('is-fullscreen', fs);
      keepAwake(fs);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && root.classList.contains('is-fullscreen')) keepAwake(true);
    });
    document.addEventListener('fullscreenchange', fsChange);
    document.addEventListener('webkitfullscreenchange', fsChange);

    /* ---------- interface que se oculta sozinha ---------- */
    var idleT;
    function poke() {
      root.classList.add('show-ui');
      root.classList.remove('hide-cursor');
      clearTimeout(idleT);
      idleT = setTimeout(function () {
        if (document.querySelector('.controls:hover')) return poke();
        root.classList.remove('show-ui');
        if (root.classList.contains('is-fullscreen')) root.classList.add('hide-cursor');
      }, 2600);
    }
    document.addEventListener('mousemove', poke, { passive: true });
    document.addEventListener('mousedown', poke, { passive: true });

    /* ---------- toque: o slide acompanha o dedo e avança (ou volta) ao soltar ---------- */
    var tx = null, ty = null, tt = 0, dx = 0, dragging = false;
    function blocked() { return root.classList.contains('show-overview') || root.classList.contains('show-lightbox') || root.classList.contains('show-help'); }
    function dragFactor(d) {
      var fwd = d < 0;
      var changesSlide = fwd ? (step >= maxSteps[cur] && cur < N - 1) : (step <= 0 && cur > 0);
      var any = fwd ? (step < maxSteps[cur] || cur < N - 1) : (step > 0 || cur > 0);
      return changesSlide ? 0.6 : any ? 0.22 : 0.14;
    }
    document.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1 || blocked()) { tx = null; return; }
      tx = e.touches[0].clientX; ty = e.touches[0].clientY; tt = Date.now(); dx = 0; dragging = false;
      poke();
    }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      if (tx == null || e.touches.length !== 1) return;
      var mx = e.touches[0].clientX - tx, my = e.touches[0].clientY - ty;
      if (!dragging) {
        if (Math.abs(mx) > 10 && Math.abs(mx) > Math.abs(my) * 1.2) { dragging = true; slides[cur].classList.add('is-dragging'); }
        else { if (Math.abs(my) > 14) tx = null; return; }
      }
      dx = mx;
      slides[cur].style.transform = 'translate3d(' + (dx * dragFactor(dx) / (Deck.scale || 1)) + 'px,0,0)';
    }, { passive: true });
    function endDrag(cancel) {
      if (tx == null) return;
      var sl = slides[cur], wasDrag = dragging;
      tx = ty = null; dragging = false;
      if (!wasDrag) return;
      var v = Math.abs(dx) / Math.max(1, Date.now() - tt);
      var go = !cancel && (Math.abs(dx) > 70 || (Math.abs(dx) > 28 && v > 0.45));
      var changesSlide = go && (dx < 0 ? (step >= maxSteps[cur] && cur < N - 1) : (step <= 0 && cur > 0));
      sl.classList.remove('is-dragging');
      if (!changesSlide) {
        sl.classList.add('is-snap');
        clearTimeout(sl._st);
        sl._st = setTimeout(function () { sl.classList.remove('is-snap'); }, 480);
      }
      sl.style.transform = '';
      if (go) { if (dx < 0) next(); else prev(); }
    }
    document.addEventListener('touchend', function () { endDrag(false); }, { passive: true });
    document.addEventListener('touchcancel', function () { endDrag(true); }, { passive: true });

    /* ---------- foto original ampliada (clique em uma foto com data-full) ---------- */
    var lb = document.querySelector('.lightbox'), lbImg = lb && lb.querySelector('.lb-img'), lbCap = lb && lb.querySelector('.lb-cap');
    var lbFrom = null, lbT = null;
    function fitRect(w, h) {
      var vw = window.innerWidth, vh = window.innerHeight;
      var r = Math.min(vw * 0.92 / w, vh * 0.82 / h);
      var W = w * r, Hh = h * r;
      return { x: (vw - W) / 2, y: (vh - Hh) / 2 - Math.min(18, vh * 0.025), w: W, h: Hh };
    }
    function fromTransform(t, r) {
      var s = Math.max(t.width / r.w, t.height / r.h);
      return 'translate(' + (t.left + t.width / 2 - (r.x + r.w / 2)) + 'px,' + (t.top + t.height / 2 - (r.y + r.h / 2)) + 'px) scale(' + s + ')';
    }
    function openLightbox(fig) {
      if (!lb) return;
      var src = fig.getAttribute('data-full');
      var thumb = fig.querySelector('img') || fig.querySelector('svg') || fig;
      var im = new Image();
      im.onload = function () {
        lbFrom = thumb;
        var r = fitRect(im.naturalWidth, im.naturalHeight);
        lbImg.src = src;
        lbImg.alt = (thumb.getAttribute && thumb.getAttribute('alt')) || fig.getAttribute('data-cap') || '';
        lbCap.textContent = fig.getAttribute('data-cap') || '';
        lbImg.style.width = r.w + 'px'; lbImg.style.height = r.h + 'px';
        lbImg.style.left = r.x + 'px'; lbImg.style.top = r.y + 'px';
        lbImg.style.transition = 'none';
        lbImg.style.transform = fromTransform(thumb.getBoundingClientRect(), r);
        lbImg.style.opacity = '0';
        clearTimeout(lbT);
        root.classList.add('show-lightbox');
        lb.setAttribute('aria-hidden', 'false');
        void lbImg.offsetWidth;
        lbImg.style.transition = '';
        lbImg.style.transform = 'none';
        lbImg.style.opacity = '1';
        var c = lb.querySelector('.lb-close'); if (c) c.focus({ preventScroll: true });
      };
      im.src = src;
    }
    function closeLightbox() {
      if (!lb || !root.classList.contains('show-lightbox')) return;
      var r = { x: parseFloat(lbImg.style.left), y: parseFloat(lbImg.style.top), w: parseFloat(lbImg.style.width), h: parseFloat(lbImg.style.height) };
      if (lbFrom && lbFrom.getBoundingClientRect) lbImg.style.transform = fromTransform(lbFrom.getBoundingClientRect(), r);
      lbImg.style.opacity = '0';
      root.classList.remove('show-lightbox');
      lb.setAttribute('aria-hidden', 'true');
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    }
    Deck.closeLightbox = closeLightbox;
    if (lb) {
      lb.addEventListener('click', function () { closeLightbox(); });
      stage.addEventListener('click', function (e) {
        if (dragging || e.target.closest('.pin, button, a, [data-s] .st-head')) return;
        var fig = e.target.closest('[data-full]');
        if (fig && fig.closest('.slide.is-active')) openLightbox(fig);
      });
    }

    /* ---------- janela do apresentador ---------- */
    var pw = null, pwStart = 0, pwTimer = null;
    function openPresenter() {
      if (pw && !pw.closed) { pw.focus(); return; }
      try {
        pw = window.open('', 'radiofm-apresentador', 'width=1180,height=760');
        if (!pw) { root.classList.add('show-notes'); syncButtons(); return; }
        pw.document.open();
        pw.document.write(PRESENTER_HTML);
        pw.document.close();
        pw.document.addEventListener('keydown', onKey);
        pw.document.addEventListener('click', function (e) {
          var b = e.target.closest('[data-act]');
          if (!b) return;
          if (b.dataset.act === 'next') next();
          if (b.dataset.act === 'prev') prev();
          if (b.dataset.act === 'reset') pwStart = Date.now();
        });
        pwStart = Date.now();
        clearInterval(pwTimer);
        pwTimer = setInterval(tickPresenter, 500);
        syncPresenter();
      } catch (err) {
        pw = null;
        root.classList.add('show-notes');
        syncButtons();
      }
    }
    function tickPresenter() {
      if (!pw || pw.closed) { clearInterval(pwTimer); return; }
      var s = Math.floor((Date.now() - pwStart) / 1000);
      var el = pw.document.getElementById('pw-timer');
      if (el) el.textContent = pad(Math.floor(s / 60)) + ':' + pad(s % 60);
      var ck = pw.document.getElementById('pw-clock');
      if (ck) { var d = new Date(); ck.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()); }
    }
    function syncPresenter() {
      if (!pw || pw.closed) return;
      try {
        var d = pw.document, sl = slides[cur], nx = slides[cur + 1];
        var thumb = function (n) { return new URL('assets/miniaturas/s' + pad(n) + '.jpg', location.href).href; };
        d.getElementById('pw-num').textContent = pad(cur + 1) + ' / ' + pad(N);
        d.getElementById('pw-ch').textContent = sl.dataset.chapter || '';
        d.getElementById('pw-title').textContent = sl.dataset.title || '';
        d.getElementById('pw-step').textContent = maxSteps[cur] ? 'Etapa ' + step + ' de ' + maxSteps[cur] : '';
        var notes = sl.querySelector('.notes');
        d.getElementById('pw-notes').textContent = notes ? notes.textContent.trim() : '';
        d.getElementById('pw-next').textContent = nx ? pad(cur + 2) + ' · ' + (nx.dataset.title || '') : 'Fim da apresentação';
        var ci = d.getElementById('pw-cur'), ni = d.getElementById('pw-nimg');
        if (ci.dataset.src !== String(cur)) { ci.src = thumb(cur + 1); ci.dataset.src = String(cur); }
        if (nx) { ni.style.visibility = 'visible'; if (ni.dataset.src !== String(cur + 1)) { ni.src = thumb(cur + 2); ni.dataset.src = String(cur + 1); } }
        else ni.style.visibility = 'hidden';
        d.getElementById('pw-bar').style.width = ((cur + (maxSteps[cur] ? step / (maxSteps[cur] + 1) : 0)) / (N - 1) * 100) + '%';
        tickPresenter();
      } catch (e) { /* janela fechada */ }
    }

    /* ---------- impressão a partir do modo normal ---------- */
    window.addEventListener('beforeprint', function () {
      if (root.classList.contains('print-mode')) return;
      root.classList.add('print-mode');
      Deck.isPrint = true;
      initPrint(stage, slides, true);
    });
    window.addEventListener('afterprint', function () {
      if (!PRINT) location.reload();
    });

    /* ---------- início ---------- */
    var m = /^#(\d+)(?:\.(\d+))?/.exec(location.hash);
    var startI = m ? clamp(parseInt(m[1], 10) - 1, 0, N - 1) : 0;
    var startS = m && m[2] ? parseInt(m[2], 10) : 0;
    var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    var started = false;
    function start() {
      if (started) return; started = true;
      root.classList.add('is-ready');
      if (startI === 0) root.classList.add('show-hint');
      go(startI, startS, 1);
      poke();
    }
    ready.then(start, start);
    setTimeout(start, 1500);   /* garantia caso as fontes demorem */
  }

  /* ---------- modo de impressão: todos os slides, estado final ---------- */
  function initPrint(stage, slides, live) {
    root.classList.add('is-ready');
    Deck.isPrint = true;
    slides.forEach(function (s) {
      s.classList.remove('is-leaving');
      s.classList.add('is-active', 'is-static');
      s.dataset.at = s.dataset.steps ? 'all' : 0;
      call(s, 'print');
    });
    Deck.emit('print', live);
    var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    ready.then(function () {
      setTimeout(function () { root.classList.add('print-ready'); window.__PRINT_READY__ = true; }, 400);
    });
  }

  var PRESENTER_HTML = [
    '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Apresentador · Rádio FM</title>',
    '<style>',
    '*{box-sizing:border-box}html,body{margin:0;height:100%;background:#050a15;color:#f2f6fc;font:16px/1.5 "Segoe UI",system-ui,sans-serif}',
    'body{display:grid;grid-template-rows:auto 1fr auto}',
    'header{display:flex;align-items:center;gap:16px;padding:16px 24px;border-bottom:1px solid rgba(148,178,226,.18);position:relative}',
    '#pw-num{font:700 15px Consolas,monospace;letter-spacing:.1em;color:#35d6ff}',
    '#pw-ch{font:600 12px Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#8592a8}',
    '#pw-title{font-size:22px;font-weight:600}',
    '#pw-step{font:600 13px Consolas,monospace;color:#03131c;background:#35d6ff;border-radius:5px;padding:4px 8px}#pw-step:empty{display:none}',
    '.tm{margin-left:auto;text-align:right;font:700 30px Consolas,monospace;line-height:1}',
    '.tm small{display:block;margin-top:6px;font:500 12px Consolas,monospace;color:#8592a8;letter-spacing:.12em}',
    '.bar{position:absolute;left:0;bottom:-1px;height:3px;width:0;background:linear-gradient(90deg,#2f6bff,#35d6ff);transition:width .5s}',
    'main{display:grid;grid-template-columns:1.45fr 1fr;grid-template-rows:auto 1fr;gap:18px 22px;padding:20px 24px;min-height:0}',
    '.lbl{display:block;margin-bottom:8px;font:600 11px Consolas,monospace;letter-spacing:.18em;text-transform:uppercase;color:#8592a8}',
    '.cur{grid-row:1 / span 2}',
    '.cur img,.nx img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:8px;background:#0a1324;border:1px solid rgba(148,178,226,.25)}',
    '.cur img{border:2px solid #35d6ff}',
    '.nx b{display:block;margin-top:8px;font-size:15px;color:#b6c2d4}',
    '.nt{min-height:0;overflow:auto}',
    '#pw-notes{margin:0;font-size:21px;line-height:1.55}',
    'footer{display:flex;align-items:center;gap:10px;padding:14px 24px;border-top:1px solid rgba(148,178,226,.18);background:#040812}',
    'footer .k{color:#5a677d;font-size:13px}',
    'button{font:600 14px "Segoe UI",sans-serif;color:#f2f6fc;background:#101c33;border:1px solid rgba(148,178,226,.3);border-radius:8px;padding:10px 16px;cursor:pointer}',
    'button:hover{border-color:#35d6ff}.sp{margin-left:auto;display:flex;gap:8px}',
    '</style></head><body>',
    '<header><span id="pw-num"></span><span id="pw-ch"></span><span id="pw-title"></span><span id="pw-step"></span>',
    '<div class="tm"><span id="pw-timer">00:00</span><small>CRONÔMETRO · <span id="pw-clock"></span></small></div><div class="bar" id="pw-bar"></div></header>',
    '<main><section class="cur"><span class="lbl">Agora</span><img id="pw-cur" alt=""></section>',
    '<section class="nx"><span class="lbl">A seguir</span><img id="pw-nimg" alt=""><b id="pw-next"></b></section>',
    '<section class="nt"><span class="lbl">Notas</span><p id="pw-notes"></p></section></main>',
    '<footer><span class="k">Setas, espaço e Page Down funcionam nesta janela.</span><div class="sp">',
    '<button data-act="reset">Zerar cronômetro</button><button data-act="prev">&#8592; Anterior</button><button data-act="next">Próximo &#8594;</button></div></footer>',
    '</body></html>'
  ].join('');
})();
