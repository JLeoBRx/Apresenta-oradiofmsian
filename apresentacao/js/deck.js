/* =====================================================================
   RÁDIO FM · MEC 2 — motor da apresentação
   Navegação (teclado, botões, toque), passos internos, progresso,
   tela cheia, notas, fotos ampliadas, modo de impressão e conexão com
   o modo apresentador (presenter.html), que fica em outra janela.
   Sem dependências externas; funciona abrindo o arquivo localmente.
   ===================================================================== */
(function () {
  'use strict';

  var W = 1920, H = 1080;
  var root = document.documentElement;
  var PRINT = root.classList.contains('print-mode');
  /* prévia usada nas miniaturas do modo apresentador: sem interface, sem animação */
  var PREVIEW = /[?&#]preview\b/.test(location.search + location.hash);
  if (PREVIEW) root.classList.add('is-preview');
  var hooks = {};
  var listeners = {};

  var Deck = window.Deck = {
    isPrint: PRINT,
    isPreview: PREVIEW,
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
      if (!PREVIEW && location.hash !== h) { try { history.replaceState(null, '', h); } catch (e) { /* file:// em alguns navegadores */ } }
      broadcast();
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
      else if (a === 'presenter') openPresenter();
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

    /* ---------- modo apresentador (presenter.html, em outra janela) ----------
       Mesmo funcionamento da apresentação "Guerra do Paraguai": a projeção
       informa o slide e a etapa; o apresentador manda avançar, voltar, ir
       para um slide ou abrir a foto ampliada. A projeção nunca mostra notas. */
    var bc = null, presenterWin = null, seen = [], seq = 0;
    if (!PREVIEW) { try { bc = 'BroadcastChannel' in window ? new BroadcastChannel('rf-apresentacao') : null; } catch (e) { bc = null; } }
    function send(msg) {
      msg.rf = 1;
      msg.mid = 'd' + Date.now().toString(36) + (seq++) + Math.random().toString(36).slice(2, 6);
      if (bc) { try { bc.postMessage(msg); } catch (e) { /* canal fechado */ } }
      if (presenterWin && !presenterWin.closed) { try { presenterWin.postMessage(msg, '*'); } catch (e) { /* janela fechada */ } }
    }
    function broadcast() {
      if (PREVIEW || cur < 0) return;
      var sl = slides[cur];
      send({ type: 'state', index: cur, step: step, steps: maxSteps[cur], total: N, id: sl.id, title: sl.dataset.title || '' });
    }
    function onCommand(d) {
      if (!d || !d.rf) return;
      if (d.mid) { if (seen.indexOf(d.mid) > -1) return; seen.push(d.mid); if (seen.length > 60) seen.shift(); }
      if (d.type === 'hello') { broadcast(); return; }
      if (d.type !== 'cmd') return;
      if (d.action === 'closephoto') { closeLightbox(); return; }
      if (d.action === 'photo') {
        var fig = slides[cur].querySelector('[data-full]');
        if (fig) { if (root.classList.contains('show-lightbox')) closeLightbox(); else openLightbox(fig); }
        return;
      }
      if (root.classList.contains('show-lightbox')) closeLightbox();
      root.classList.remove('show-overview', 'show-help');
      if (d.action === 'next') next();
      else if (d.action === 'prev') prev();
      else if (d.action === 'goto') {
        var to = clamp(d.index | 0, 0, N - 1), st = typeof d.step === 'number' ? clamp(d.step, 0, maxSteps[to]) : 0;
        if (to !== cur) go(to, st); else setStep(st);
      }
      else if (d.action === 'step') setStep(clamp(d.step | 0, 0, maxSteps[cur]));
      broadcast();
    }
    if (bc) bc.onmessage = function (e) { onCommand(e.data); };
    window.addEventListener('message', function (e) { if (presenterWin && e.source === presenterWin) onCommand(e.data); });

    var toastEl = document.querySelector('.toast'), toastT;
    function toast(html, ms) {
      if (!toastEl) return;
      toastEl.innerHTML = html;
      toastEl.classList.add('is-on');
      clearTimeout(toastT);
      toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, ms || 4000);
    }
    function presenterUrl() {
      return 'presenter.html#' + slides[cur].id + (step ? '/' + step : '');
    }
    function openPresenter() {
      /* celular e tablet: o roteiro abre nesta mesma aba (modo consulta) e volta para o mesmo slide e etapa */
      if (window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches) { location.href = presenterUrl(); return; }
      if (presenterWin && !presenterWin.closed) { try { presenterWin.focus(); } catch (e) { /* ignora */ } return; }
      try { presenterWin = window.open(presenterUrl(), 'rf-presenter', 'width=1360,height=860'); } catch (e) { presenterWin = null; }
      if (!presenterWin) {
        /* dentro de uma página que não pode abrir janelas (como o link do Claude), as abas se conectam sozinhas */
        var framed = true;
        try { framed = window.top !== window.self; } catch (e) { framed = true; }
        if (framed) toast('Esta página não pode abrir outra janela. Para usar com o projetor, abra <b>este mesmo link em outra aba ou janela</b> e, nela, toque no botão do apresentador: as duas se conectam sozinhas. <a href="' + presenterUrl() + '">Abrir o roteiro nesta aba</a>', 14000);
        else toast('O navegador bloqueou a nova janela. <a href="' + presenterUrl() + '" target="_blank" rel="noopener">Abrir o modo apresentador em outra aba</a> ou <a href="' + presenterUrl() + '">nesta aba</a>.', 9000);
      }
      else { toast('Modo apresentador aberto em outra janela: arraste-a para a tela do notebook.', 5000); setTimeout(broadcast, 900); }
    }
    Deck.openPresenter = openPresenter;
    if (!PREVIEW) { try { localStorage.setItem('rf-deck-url', JSON.stringify(location.href.split('#')[0])); } catch (e) { /* sem armazenamento */ } }

    /* prévia: mostra o slide e a etapa pedidos pela janela do apresentador */
    if (PREVIEW) {
      window.addEventListener('message', function (e) {
        var d = e.data || {};
        if (e.source !== window.parent || d.type !== 'rf-show' || typeof d.index !== 'number') return;
        var to = clamp(d.index, 0, N - 1);
        go(to, clamp(d.step | 0, 0, maxSteps[to]));
      });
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

})();
