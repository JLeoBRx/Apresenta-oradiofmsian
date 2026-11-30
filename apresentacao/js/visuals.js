/* =====================================================================
   RÁDIO FM · MEC 2 — visualizações animadas
   - Ondas de RF da capa e do encerramento (canvas)
   - Osciloscópio didático de FM (canvas)
   - Fluxo do sinal na arquitetura do circuito
   - Dial de sintonia, receptores e contadores
   Cada visual roda apenas enquanto o slide está visível.
   ===================================================================== */
(function () {
  'use strict';

  var Deck = window.Deck;
  var TAU = Math.PI * 2;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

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
      hidden: function () { active = false; halt(v); if (v.reset) v.reset(); },
      print: function () { if (v.fit) v.fit(); if (v.still) v.still(); }
    });
    Deck.on('resize', function () {
      if (!active || !v.fit) return;
      if (v.fit() && (reduce || running.indexOf(v) < 0) && v.still) v.still();
    });
  }

  /* =================================================================
     1 · ONDAS DE RÁDIO (capa e encerramento)
     ================================================================= */
  function Waves(canvas) {
    var S = new Surface(canvas);
    var cx = +canvas.dataset.cx, cy = +canvas.dataset.cy;
    var closing = canvas.dataset.mode === 'closing';
    var R = rng(closing ? 77 : 2026);
    var layer = document.createElement('canvas'), lg = layer.getContext('2d');
    var G = 24, traces = [], pulses = [];

    var zones = closing
      ? [[0, 600, 300, 1080], [1620, 600, 1920, 1080]]
      : [[1220, 48, 1896, 1040]];

    function inZone(x, y) {
      for (var i = 0; i < zones.length; i++) {
        var z = zones[i];
        if (x >= z[0] && x <= z[2] && y >= z[1] && y <= z[3]) return true;
      }
      return false;
    }
    function nearAntenna(x, y) {
      if (closing) return false;
      var dx = x - cx, dy = y - cy;
      return (dx * dx + dy * dy < 150 * 150) || (Math.abs(dx) < 60 && y > cy && y < cy + 240);
    }

    (function generate() {
      var count = closing ? 12 : 22, tries = 0;
      while (traces.length < count && tries++ < 2000) {
        var z = zones[Math.floor(R() * zones.length)];
        var x = Math.round((z[0] + R() * (z[2] - z[0])) / G) * G;
        var y = Math.round((z[1] + R() * (z[3] - z[1])) / G) * G;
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
      /* alguns pulsos de sinal percorrendo as trilhas mais longas */
      traces.slice().sort(function (a, b) { return b.len - a.len; })
        .slice(0, closing ? 3 : 6)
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

    function renderLayer() {
      layer.width = S.c.width; layer.height = S.c.height;
      lg.setTransform(S.k, 0, 0, S.k, 0, 0);
      lg.clearRect(0, 0, S.w, S.h);
      lg.lineCap = 'round'; lg.lineJoin = 'round';
      traces.forEach(function (tr, i) {
        var a = closing ? 0.10 : 0.12 + (i % 3) * 0.035;
        lg.strokeStyle = 'rgba(122,162,228,' + a + ')';
        lg.fillStyle = 'rgba(122,162,228,' + (a + 0.06) + ')';
        lg.lineWidth = 1.5;
        lg.beginPath();
        tr.pts.forEach(function (p, j) { if (j) lg.lineTo(p[0], p[1]); else lg.moveTo(p[0], p[1]); });
        lg.stroke();
        var s = tr.pts[0], e = tr.pts[tr.pts.length - 1];
        lg.fillRect(s[0] - 3.5, s[1] - 3.5, 7, 7);
        lg.beginPath(); lg.arc(e[0], e[1], 4.5, 0, TAU); lg.stroke();
      });
      if (!closing) footprints(lg);
    }

    function draw(t, intro) {
      var g = S.ctx, w = S.w, h = S.h;
      g.clearRect(0, 0, w, h);

      g.globalAlpha = intro;
      g.drawImage(layer, 0, 0, w, h);
      g.globalAlpha = 1;

      /* brilho do ponto de emissão */
      var pl = 0.78 + 0.22 * Math.sin(t * 2.3);
      var gr = g.createRadialGradient(cx, cy, 0, cx, cy, closing ? 560 : 320);
      gr.addColorStop(0, 'rgba(53,214,255,' + (closing ? 0.14 : 0.2) * pl * intro + ')');
      gr.addColorStop(1, 'rgba(53,214,255,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);

      /* frentes de onda: velocidade constante, intensidade decrescente */
      var P = closing ? 1.7 : 1.15, L = closing ? 9.5 : 7.4, Rmax = closing ? 1500 : 1680, A = closing ? 0.36 : 0.6;
      var newest = Math.floor(t / P), oldest = newest - Math.ceil(L / P);
      for (var m = newest; m >= oldest; m--) {
        if (m < 0) break;
        var age = t - m * P;
        if (age < 0 || age > L) continue;
        var q = age / L, r = 12 + q * Rmax, a = Math.pow(1 - q, 1.6) * A * Math.min(1, age * 3);
        g.lineWidth = 1.6;
        g.strokeStyle = 'rgba(53,214,255,' + a + ')';
        g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
        g.lineWidth = 1;
        g.strokeStyle = 'rgba(93,141,255,' + a * 0.5 + ')';
        g.setLineDash([3, 10]);
        g.beginPath(); g.arc(cx, cy, r * 0.962, 0, TAU); g.stroke();
        g.setLineDash([]);
      }

      /* pulsos percorrendo as trilhas */
      pulses.forEach(function (p) {
        var total = p.tr.len + 420;
        var d = ((t + p.off * 10) * p.sp) % total;
        if (d > p.tr.len) return;
        var pt = pointAt(p.tr, d), al = intro * (closing ? 0.5 : 0.85);
        var rg = g.createRadialGradient(pt[0], pt[1], 0, pt[0], pt[1], 12);
        rg.addColorStop(0, 'rgba(147,235,255,' + al + ')');
        rg.addColorStop(1, 'rgba(53,214,255,0)');
        g.fillStyle = rg;
        g.fillRect(pt[0] - 12, pt[1] - 12, 24, 24);
      });
    }

    return {
      fit: function () { if (S.fit()) renderLayer(); },
      frame: function (t) { draw(t, Math.min(1, t / (closing ? 1.2 : 1.6))); },
      still: function () { draw(closing ? 7.3 : 5.15, 1); },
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

    function trace(g, lane, fn, amp, tau, L, span) {
      var yc = lane * LANE + LANE / 2 + 14, n = Math.ceil(span * 1.6);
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
      g.lineWidth = 1.6; g.strokeStyle = 'rgba(182,206,240,.6)';
      trace(g, 1, function (u) { return Math.sin(TAU * FC * u); }, 38, tau, L, span); g.stroke();
      /* 03 portadora modulada */
      g.save();
      g.shadowColor = 'rgba(53,214,255,.85)'; g.shadowBlur = 10;
      g.lineWidth = 2.1; g.strokeStyle = '#35d6ff';
      trace(g, 2, function (u) { return Math.sin(TAU * FC * u + (DF / FMOD) * Math.sin(TAU * FMOD * u)); }, 40, tau, L, span); g.stroke();
      g.restore();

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
     3 · FLUXO DO SINAL (arquitetura)
     ================================================================= */
  function Flow(el) {
    var nodes = el.querySelectorAll('.flow-nodes li');
    var glyphs = el.querySelectorAll('.flow-links .glyph');
    var pulse = el.querySelector('.pulse');
    var STEP = 285.333, TRACK = STEP * 5, PER = 7.4, DELAY = 1.3;

    function paint(x, hold) {
      each(nodes, function (n, i) {
        var on = Math.abs(x - i * STEP) < 84 || (hold && i === 5);
        n.classList.toggle('on', on && i < 4);
        n.classList.toggle('exp', on && i >= 4);
      });
      each(glyphs, function (gl, k) { gl.classList.toggle('on', x > k * STEP + 60 && x < (k + 1) * STEP - 60); });
    }

    return {
      frame: function (t) {
        var tt = t - DELAY;
        if (tt < 0) { el.classList.remove('is-running'); return; }
        el.classList.add('is-running');
        var ph = (tt % PER) / PER, tr = Math.min(1, ph / 0.8), x = tr * TRACK;
        pulse.style.transform = 'translateX(' + x + 'px)';
        /* após a antena o pulso esmaece: trecho previsto, não confirmado */
        var op = x > STEP * 3 ? 1 - 0.55 * Math.min(1, (x - STEP * 3) / (STEP * 2)) : 1;
        if (ph > 0.9) op *= Math.max(0, 1 - (ph - 0.9) / 0.1);
        pulse.style.opacity = op;
        paint(x, tr >= 1 && ph < 0.97);
      },
      still: function () { each(glyphs, function (gl) { gl.classList.add('on'); }); },
      reset: function () {
        el.classList.remove('is-running');
        pulse.style.transform = ''; pulse.style.opacity = '';
        each(nodes, function (n) { n.classList.remove('on', 'exp'); });
        each(glyphs, function (gl) { gl.classList.remove('on'); });
      }
    };
  }

  /* =================================================================
     4 · ELEMENTOS ESTÁTICOS GERADOS (ondas em ícones, dial, receptores)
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

  function dialTicks(slide) {
    var g = slide.querySelector('.dial .ticks');
    if (!g) return;
    var s = '';
    for (var mhz = 88; mhz <= 108; mhz++) {
      var x = 60 + (mhz - 88) * 37, mj = mhz % 2 === 0;
      s += '<line class="tick' + (mj ? ' mj' : '') + '" x1="' + x + '" y1="182" x2="' + x + '" y2="' + (mj ? 140 : 158) + '"/>';
      if ((mhz - 88) % 4 === 0) s += '<text class="tlabel" x="' + x + '" y="118">' + mhz + '</text>';
    }
    g.innerHTML = s;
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
     5 · MONTAGEM
     ================================================================= */
  wavePaths();

  each(document.querySelectorAll('canvas[data-fx="waves"]'), function (c) { bind(c.closest('.slide'), Waves(c)); });

  var s4 = document.getElementById('fm');
  if (s4) bind(s4, FMScope(s4.querySelector('canvas[data-fx="fm"]'), s4));

  var s5 = document.getElementById('arquitetura');
  if (s5) bind(s5, Flow(s5.querySelector('.flow')));

  var s11 = document.getElementById('testes');
  if (s11) dialTicks(s11);

  var s12 = document.getElementById('resultados');
  if (s12) {
    receivers(s12);
    var cnt = s12.querySelector('[data-count]');
    if (cnt) bind(s12, Counter(cnt));
  }

  /* Esquema: blocos clicáveis sincronizados com os passos */
  var s7 = document.getElementById('esquema');
  if (s7) {
    var items = s7.querySelectorAll('.s7-steps li');
    each(s7.querySelectorAll('.st-head'), function (b) {
      b.addEventListener('click', function () {
        var n = +b.parentNode.getAttribute('data-s');
        Deck.setStep(s7, +s7.dataset.at === n ? 0 : n);
        b.blur();
      });
    });
    Deck.register('esquema', {
      step: function (sl, s) { each(items, function (li) { li.classList.toggle('is-on', +li.getAttribute('data-s') === s); }); },
      print: function () { each(items, function (li) { li.classList.add('is-on'); }); }
    });
  }

  /* Montagem física: legenda e marcadores destacados juntos */
  var s9 = document.getElementById('montagem');
  if (s9) {
    var hot = function (n, on) { each(s9.querySelectorAll('[data-pin="' + n + '"]'), function (el) { el.classList.toggle('is-hot', on); }); };
    each(s9.querySelectorAll('[data-pin]'), function (el) {
      el.addEventListener('mouseenter', function () { hot(el.getAttribute('data-pin'), true); });
      el.addEventListener('mouseleave', function () { hot(el.getAttribute('data-pin'), false); });
      if (el.tagName === 'BUTTON') el.addEventListener('click', function () { el.blur(); });
    });
  }
})();
