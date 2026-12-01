/* =====================================================================
   RÁDIO FM · MEC 2 — visualizações animadas
   - Ondas de RF da capa (canvas)
   - Osciloscópio didático de FM (canvas)
   - Receptores e contador dos resultados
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
  function num(v, d) { return Math.abs(v).toFixed(d).replace('.', ','); }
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
     1 · ONDAS DE RÁDIO (capa)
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
    var R = rng(2026);
    var G = 24, traces = [], pulses = [];
    var Z = [1220, 48, 1896, 1040];

    function inZone(x, y) { return x >= Z[0] && x <= Z[2] && y >= Z[1] && y <= Z[3]; }
    function nearAntenna(x, y) {
      var dx = x - cx, dy = y - cy;
      return (dx * dx + dy * dy < 150 * 150) || (Math.abs(dx) < 60 && y > cy && y < cy + 240);
    }

    (function generate() {
      var tries = 0;
      while (traces.length < 22 && tries++ < 2000) {
        var x = Math.round((Z[0] + R() * (Z[2] - Z[0])) / G) * G;
        var y = Math.round((Z[1] + R() * (Z[3] - Z[1])) / G) * G;
        if (!inZone(x, y) || nearAntenna(x, y)) continue;
        var dir = Math.floor(R() * 8), pts = [[x, y]], ok = true, segs = 2 + Math.floor(R() * 3), len = 0;
        for (var s = 0; s < segs; s++) {
          var a = dir * Math.PI / 4, n = 2 + Math.floor(R() * 7);
          var dx = Math.round(Math.cos(a)), dy = Math.round(Math.sin(a));
          x += dx * n * G; y += dy * n * G;
          len += Math.hypot(dx * n * G, dy * n * G);
          if (!inZone(x, y) || nearAntenna(x, y)) { ok = false; break; }
          pts.push([x, y]);
          dir = (dir + (R() < 0.5 ? 1 : 7)) % 8;
        }
        if (ok && len > 120) traces.push({ pts: pts, len: len });
      }
      /* pulsos de sinal percorrendo as trilhas mais longas */
      traces.slice().sort(function (a, b) { return b.len - a.len; }).slice(0, 6)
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
      footprints(g);
    }

    var P = 1.15, L = 7.4, RMAX = 1680, A = 0.6;
    function draw(t) {
      var g = S.ctx;
      g.clearRect(0, 0, S.w, S.h);

      /* brilho do ponto de emissão, limitado à área do próprio brilho */
      var pl = 0.78 + 0.22 * Math.sin(t * 2.3);
      var gr = g.createRadialGradient(cx, cy, 0, cx, cy, 320);
      gr.addColorStop(0, 'rgba(53,214,255,' + 0.2 * pl + ')');
      gr.addColorStop(1, 'rgba(53,214,255,0)');
      g.fillStyle = gr;
      g.fillRect(cx - 320, cy - 320, 640, 640);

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
      still: function () { draw(5.15); },
      reset: function () { S.ctx.clearRect(0, 0, S.w, S.h); }
    };
  }

  /* =================================================================
     2 · OSCILOSCÓPIO DIDÁTICO DE FM
     f(t) = fc + Δf·m(t); m(t) = cos(2π fm t)
     s(t) = sen(2π fc t + (Δf/fm)·sen(2π fm t))
     Valores fora de escala, escolhidos apenas para tornar a variação visível.
     ================================================================= */
  function FMScope(canvas, slide) {
    var S = new Surface(canvas);
    var FC = 26, FMOD = 1.25, DF = 9, CUR = 0.64, SPEED = 0.07, LANE = 140, PADL = 30, PADR = 30;
    var ro = {
      m: slide.querySelector('[data-ro="m"]'),
      f: slide.querySelector('[data-ro="f"]'),
      txt: slide.querySelector('[data-ro="txt"]')
    };
    var lastRo = -1, lastState = '';

    /* n: pontos por curva (curvas lentas precisam de poucos; a portadora, de mais) */
    function trace(g, lane, fn, amp, tau, L, span, n) {
      var yc = lane * LANE + LANE / 2 + 14;
      n = n || 180;
      g.beginPath();
      for (var i = 0; i <= n; i++) {
        var x = L + span * i / n, u = (x - L) / span + tau, y = yc - amp * fn(u);
        if (i) g.lineTo(x, y); else g.moveTo(x, y);
      }
      return yc;
    }

    function draw(tau, t) {
      var g = S.ctx, w = S.w, h = S.h, L = PADL, span = w - PADL - PADR;
      g.clearRect(0, 0, w, h);
      g.lineCap = 'round'; g.lineJoin = 'round';

      /* divisórias e linhas de zero */
      g.lineWidth = 1;
      g.strokeStyle = 'rgba(148,178,226,.13)';
      g.setLineDash([4, 6]);
      for (var i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, i * LANE + 0.5); g.lineTo(w, i * LANE + 0.5); g.stroke(); }
      g.setLineDash([]);
      g.strokeStyle = 'rgba(148,178,226,.08)';
      for (i = 0; i < 3; i++) { var yz = i * LANE + LANE / 2 + 14; g.beginPath(); g.moveTo(L, yz); g.lineTo(L + span, yz); g.stroke(); }

      /* 01 áudio */
      g.lineWidth = 2.6; g.strokeStyle = 'rgba(242,246,252,.95)';
      var y0 = trace(g, 0, function (u) { return Math.cos(TAU * FMOD * u); }, 40, tau, L, span); g.stroke();
      /* 02 portadora */
      var nc = Math.ceil(span * 0.8);
      g.lineWidth = 1.6; g.strokeStyle = 'rgba(182,206,240,.6)';
      trace(g, 1, function (u) { return Math.sin(TAU * FC * u); }, 38, tau, L, span, nc); g.stroke();
      /* 03 portadora modulada: brilho feito com um traço largo e translúcido (sem shadowBlur, que é caro) */
      trace(g, 2, function (u) { return Math.sin(TAU * FC * u + (DF / FMOD) * Math.sin(TAU * FMOD * u)); }, 40, tau, L, span, nc);
      g.lineWidth = 8; g.strokeStyle = 'rgba(53,214,255,.13)'; g.stroke();
      g.lineWidth = 2.1; g.strokeStyle = '#35d6ff'; g.stroke();

      /* 04 frequência instantânea */
      var y3 = 3 * LANE + LANE / 2 + 14, A3 = 40;
      g.setLineDash([6, 6]); g.lineWidth = 1.2; g.strokeStyle = 'rgba(182,206,240,.45)';
      g.beginPath(); g.moveTo(L, y3); g.lineTo(L + span - 70, y3); g.stroke(); g.setLineDash([]);
      var grd = g.createLinearGradient(0, y3 - A3, 0, y3 + A3);
      grd.addColorStop(0, 'rgba(53,214,255,.26)'); grd.addColorStop(0.5, 'rgba(53,214,255,0)'); grd.addColorStop(1, 'rgba(47,107,255,.26)');
      trace(g, 3, function (u) { return Math.cos(TAU * FMOD * u); }, A3, tau, L, span - 70);
      g.lineTo(L + span - 70, y3); g.lineTo(L, y3); g.closePath();
      g.fillStyle = grd; g.fill();
      g.lineWidth = 2.6; g.strokeStyle = '#5d8dff';
      trace(g, 3, function (u) { return Math.cos(TAU * FMOD * u); }, A3, tau, L, span - 70); g.stroke();

      /* rótulos fc e Δf */
      var xr = L + span - 52;
      g.font = '500 15px "JetBrains Mono", Consolas, monospace';
      g.fillStyle = 'rgba(182,206,240,.85)';
      g.textBaseline = 'middle';
      g.fillText('fc', xr + 8, y3);
      g.strokeStyle = 'rgba(147,235,255,.8)'; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(xr - 8, y3); g.lineTo(xr - 8, y3 - A3); g.moveTo(xr - 13, y3 - A3); g.lineTo(xr - 3, y3 - A3); g.stroke();
      g.fillStyle = 'rgba(147,235,255,.95)';
      g.fillText('Δf', xr + 8, y3 - A3 + 2);

      /* cursor de leitura */
      var xc = L + CUR * span, mc = Math.cos(TAU * FMOD * (CUR + tau));
      g.strokeStyle = 'rgba(53,214,255,.55)'; g.lineWidth = 1.3; g.setLineDash([3, 5]);
      g.beginPath(); g.moveTo(xc, 10); g.lineTo(xc, h - 10); g.stroke(); g.setLineDash([]);
      [[y0 - 40 * mc], [y3 - A3 * mc]].forEach(function (p) {
        g.beginPath(); g.arc(xc, p[0], 9, 0, TAU); g.fillStyle = 'rgba(53,214,255,.22)'; g.fill();
        g.beginPath(); g.arc(xc, p[0], 4.5, 0, TAU); g.fillStyle = '#fff'; g.fill();
      });

      /* leitura textual (atualizada ~8 vezes por segundo) */
      if (t == null || t - lastRo > 0.12) {
        lastRo = t == null ? -1 : t;
        if (ro.m) ro.m.textContent = (mc < -0.005 ? '−' : '+') + num(mc, 2);
        if (ro.f) ro.f.innerHTML = 'f<sub>c</sub> ' + (mc < -0.005 ? '− ' : '+ ') + num(mc, 2) + '·Δf';
        var st = mc > 0.2 ? 'p' : (mc < -0.2 ? 'n' : 'z');
        if (ro.txt && st !== lastState) {
          lastState = st;
          ro.txt.innerHTML = st === 'p' ? 'Áudio positivo: frequência acima de f<sub>c</sub> — ciclos mais próximos.'
            : st === 'n' ? 'Áudio negativo: frequência abaixo de f<sub>c</sub> — ciclos mais espaçados.'
            : 'Áudio próximo de zero: frequência próxima de f<sub>c</sub>.';
        }
      }
    }

    return {
      fit: function () { S.fit(); },
      frame: function (t) { draw(0.1 + t * SPEED, t); },
      still: function () { lastState = ''; draw(0.2174, null); },
      reset: function () { lastState = ''; }
    };
  }

  /* =================================================================
     3 · ELEMENTOS ESTÁTICOS GERADOS (ondas em ícones, receptores)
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

  function receivers(slide) {
    var grid = slide.querySelector('.rx-grid'), tpl = slide.querySelector('#rx-tpl');
    if (!grid || !tpl) return;
    for (var i = 0; i < 10; i++) {
      var node = tpl.content.firstElementChild.cloneNode(true);
      node.style.setProperty('--i', i);
      node.querySelector('.rx-id').textContent = 'RX ' + (i < 9 ? '0' : '') + (i + 1);
      grid.appendChild(node);
    }
  }

  function Counter(el) {
    var target = +el.getAttribute('data-count');
    var v = {
      frame: function (t) {
        var n = Math.max(1, Math.min(target, Math.floor((t - 0.5) / 0.09) + 1));
        if (el._n !== n) { el.textContent = n; el._n = n; }
        if (n >= target) halt(v);
      },
      still: function () { el.textContent = target; el._n = target; },
      reset: function () { el.textContent = target; el._n = target; }
    };
    return v;
  }

  /* =================================================================
     4 · CADEIA DO SINAL (slide 2)
     Um pulso percorre a cadeia e acende cada etapa; a linha do
     osciloscópio ligada à etapa acende junto. Passar o mouse, focar
     ou tocar numa etapa destaca a etapa e a linha correspondente.
     ================================================================= */
  function Chain(slide) {
    var wrap = slide.querySelector('.p2-chain');
    if (!wrap) return null;
    var lis = wrap.querySelectorAll('.chain li'), pulse = wrap.querySelector('.chain-pulso');
    var bands = slide.querySelectorAll('.lane-bands i'), labels = slide.querySelectorAll('.lane-labels span');
    var xs = [], hot = -1, sel = -1, pass = -1;
    var DELAY = 1.3, TRAVEL = 4.8, PERIOD = 6.6;

    function measure() { xs = []; each(lis, function (li) { xs.push(li.offsetLeft + li.offsetWidth / 2); }); }
    function lanesOf(i) { return i < 0 ? [] : (lis[i].getAttribute('data-lanes') || '').split(' ').map(Number); }
    function paint() {
      var focus = hot >= 0 ? hot : sel >= 0 ? sel : pass, ln = lanesOf(focus);
      each(lis, function (li, i) {
        li.classList.toggle('is-hot', i === hot || i === sel);
        li.classList.toggle('is-pass', i === pass && hot < 0 && sel < 0);
      });
      each(bands, function (b, i) { b.classList.toggle('is-hot', ln.indexOf(i) >= 0); });
      each(labels, function (l, i) { l.classList.toggle('is-hot', ln.indexOf(i) >= 0); });
    }
    each(lis, function (li, i) {
      li.addEventListener('mouseenter', function () { hot = i; paint(); });
      li.addEventListener('mouseleave', function () { if (hot === i) hot = -1; paint(); });
      li.addEventListener('focus', function () { hot = i; paint(); });
      li.addEventListener('blur', function () { if (hot === i) hot = -1; paint(); });
      li.addEventListener('click', function () { sel = sel === i ? -1 : i; paint(); });
    });

    return {
      fit: measure,
      frame: function (t) {
        if (!xs.length) measure();
        var tt = t - DELAY;
        if (tt < 0) { pulse.style.opacity = 0; return; }
        var ph = tt % PERIOD, q = Math.min(1, ph / TRAVEL);
        var x = xs[0] + (xs[xs.length - 1] - xs[0]) * q;
        var op = Math.min(1, ph / 0.25);
        /* depois da antena o pulso esmaece: trecho previsto, não confirmado nos testes */
        if (x > xs[3]) op *= 1 - 0.55 * Math.min(1, (x - xs[3]) / (xs[5] - xs[3]));
        if (ph > TRAVEL) op *= Math.max(0, 1 - (ph - TRAVEL) / 0.45);
        pulse.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
        pulse.style.opacity = op.toFixed(3);
        var np = -1;
        if (ph < TRAVEL + 0.2) for (var k = 0; k < xs.length; k++) if (Math.abs(x - xs[k]) < 70) np = k;
        if (np !== pass) { pass = np; paint(); }
      },
      still: function () { pass = -1; paint(); pulse.style.opacity = 0; },
      reset: function () { pass = hot = sel = -1; paint(); pulse.style.opacity = 0; pulse.style.transform = ''; }
    };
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

  var s2 = document.getElementById('fm');
  if (s2) {
    bind(s2, FMScope(s2.querySelector('canvas[data-fx="fm"]'), s2));
    var chain = Chain(s2);
    if (chain) bind(s2, chain);
  }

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

  /* Resultados: contador, receptores e pontos a examinar na foto da placa */
  var s5 = document.getElementById('resultados');
  if (s5) {
    receivers(s5);
    var cnt = s5.querySelector('[data-count]');
    if (cnt) bind(s5, Counter(cnt));
    var sync5 = PinSync(s5, {});
    Deck.register('resultados', { leave: function () { sync5.reset(); } });
  }
})();
