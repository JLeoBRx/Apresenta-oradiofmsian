/* =====================================================================
   RÁDIO FM · MEC 2 — visualizações animadas
   - Ondas de rádio da capa e do fim (canvas)
   - Marcadores das fotos e linhas de ligação
   Cada visual roda apenas enquanto o slide está visível.
   ===================================================================== */
(function () {
  'use strict';

  var Deck = window.Deck;
  var TAU = Math.PI * 2;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || !!Deck.isPreview;

  /* ---------------- utilidades ---------------- */
  function rng(seed) {
    var s = seed >>> 0;
    return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  /* Canvas com densidade ajustada à escala do palco e à tela */
  function Surface(c) { this.c = c; this.ctx = c.getContext('2d'); this.w = 0; this.h = 0; this.k = 0; }
  Surface.prototype.fit = function () {
    var w = this.c.offsetWidth, h = this.c.offsetHeight;
    var k = Deck.isPrint ? 2 : Math.min(2, Math.max(1, (window.devicePixelRatio || 1) * (Deck.scale || 1)));
    k = Math.round(k * 4) / 4;
    if (w === this.w && h === this.h && k === this.k) return false;
    this.w = w; this.h = h; this.k = k;
    this.c.width = Math.max(1, Math.round(w * k));
    this.c.height = Math.max(1, Math.round(h * k));
    this.ctx.setTransform(k, 0, 0, k, 0, 0);
    return true;
  };

  /* ---------------- laço de animação único ---------------- */
  var running = [], raf = 0;
  function loop(now) {
    var t = now / 1000;
    running.slice().forEach(function (v) { v.frame(t - v.t0); });
    raf = running.length ? requestAnimationFrame(loop) : 0;
  }
  function run(v) {
    if (running.indexOf(v) < 0) { v.t0 = performance.now() / 1000; running.push(v); }
    if (!raf) raf = requestAnimationFrame(loop);
  }
  function halt(v) { var i = running.indexOf(v); if (i >= 0) running.splice(i, 1); }

  /* Liga um visual ao ciclo de vida do slide */
  function bind(slide, v) {
    var active = false;
    Deck.register(slide.id, {
      enter: function () {
        active = true;
        if (v.fit) v.fit();
        if (reduce) { if (v.still) v.still(); } else run(v);
      },
      leave: function () { halt(v); },
      hidden: function () { active = false; halt(v); if (v.reset) v.reset(); },
      print: function () { if (v.fit) v.fit(); if (v.still) v.still(); }
    });
    Deck.on('resize', function () {
      if (!active || !v.fit) return;
      if (v.fit() && (reduce || running.indexOf(v) < 0) && v.still) v.still();
    });
  }

  /* =================================================================
     1 · ONDAS DE RÁDIO (capa e fim)
     Duas camadas: trilhas e pegadas de componentes num canvas estático
     (desenhado uma vez) e, por cima, só o que se move (frentes de onda,
     brilho e pulsos). Assim cada quadro custa pouco, mesmo em celulares.
     ================================================================= */
  function Waves(canvas) {
    var S = new Surface(canvas);
    var base = document.createElement('canvas');
    base.className = 'fx fx-base';
    base.setAttribute('aria-hidden', 'true');
    canvas.parentNode.insertBefore(base, canvas);
    var B = new Surface(base);
    var cx = +canvas.dataset.cx, cy = +canvas.dataset.cy;
    var FIM = canvas.dataset.mode === 'fim';   /* slide final: ondas centradas, trilhas nas laterais */
    var R = rng(FIM ? 77 : 2026);
    var G = 24, traces = [], pulses = [];
    var ZONES = FIM ? [[48, 96, 456, 1000], [1464, 96, 1872, 1000]] : [[1220, 48, 1896, 1040]];

    function zoneOf(x, y) {
      for (var k = 0; k < ZONES.length; k++) { var Z = ZONES[k]; if (x >= Z[0] && x <= Z[2] && y >= Z[1] && y <= Z[3]) return k; }
      return -1;
    }
    function nearAntenna(x, y) {
      if (FIM) return false;
      var dx = x - cx, dy = y - cy;
      return (dx * dx + dy * dy < 150 * 150) || (Math.abs(dx) < 60 && y > cy && y < cy + 240);
    }

    (function generate() {
      var tries = 0, want = FIM ? 18 : 22;
      while (traces.length < want && tries++ < 2000) {
        var Z = ZONES[Math.floor(R() * ZONES.length)];
        var x = Math.round((Z[0] + R() * (Z[2] - Z[0])) / G) * G;
        var y = Math.round((Z[1] + R() * (Z[3] - Z[1])) / G) * G;
        var home = zoneOf(x, y);
        if (home < 0 || nearAntenna(x, y)) continue;
        var dir = Math.floor(R() * 8), pts = [[x, y]], ok = true, segs = 2 + Math.floor(R() * 3), len = 0;
        for (var s = 0; s < segs; s++) {
          var a = dir * Math.PI / 4, n = 2 + Math.floor(R() * 7);
          var dx = Math.round(Math.cos(a)), dy = Math.round(Math.sin(a));
          x += dx * n * G; y += dy * n * G;
          len += Math.hypot(dx * n * G, dy * n * G);
          if (zoneOf(x, y) !== home || nearAntenna(x, y)) { ok = false; break; }
          pts.push([x, y]);
          dir = (dir + (R() < 0.5 ? 1 : 7)) % 8;
        }
        if (ok && len > 120) traces.push({ pts: pts, len: len });
      }
      /* pulsos de sinal percorrendo as trilhas mais longas */
      traces.slice().sort(function (a, b) { return b.len - a.len; }).slice(0, FIM ? 4 : 6)
        .forEach(function (tr, i) { pulses.push({ tr: tr, off: i * 0.37, sp: 150 + 40 * (i % 3) }); });
    })();

    function pointAt(tr, d) {
      var p = tr.pts;
      for (var i = 1; i < p.length; i++) {
        var sl = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
        if (d <= sl) { var q = d / sl; return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * q, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * q]; }
        d -= sl;
      }
      return p[p.length - 1];
    }

    /* pegadas discretas de componentes (resistor, capacitor, TO-92, indutor) */
    function footprints(g) {
      g.lineWidth = 1.4;
      g.strokeStyle = 'rgba(130,170,232,.17)';
      g.fillStyle = 'rgba(130,170,232,.13)';
      function res(x, y) { g.fillRect(x - 30, y - 7, 10, 14); g.fillRect(x + 20, y - 7, 10, 14); g.strokeRect(x - 16, y - 6, 32, 12); }
      function cap(x, y) { g.fillRect(x - 15, y - 9, 8, 18); g.fillRect(x + 7, y - 9, 8, 18); g.beginPath(); g.moveTo(x - 3, y - 12); g.lineTo(x - 3, y + 12); g.moveTo(x + 3, y - 12); g.lineTo(x + 3, y + 12); g.stroke(); }
      function to92(x, y) {
        g.beginPath(); g.arc(x, y, 18, Math.PI * 1.05, Math.PI * 1.95); g.closePath(); g.stroke();
        for (var i = -1; i <= 1; i++) { g.beginPath(); g.arc(x + i * 12, y + 16, 4, 0, TAU); g.fill(); }
      }
      function coil(x, y) { g.beginPath(); for (var i = 0; i < 4; i++) g.arc(x + i * 14, y, 7, Math.PI, 0); g.stroke(); }
      res(1300, 192); cap(1812, 276); to92(1748, 900); coil(1290, 946); res(1710, 470);
    }

    function renderBase() {
      var g = B.ctx;
      g.clearRect(0, 0, B.w, B.h);
      g.lineCap = 'round'; g.lineJoin = 'round';
      traces.forEach(function (tr, i) {
        var a = 0.12 + (i % 3) * 0.035;
        g.strokeStyle = 'rgba(122,162,228,' + a + ')';
        g.fillStyle = 'rgba(122,162,228,' + (a + 0.06) + ')';
        g.lineWidth = 1.5;
        g.beginPath();
        tr.pts.forEach(function (p, j) { if (j) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
        g.stroke();
        var s = tr.pts[0], e = tr.pts[tr.pts.length - 1];
        g.fillRect(s[0] - 3.5, s[1] - 3.5, 7, 7);
        g.beginPath(); g.arc(e[0], e[1], 4.5, 0, TAU); g.stroke();
      });
      if (!FIM) footprints(g);
    }

    var P = FIM ? 1.6 : 1.15, L = FIM ? 9 : 7.4, RMAX = FIM ? 1300 : 1680, A = FIM ? 0.42 : 0.6, GLOW = FIM ? 460 : 320;
    function draw(t) {
      var g = S.ctx;
      g.clearRect(0, 0, S.w, S.h);

      /* brilho do ponto de emissão, limitado à área do próprio brilho */
      var pl = 0.78 + 0.22 * Math.sin(t * 2.3);
      var gr = g.createRadialGradient(cx, cy, 0, cx, cy, GLOW);
      gr.addColorStop(0, 'rgba(53,214,255,' + (FIM ? 0.15 : 0.2) * pl + ')');
      gr.addColorStop(1, 'rgba(53,214,255,0)');
      g.fillStyle = gr;
      g.fillRect(cx - GLOW, cy - GLOW, GLOW * 2, GLOW * 2);

      /* frentes de onda: velocidade constante, intensidade decrescente */
      var newest = Math.floor(t / P), oldest = newest - Math.ceil(L / P);
      for (var m = newest; m >= oldest; m--) {
        if (m < 0) break;
        var age = t - m * P;
        if (age < 0 || age > L) continue;
        var q = age / L, r = 12 + q * RMAX, a = Math.pow(1 - q, 1.6) * A * Math.min(1, age * 3);
        g.lineWidth = 1.6;
        g.strokeStyle = 'rgba(53,214,255,' + a + ')';
        g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
        if (r < 900) {                      /* anel tracejado só onde ainda é visível */
          g.lineWidth = 1;
          g.strokeStyle = 'rgba(93,141,255,' + a * 0.5 + ')';
          g.setLineDash([3, 10]);
          g.beginPath(); g.arc(cx, cy, r * 0.962, 0, TAU); g.stroke();
          g.setLineDash([]);
        }
      }

      /* pulsos percorrendo as trilhas */
      pulses.forEach(function (p) {
        var total = p.tr.len + 420;
        var d = ((t + p.off * 10) * p.sp) % total;
        if (d > p.tr.len) return;
        var pt = pointAt(p.tr, d);
        var rg = g.createRadialGradient(pt[0], pt[1], 0, pt[0], pt[1], 12);
        rg.addColorStop(0, 'rgba(147,235,255,.85)');
        rg.addColorStop(1, 'rgba(53,214,255,0)');
        g.fillStyle = rg;
        g.fillRect(pt[0] - 12, pt[1] - 12, 24, 24);
      });
    }

    return {
      fit: function () { S.fit(); if (B.fit()) renderBase(); },
      frame: function (t) { draw(t); },
      still: function () { draw(FIM ? 6.4 : 5.15); },
      reset: function () { S.ctx.clearRect(0, 0, S.w, S.h); }
    };
  }

  /* =================================================================
     3 · ELEMENTOS ESTÁTICOS GERADOS (ondas em ícones)
     ================================================================= */
  function wavePaths() {
    each(document.querySelectorAll('path[data-wave]'), function (p) {
      var type = p.getAttribute('data-wave'), pts = [], i, n, u;
      if (type === 'chirp') {
        n = 120; for (i = 0; i <= n; i++) { u = i / n; pts.push([4 + 40 * u, 24 - 9 * Math.sin(TAU * (1.2 * u + 2.3 * u * u))]); }
      } else if (type === 'audio') {
        n = 60; for (i = 0; i <= n; i++) { u = i / n; pts.push([90 * u, 12 - 8 * Math.sin(TAU * 1.5 * u)]); }
      } else if (type === 'fm') {
        n = 180; for (i = 0; i <= n; i++) { u = i / n; pts.push([90 * u, 12 - 8 * Math.sin(TAU * 7 * u + 3.2 * Math.sin(TAU * u))]); }
      } else return;
      p.setAttribute('d', 'M' + pts.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' L'));
    });
  }

  /* =================================================================
     5 · LINHA DE LIGAÇÃO ENTRE MARCADOR E TEXTO
     As coordenadas são medidas em relação ao próprio SVG da linha
     (que acompanha o slide), então a linha fica certa mesmo durante
     a entrada do slide e durante o zoom da foto.
     ================================================================= */
  function Leader(slide) {
    var svg = slide.querySelector('svg.leader');
    if (!svg) return null;
    var path = svg.querySelector('.ld-path'), end = svg.querySelector('.ld-end');
    var cur = null, raf = 0;
    function geom() {
      var o = svg.getBoundingClientRect(), k = o.width / 1920 || 1;
      var a = cur[0].getBoundingClientRect(), b = cur[1].getBoundingClientRect();
      var ax = (a.left + a.width / 2 - o.left) / k, ay = (a.top + a.height / 2 - o.top) / k, r = a.width / 2 / k + 6;
      var x2 = (b.left - o.left) / k - 10, y2 = (b.top + b.height / 2 - o.top) / k;
      var x1 = ax + r, y1 = ay, dx = Math.max(40, x2 - x1);
      path.setAttribute('d', 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
        'C' + (x1 + dx * 0.45).toFixed(1) + ' ' + y1.toFixed(1) + ' ' + (x2 - dx * 0.45).toFixed(1) + ' ' + y2.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1));
      end.setAttribute('cx', x2.toFixed(1)); end.setAttribute('cy', y2.toFixed(1));
    }
    return {
      show: function (pin, target) {
        var same = cur && cur[0] === pin && cur[1] === target;
        cur = [pin, target];
        geom();
        svg.classList.add('is-on');
        if (!same) { svg.classList.remove('is-draw'); void svg.getBoundingClientRect(); svg.classList.add('is-draw'); }
      },
      hide: function () { cur = null; cancelAnimationFrame(raf); svg.classList.remove('is-on', 'is-draw'); },
      /* continua medindo enquanto o slide entra ou a foto se aproxima */
      follow: function (ms) {
        var until = performance.now() + ms;
        cancelAnimationFrame(raf);
        (function f() { if (cur) geom(); if (cur && performance.now() < until) raf = requestAnimationFrame(f); })();
      }
    };
  }

  /* Marcadores da foto e itens da lista destacados juntos (data-pin) */
  function PinSync(slide, opts) {
    opts = opts || {};
    var L = Leader(slide), hot = null, sel = null;
    var all = slide.querySelectorAll('[data-pin]');
    function q(tag, n) { return slide.querySelector(tag + '[data-pin="' + n + '"]'); }
    function paint() {
      var mark = hot != null ? hot : sel;
      each(all, function (el) { el.classList.toggle('is-hot', mark != null && el.getAttribute('data-pin') === mark); });
      var act = opts.active ? opts.active() : null;
      var show = mark != null && (!opts.canLead || opts.canLead(mark)) ? mark : act;
      var pin = show != null && q('.pin', show), li = show != null && q('li', show);
      if (L) { if (pin && li) L.show(pin, li.querySelector('.n') || li); else L.hide(); }
    }
    each(all, function (el) {
      var n = el.getAttribute('data-pin');
      el.addEventListener('mouseenter', function () { hot = n; paint(); });
      el.addEventListener('mouseleave', function () { if (hot === n) hot = null; paint(); });
      if (el.tagName === 'BUTTON') {
        el.addEventListener('focus', function () { hot = n; paint(); });
        el.addEventListener('blur', function () { if (hot === n) hot = null; paint(); });
      }
      el.addEventListener('click', function (e) {
        e.stopPropagation();
        if (opts.onClick) opts.onClick(n); else { sel = sel === n ? null : n; paint(); }
        if (el.blur) el.blur();
      });
    });
    return {
      paint: paint, leader: L,
      reset: function () { hot = sel = null; each(all, function (el) { el.classList.remove('is-hot'); }); if (L) L.hide(); }
    };
  }

  /* =================================================================
     6 · MONTAGEM DOS SLIDES
     ================================================================= */
  wavePaths();

  each(document.querySelectorAll('canvas[data-fx="waves"]'), function (c) { bind(c.closest('.slide'), Waves(c)); });

  /* Esquema: números sobre a imagem e blocos da lista sincronizados com os passos */
  var s3 = document.getElementById('esquema');
  if (s3) {
    var items = s3.querySelectorAll('.s7-steps li'), spins = s3.querySelectorAll('.schem .pin');
    var peek = function (n) { if (n) s3.dataset.peek = n; else delete s3.dataset.peek; };
    var toggle = function (n) { Deck.setStep(s3, +s3.dataset.at === n ? 0 : n); };
    each(items, function (li) {
      var n = +li.getAttribute('data-s');
      li.querySelector('.st-head').addEventListener('click', function (e) { toggle(n); peek(0); e.currentTarget.blur(); });
      li.addEventListener('mouseenter', function () { peek(n); });
      li.addEventListener('mouseleave', function () { peek(0); });
    });
    each(spins, function (pin) {
      var n = +pin.getAttribute('data-s');
      pin.addEventListener('click', function (e) { e.stopPropagation(); toggle(n); peek(0); pin.blur(); });
      pin.addEventListener('mouseenter', function () { peek(n); });
      pin.addEventListener('mouseleave', function () { peek(0); });
    });
    Deck.register('esquema', {
      step: function (sl, st) {
        each(items, function (li) { li.classList.toggle('is-on', +li.getAttribute('data-s') === st); });
        each(spins, function (p) { p.classList.toggle('is-on', +p.getAttribute('data-s') === st); });
      },
      leave: function () { peek(0); },
      print: function () { each(items, function (li) { li.classList.add('is-on'); }); }
    });
  }

  /* Montagem: cada etapa aproxima a foto do ponto marcado e liga o número à explicação */
  var s4 = document.getElementById('montagem');
  if (s4) {
    var at4 = function () { return +s4.dataset.at || 0; };
    var sync4 = PinSync(s4, {
      active: function () { return at4() > 0 ? String(at4()) : null; },
      canLead: function (n) { return !at4() || +n === at4(); },
      onClick: function (n) { Deck.setStep(s4, at4() === +n ? 0 : +n); }
    });
    Deck.register('montagem', {
      step: function (sl, st) {
        each(s4.querySelectorAll('[data-pin]'), function (el) { el.classList.toggle('is-on', +el.getAttribute('data-pin') === st); });
        sync4.paint();
        if (sync4.leader) sync4.leader.follow(1500);
      },
      enter: function () { if (sync4.leader) sync4.leader.follow(1300); },
      leave: function () { sync4.reset(); },
      print: function () { each(s4.querySelectorAll('[data-pin]'), function (el) { el.classList.remove('is-on'); }); }
    });
  }

})();
