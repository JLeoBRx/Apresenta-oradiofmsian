/* =====================================================================
   Transmissor de Rádio FM Caseiro · IFSP — comportamento do site
   1. Revelação ao rolar, menu ativo, progresso e botão de topo
   2. Animações: ondas da abertura e gráfico de FM (canvas)
   3. Interações: arquitetura, mapa do circuito, rádio, espectro e LC
   4. Modo Apresentação (tela cheia, setas, uma seção por vez)
   Sem bibliotecas externas.
   ===================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduz = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var secoes = $$('main .sec');
  var links = $$('.menu a');
  var topo = $('.topo');
  var barra = $('.progresso i');
  var apresentando = false;
  var atual = 0;
  var TAU = Math.PI * 2;
  var num = function (v, d) { return v.toFixed(d).replace('.', ','); };

  /* ---------- 1. Revelação ao rolar ---------- */
  secoes.forEach(function (s) {
    $$('[data-reveal]', s).forEach(function (el, i) { el.style.setProperty('--i', Math.min(i, 12)); });
  });
  var alvosRevelar = $$('[data-reveal]').concat($$('.linha-tempo'));
  if ('IntersectionObserver' in window) {
    var ioRevelar = new IntersectionObserver(function (entradas) {
      if (apresentando) return;
      var j = 0;
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.style.setProperty('--j', j++);
        e.target.classList.add('visivel');
        ioRevelar.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    alvosRevelar.forEach(function (el) { ioRevelar.observe(el); });

    /* seção ativa no menu */
    var ioMenu = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting || apresentando) return;
        marcarSecao(secoes.indexOf(e.target));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secoes.forEach(function (s) { ioMenu.observe(s); });
  } else {
    alvosRevelar.forEach(function (el) { el.classList.add('visivel'); });
  }

  function marcarSecao(i) {
    if (i < 0) return;
    atual = i;
    var id = secoes[i].id;
    links.forEach(function (a) { a.classList.toggle('ativo', a.getAttribute('href') === '#' + id); });
  }

  /* progresso e botão de topo */
  var agendado = false;
  function aoRolar() {
    agendado = false;
    if (apresentando) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    barra.style.setProperty('--p', max > 0 ? Math.min(1, window.scrollY / max) : 0);
    root.classList.toggle('mostrar-topo', window.scrollY > window.innerHeight * 0.8);
  }
  window.addEventListener('scroll', function () { if (!agendado) { agendado = true; requestAnimationFrame(aoRolar); } }, { passive: true });
  aoRolar();

  /* menu no celular */
  var btnMenu = $('[data-acao="menu"]');
  btnMenu.addEventListener('click', function () {
    var aberto = root.classList.toggle('menu-aberto');
    btnMenu.setAttribute('aria-expanded', aberto ? 'true' : 'false');
  });
  links.forEach(function (a) { a.addEventListener('click', function () { root.classList.remove('menu-aberto'); btnMenu.setAttribute('aria-expanded', 'false'); }); });

  $('[data-acao="topo"]').addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduz ? 'auto' : 'smooth' }); });

  /* tela cheia */
  function telaCheia(ligar) {
    var d = document, ativa = d.fullscreenElement || d.webkitFullscreenElement;
    if (ligar === undefined) ligar = !ativa;
    try {
      if (ligar && !ativa) { var r = (root.requestFullscreen || root.webkitRequestFullscreen).call(root); if (r && r.catch) r.catch(function () {}); }
      if (!ligar && ativa) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); }
    } catch (e) { /* tela cheia indisponível */ }
  }
  $('[data-acao="tela-cheia"]').addEventListener('click', function () { telaCheia(); });

  /* executa animações de canvas só quando visíveis */
  function quandoVisivel(el, ligar, desligar) {
    if (!('IntersectionObserver' in window)) { ligar(); return; }
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) ligar(); else desligar(); });
    }, { threshold: 0.02 }).observe(el);
  }
  function ajustarCanvas(c) {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = c.clientWidth, h = c.clientHeight;
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    }
    var ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }

  /* ---------- 2a. Abertura: ondas, linhas de frequência e trilhas ---------- */
  (function () {
    var c = $('.hero-fx');
    if (!c) return;
    var raf = 0, t0 = 0, trilhas = [], dim = null;
    function aleatorio(semente) { return function () { semente = (semente * 16807) % 2147483647; return semente / 2147483647; }; }
    function gerar() {
      dim = ajustarCanvas(c);
      var R = aleatorio(4721), G = 32, w = dim.w, h = dim.h;
      trilhas = [];
      for (var n = 0; n < 18; n++) {
        var x = Math.round((w * 0.55 + R() * w * 0.45) / G) * G, y = Math.round((R() * h) / G) * G, pts = [[x, y]], dir = Math.floor(R() * 4);
        for (var k = 0; k < 3; k++) {
          var passo = G * (2 + Math.floor(R() * 5)), dx = [1, 0, -1, 0][dir], dy = [0, 1, 0, -1][dir];
          x += dx * passo; y += dy * passo; pts.push([x, y]);
          dir = (dir + (R() < 0.5 ? 1 : 3)) % 4;
        }
        trilhas.push(pts);
      }
    }
    function quadro(t) {
      var g = dim.ctx, w = dim.w, h = dim.h;
      var estreito = w < 760, cx = estreito ? w * 0.92 : w * 0.76, cy = estreito ? 92 : h * 0.48;
      g.clearRect(0, 0, w, h);
      /* grade */
      g.strokeStyle = 'rgba(130,255,185,0.05)'; g.lineWidth = 1;
      g.beginPath();
      for (var x = 0; x < w; x += 64) { g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, h); }
      for (var y = 0; y < h; y += 64) { g.moveTo(0, y + 0.5); g.lineTo(w, y + 0.5); }
      g.stroke();
      /* trilhas de circuito */
      g.strokeStyle = 'rgba(93,255,159,0.13)'; g.lineWidth = 1.5;
      trilhas.forEach(function (p) {
        g.beginPath(); p.forEach(function (q, i) { if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.stroke();
        var f = p[p.length - 1]; g.beginPath(); g.arc(f[0], f[1], 3.5, 0, TAU); g.stroke();
      });
      /* ondas eletromagnéticas a partir da antena */
      var periodo = 1.3, vida = 7;
      for (var m = Math.floor(t / periodo); m >= 0 && t - m * periodo < vida; m--) {
        var idade = t - m * periodo, q = idade / vida, raio = 10 + q * Math.max(w, h) * 0.9;
        g.strokeStyle = 'rgba(93,255,159,' + (Math.pow(1 - q, 1.6) * 0.55) + ')';
        g.lineWidth = 1.6; g.beginPath(); g.arc(cx, cy, raio, 0, TAU); g.stroke();
      }
      /* brilho e antena */
      var brilho = g.createRadialGradient(cx, cy, 0, cx, cy, 160);
      brilho.addColorStop(0, 'rgba(93,255,159,0.25)'); brilho.addColorStop(1, 'rgba(93,255,159,0)');
      g.fillStyle = brilho; g.fillRect(cx - 160, cy - 160, 320, 320);
      if (!estreito) { /* no celular o mastro cruzaria o título */
        g.strokeStyle = 'rgba(220,240,230,0.7)'; g.lineWidth = 2.5;
        g.beginPath(); g.moveTo(cx, cy + 6); g.lineTo(cx, cy + 110); g.moveTo(cx - 16, cy + 110); g.lineTo(cx + 16, cy + 110); g.stroke();
      }
      g.fillStyle = '#eafff2'; g.beginPath(); g.arc(cx, cy, 5, 0, TAU); g.fill();
      /* linhas de frequência na base */
      [[0.84, 9, 'rgba(93,255,159,0.28)'], [0.9, 16, 'rgba(31,209,122,0.18)']].forEach(function (cfg, k) {
        var base = h * cfg[0];
        g.strokeStyle = cfg[2]; g.lineWidth = 1.4; g.beginPath();
        for (var px = 0; px <= w; px += 3) {
          var u = px / w + t * 0.04 * (k + 1), y2 = base - 14 * Math.sin(TAU * (cfg[1] * u + 2.2 * Math.sin(TAU * 0.9 * u)));
          if (px) g.lineTo(px, y2); else g.moveTo(px, y2);
        }
        g.stroke();
      });
    }
    function laco(agora) { quadro((agora - t0) / 1000); raf = requestAnimationFrame(laco); }
    function ligar() { if (raf) return; gerar(); if (reduz) { quadro(4); return; } t0 = performance.now() - 2600; raf = requestAnimationFrame(laco); }
    function desligar() { cancelAnimationFrame(raf); raf = 0; }
    window.addEventListener('resize', function () { if (raf || reduz) { gerar(); if (reduz) quadro(4); } });
    quandoVisivel(c, ligar, desligar);
  })();

  /* ---------- 2b. Teoria: áudio, portadora, FM e frequência instantânea ---------- */
  (function () {
    var c = $('.fm-fx');
    if (!c) return;
    var faixa = $('#desvio'), leitura = $('[data-leitura]'), btn = $('.btn-pausa');
    var raf = 0, pausado = false, tau = 0.1, ultimo = 0, ultimoTexto = '';
    var FC = 22, FM = 1.2, CUR = 0.62;
    var nomes = ['Áudio (microfone)', 'Portadora (RF)', 'Sinal FM (portadora modulada)', 'Frequência instantânea'];
    function desenhar() {
      var d = ajustarCanvas(c), g = d.ctx, w = d.w, h = d.h, DF = parseFloat(faixa.value);
      var faixaH = h / 4, L = 16, larg = w - 32;
      g.clearRect(0, 0, w, h);
      g.font = '500 11px "IBM Plex Mono", monospace'; g.textBaseline = 'top';
      for (var k = 0; k < 4; k++) {
        var topoF = k * faixaH;
        if (k) { g.strokeStyle = 'rgba(130,255,185,0.12)'; g.setLineDash([4, 6]); g.beginPath(); g.moveTo(0, topoF + 0.5); g.lineTo(w, topoF + 0.5); g.stroke(); g.setLineDash([]); }
        g.fillStyle = 'rgba(169,182,175,0.85)'; g.fillText(nomes[k].toUpperCase(), 14, topoF + 10);
      }
      function curva(k, fn, amp, cor, larguraLinha, brilho) {
        var yc = k * faixaH + faixaH * 0.58, n = Math.ceil(larg * 1.5);
        g.save();
        if (brilho) { g.shadowColor = cor; g.shadowBlur = 10; }
        g.strokeStyle = cor; g.lineWidth = larguraLinha; g.beginPath();
        for (var i = 0; i <= n; i++) {
          var x = L + larg * i / n, u = (x - L) / larg + tau, y = yc - amp * fn(u);
          if (i) g.lineTo(x, y); else g.moveTo(x, y);
        }
        g.stroke(); g.restore();
        return yc;
      }
      var A = faixaH * 0.26;
      var y0 = curva(0, function (u) { return Math.cos(TAU * FM * u); }, A, 'rgba(238,244,240,0.95)', 2.4);
      curva(1, function (u) { return Math.sin(TAU * FC * u); }, A, 'rgba(169,182,175,0.6)', 1.4);
      curva(2, function (u) { return Math.sin(TAU * FC * u + (DF / FM) * Math.sin(TAU * FM * u)); }, A, '#5dff9f', 2, true);
      var y3 = 3 * faixaH + faixaH * 0.58;
      g.strokeStyle = 'rgba(169,182,175,0.4)'; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(L, y3); g.lineTo(L + larg, y3); g.stroke(); g.setLineDash([]);
      var escala = DF > 0 ? A * (DF / 12) : 0;
      curva(3, function (u) { return Math.cos(TAU * FM * u) * (escala / A); }, A, '#1fd17a', 2.4);
      g.fillStyle = 'rgba(169,182,175,0.85)'; g.textBaseline = 'middle'; g.fillText('portadora', L + larg - 70, y3 - 10);
      /* cursor de leitura */
      var xc = L + CUR * larg, m = Math.cos(TAU * FM * (CUR + tau));
      g.strokeStyle = 'rgba(93,255,159,0.5)'; g.setLineDash([3, 5]); g.beginPath(); g.moveTo(xc, 8); g.lineTo(xc, h - 8); g.stroke(); g.setLineDash([]);
      [y0 - A * m, y3 - escala * m].forEach(function (y) {
        g.fillStyle = 'rgba(93,255,159,0.25)'; g.beginPath(); g.arc(xc, y, 9, 0, TAU); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(xc, y, 4, 0, TAU); g.fill();
      });
      var texto = DF === 0 ? 'igual à portadora (sem som)' : m > 0.2 ? 'acima da portadora' : m < -0.2 ? 'abaixo da portadora' : 'perto da portadora';
      if (texto !== ultimoTexto) { leitura.textContent = texto; ultimoTexto = texto; }
    }
    function laco(agora) {
      if (ultimo) tau += Math.min(0.05, (agora - ultimo) / 1000) * 0.06;
      ultimo = agora; desenhar(); raf = requestAnimationFrame(laco);
    }
    function ligar() { if (raf || pausado || reduz) { desenhar(); return; } ultimo = 0; raf = requestAnimationFrame(laco); }
    function desligar() { cancelAnimationFrame(raf); raf = 0; }
    faixa.addEventListener('input', function () { if (!raf) desenhar(); });
    btn.addEventListener('click', function () {
      pausado = !pausado;
      btn.innerHTML = '<svg><use href="#' + (pausado ? 'i-dir' : 'i-pausa') + '"/></svg>';
      btn.setAttribute('aria-label', pausado ? 'Continuar animação' : 'Pausar animação');
      if (pausado) desligar(); else ligar();
    });
    window.addEventListener('resize', function () { if (!raf) desenhar(); });
    quandoVisivel(c, ligar, desligar);
  })();

  /* ---------- 3a. Arquitetura: etapas com explicação ---------- */
  (function () {
    var etapas = $$('.etapa'), infos = $$('.etapa-info .info'), auto = null, mexeu = false;
    function mostrar(i) {
      etapas.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      infos.forEach(function (d, k) { d.hidden = k !== i; });
    }
    etapas.forEach(function (b, i) {
      b.addEventListener('mouseenter', function () { mexeu = true; mostrar(i); });
      b.addEventListener('focus', function () { mexeu = true; mostrar(i); });
      b.addEventListener('click', function () { mexeu = true; mostrar(i); });
    });
    /* percorre as etapas sozinho enquanto ninguém interage */
    var sec = $('#arquitetura');
    quandoVisivel(sec, function () {
      if (auto || mexeu || reduz) return;
      var i = 0;
      auto = setInterval(function () { if (mexeu) { clearInterval(auto); auto = null; return; } i = (i + 1) % etapas.length; mostrar(i); }, 3200);
    }, function () { clearInterval(auto); auto = null; });
  })();

  /* ---------- 3b. Esquema: mapa das partes e imagem original opcional ---------- */
  (function () {
    var botoes = $$('.mapa-lista button'), pecas = $$('.peca'), textos = $$('.mapa-info [data-sobre]');
    function selecionar(nome) {
      botoes.forEach(function (b) { b.setAttribute('aria-selected', b.dataset.parte === nome ? 'true' : 'false'); });
      pecas.forEach(function (p) { p.classList.toggle('ativa', p.dataset.peca === nome); });
      textos.forEach(function (t) { t.hidden = t.dataset.sobre !== nome; });
    }
    botoes.forEach(function (b) {
      b.addEventListener('click', function () { selecionar(b.dataset.parte); });
      b.addEventListener('mouseenter', function () { selecionar(b.dataset.parte); });
    });
    selecionar('alimentacao');
    /* esquema original: só carrega se o caminho for informado em data-imagem */
    var fig = $('.esquema-original'), img = fig && fig.querySelector('img'), arquivo = fig && fig.getAttribute('data-imagem');
    if (img && arquivo) {
      img.addEventListener('load', function () { fig.hidden = false; });
      img.src = arquivo;
    }
  })();

  /* ---------- 3c. Testes: rádio percorrendo a sintonia ---------- */
  (function () {
    var visor = $('.radio-freq'), dial = $('.radio-dial');
    if (!visor) return;
    var f = 88, timer = null;
    function passo() {
      f += 0.2; if (f > 108.01) f = 88;
      visor.textContent = num(f, 1);
      dial.style.setProperty('--d', ((f - 88) / 20 * 100) + '%');
    }
    quandoVisivel($('#testes'), function () {
      if (timer || reduz) { visor.textContent = '98,0'; dial.style.setProperty('--d', '50%'); return; }
      timer = setInterval(passo, 70);
    }, function () { clearInterval(timer); timer = null; });
  })();

  /* ---------- 3d. Diagnóstico: sintonia simulada e relação LC ---------- */
  (function () {
    var sint = $('#sintonia'), saida = $('.sintonia-saida'), faixa = $('.zona.faixa');
    function atualizarSintonia() {
      var v = parseFloat(sint.value);
      faixa.style.setProperty('--sint', ((v - 88) / 20 * 100) + '%');
      saida.innerHTML = '<b>' + num(v, 1) + ' MHz</b> · sem sinal do transmissor';
    }
    sint.addEventListener('input', atualizarSintonia);
    atualizarSintonia();

    var vl = $('#valL'), vc = $('#valC'), ol = $('output[for="valL"]'), oc = $('output[for="valC"]'), of = $('.lc-f'), bar = $('.lc-barra');
    function atualizarLC() {
      var l = parseFloat(vl.value), cc = parseFloat(vc.value), fr = 1 / Math.sqrt(l * cc);
      ol.textContent = '×' + num(l, 2);
      oc.textContent = '×' + num(cc, 2);
      of.textContent = '×' + num(fr, 2);
      /* f relativa vai de 0,5 (L e C dobrados) a 2 (L e C pela metade) */
      bar.style.setProperty('--w', ((fr - 0.5) / 1.5 * 100) + '%');
    }
    vl.addEventListener('input', atualizarLC);
    vc.addEventListener('input', atualizarLC);
    atualizarLC();
  })();

  /* ---------- 4. Modo Apresentação ---------- */
  var contador = $('.contador'), animando = 0, ociosoT = 0, ultimaNav = 0;

  function ajustarEscala() {
    secoes.forEach(function (s) {
      var w = s.querySelector('.wrap');
      if (!w) return;
      var esc = Math.min(1.35, (window.innerHeight - 56) / w.offsetHeight, (window.innerWidth - 24) / w.offsetWidth);
      s.style.setProperty('--fit', Math.max(0.4, esc).toFixed(3));
    });
  }

  function rolarAte(y, dur) {
    cancelAnimationFrame(animando);
    var inicio = window.scrollY, dist = y - inicio, t0 = performance.now();
    if (reduz || !dur) { window.scrollTo(0, y); return; }
    function passo(agora) {
      var p = Math.min(1, (agora - t0) / dur), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      window.scrollTo(0, inicio + dist * e);
      if (p < 1) animando = requestAnimationFrame(passo);
    }
    animando = requestAnimationFrame(passo);
  }

  function irPara(i, dur) {
    i = Math.max(0, Math.min(secoes.length - 1, i));
    var s = secoes[i];
    secoes.forEach(function (x) { if (x !== s) x.classList.remove('entrou'); });
    s.classList.remove('entrou');
    void s.offsetWidth;
    s.classList.add('entrou');
    atual = i;
    marcarSecao(i);
    contador.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(secoes.length).padStart(2, '0') + ' · ' + (s.dataset.nome || '');
    barra.style.setProperty('--p', i / (secoes.length - 1));
    rolarAte(s.offsetTop, dur === undefined ? 850 : dur);
    ultimaNav = performance.now();
  }

  function mostrarTopo() {
    topo.classList.remove('oculto');
    clearTimeout(ociosoT);
    if (apresentando) ociosoT = setTimeout(function () { topo.classList.add('oculto'); }, 2600);
  }

  function entrarApresentacao() {
    if (apresentando) return;
    /* seção mais próxima do topo da tela */
    var y = window.scrollY + window.innerHeight * 0.35, idx = 0;
    secoes.forEach(function (s, i) { if (s.offsetTop <= y) idx = i; });
    apresentando = true;
    root.classList.add('modo-apresentacao');
    root.classList.remove('menu-aberto');
    $$('[data-reveal].visivel').forEach(function (el) { el.classList.remove('visivel'); });
    telaCheia(true);
    ajustarEscala();
    irPara(idx, 0);
    mostrarTopo();
  }

  function sairApresentacao() {
    if (!apresentando) return;
    apresentando = false;
    var s = secoes[atual];
    root.classList.remove('modo-apresentacao');
    topo.classList.remove('oculto');
    clearTimeout(ociosoT);
    secoes.forEach(function (x) { x.classList.remove('entrou'); });
    /* ao voltar ao site normal, todo o conteúdo aparece de imediato */
    root.classList.add('sem-transicao');
    alvosRevelar.forEach(function (el) { el.classList.add('visivel'); });
    requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.remove('sem-transicao'); }); });
    telaCheia(false);
    window.scrollTo(0, s.offsetTop);
    aoRolar();
  }

  $('[data-acao="apresentar"]').addEventListener('click', entrarApresentacao);
  $('[data-acao="sair"]').addEventListener('click', sairApresentacao);
  $('[data-acao="proxima"]').addEventListener('click', function () { irPara(atual + 1); });
  $('[data-acao="anterior"]').addEventListener('click', function () { irPara(atual - 1); });

  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var alvo = e.target, k = e.key;
    var emCampo = alvo && (alvo.tagName === 'INPUT' || alvo.tagName === 'TEXTAREA' || alvo.isContentEditable);
    if (!apresentando) {
      if ((k === 'p' || k === 'P') && !emCampo) { entrarApresentacao(); e.preventDefault(); }
      return;
    }
    if (emCampo && (k.indexOf('Arrow') === 0 || k === 'Home' || k === 'End')) return; /* sliders usam as setas */
    var tecla = {
      ArrowRight: 1, ArrowDown: 1, PageDown: 1, ' ': 1, Enter: 1,
      ArrowLeft: -1, ArrowUp: -1, PageUp: -1, Backspace: -1
    }[k];
    if (tecla) { if (k === 'Enter' && alvo && alvo.tagName === 'BUTTON') return; irPara(atual + tecla); e.preventDefault(); }
    else if (k === 'Home') { irPara(0); e.preventDefault(); }
    else if (k === 'End') { irPara(secoes.length - 1); e.preventDefault(); }
    else if (k === 'Escape') { sairApresentacao(); }
    else if (k === 'f' || k === 'F') { telaCheia(); }
  });

  /* roda do mouse e toque viram navegação por seção no Modo Apresentação */
  window.addEventListener('wheel', function (e) {
    if (!apresentando) return;
    e.preventDefault();
    if (Math.abs(e.deltaY) < 24 || performance.now() - ultimaNav < 900) return;
    irPara(atual + (e.deltaY > 0 ? 1 : -1));
  }, { passive: false });
  var toqueY = null;
  window.addEventListener('touchstart', function (e) { if (apresentando) toqueY = e.touches[0].clientY; }, { passive: true });
  window.addEventListener('touchend', function (e) {
    if (!apresentando || toqueY === null) return;
    var dy = toqueY - e.changedTouches[0].clientY;
    if (Math.abs(dy) > 50) irPara(atual + (dy > 0 ? 1 : -1));
    toqueY = null;
  }, { passive: true });

  document.addEventListener('mousemove', function () { if (apresentando) mostrarTopo(); }, { passive: true });
  window.addEventListener('resize', function () {
    if (!apresentando) return;
    ajustarEscala();
    window.scrollTo(0, secoes[atual].offsetTop);
  });
  /* se o usuário sair da tela cheia pelo navegador, continua no modo, só sem tela cheia */
})();
