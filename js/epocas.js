/* Derma Sunny · A Casa Rosa de Caieiras · decorações de época
   Natal (20/11 a 25/12): festão de pinheiro no arco, pisca-pisca com as funções do controle,
   laço de veludo, bolas penduradas e guirlanda na porta.
   Ano Novo (26/12 a 31/12): noite de réveillon, fogos dourados, franja metalizada e contagem para a virada. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  var NS = 'http://www.w3.org/2000/svg';
  var DOIS_PI = Math.PI * 2;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var limita = function (v, a, b) { return v < a ? a : v > b ? b : v; };

  var desfaz = [];        // tudo o que a decoração atual precisa desmontar
  var temaAtual = null;
  var altHero = 0;
  var uid = 0;

  /* sorteio com semente: a decoração fica igual a cada visita (e nas duas folhas da porta) */
  function semente(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function cria(tag, cls, pai) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (pai) pai.appendChild(e);
    return e;
  }
  function some(el) {
    desfaz.push(function () { if (el.parentNode) el.parentNode.removeChild(el); });
    return el;
  }
  function tela(pai, cls, larg, alt, x, y) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var cv = some(cria('canvas', cls, pai));
    cv.width = Math.round(larg * dpr); cv.height = Math.round(alt * dpr);
    cv.style.cssText = 'width:' + larg + 'px;height:' + alt + 'px;left:' + x + 'px;top:' + y + 'px';
    var ctx = cv.getContext('2d');
    ctx.scale(dpr, dpr);
    return ctx;
  }

  /* ---------- um só ciclo de animação para o que é desenhado em tela ---------- */
  var ciclo = { lista: [], id: 0, ult: 0 };
  function gira(t) {
    ciclo.id = requestAnimationFrame(gira);
    var dt = Math.min(50, t - (ciclo.ult || t));
    ciclo.ult = t;
    if (document.hidden) return;
    for (var i = 0; i < ciclo.lista.length; i++) if (ciclo.lista[i].vis) ciclo.lista[i].quadro(t, dt);
  }
  function anima(item, alvo) {
    item.vis = true;
    ciclo.lista.push(item);
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { item.vis = es[es.length - 1].isIntersecting; });
      io.observe(alvo);
      desfaz.push(function () { io.disconnect(); });
    }
    if (!ciclo.id) { ciclo.ult = 0; ciclo.id = requestAnimationFrame(gira); }
  }

  /* ---------- caminhos: o arco da fachada e o círculo da guirlanda ---------- */
  function angulos(pts, fechado) {
    var n = pts.length, i, a, b;
    for (i = 0; i < n; i++) {
      a = pts[fechado ? (i - 1 + n) % n : Math.max(0, i - 1)];
      b = pts[fechado ? (i + 1) % n : Math.min(n - 1, i + 1)];
      pts[i].a = Math.atan2(b.y - a.y, b.x - a.x);
    }
    return pts;
  }
  function caminhoArco(w, fim, passo) {
    var r = w / 2, pts = [], y, i, t, n = Math.max(8, Math.round(Math.PI * r / passo));
    for (y = fim; y > r; y -= passo) pts.push({ x: 0, y: y });
    for (i = 0; i <= n; i++) { t = Math.PI + Math.PI * i / n; pts.push({ x: r + r * Math.cos(t), y: r + r * Math.sin(t) }); }
    for (y = r + passo; y <= fim; y += passo) pts.push({ x: w, y: y });
    return angulos(pts, false);
  }
  function caminhoCirculo(R, passo) {
    var n = Math.max(24, Math.round(DOIS_PI * R / passo)), pts = [], i, t;
    for (i = 0; i < n; i++) { t = -Math.PI / 2 + DOIS_PI * i / n; pts.push({ x: R * Math.cos(t), y: R * Math.sin(t) }); }
    return angulos(pts, true);
  }

  /* ==========================================================================
     NATAL
     ========================================================================== */

  /* festão de pinheiro: uma corda de base e três camadas de agulhas, da sombra para a luz */
  function pintaFestao(ctx, pts, esp, rnd, fechado) {
    var n = pts.length, i, k, p, f, c;
    function afina(i) {
      if (fechado) return 1;
      var b = Math.min(i, n - 1 - i) / (n * .07);
      return b >= 1 ? 1 : .4 + .6 * b;
    }
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(40, 14, 8, .36)'; ctx.shadowBlur = esp * .75; ctx.shadowOffsetY = esp * .34;
    ctx.strokeStyle = '#123626'; ctx.lineWidth = esp * 1.05;
    ctx.beginPath();
    var c0 = fechado ? 0 : Math.round(n * .045);
    for (i = c0; i < n - c0; i++) { if (i > c0) ctx.lineTo(pts[i].x, pts[i].y); else ctx.moveTo(pts[i].x, pts[i].y); }
    if (fechado) ctx.closePath();
    ctx.stroke();
    ctx.restore();

    var camadas = [
      { cores: ['#0C2A1D', '#11382A', '#164333'], q: 3, larg: 1.7, c0: .8, c1: 1.3 },
      { cores: ['#1C5A41', '#22694B', '#2A7855'], q: 3, larg: 1.25, c0: .7, c1: 1.18 },
      { cores: ['#3B9468', '#55AE80', '#86CDA5'], q: 1, larg: .9, c0: .5, c1: .95 }
    ];
    ctx.lineCap = 'round';
    for (c = 0; c < camadas.length; c++) {
      var cam = camadas[c];
      ctx.lineWidth = cam.larg;
      for (i = 0; i < n; i++) {
        p = pts[i]; f = afina(i);
        for (k = 0; k < cam.q; k++) {
          var ang = p.a + (rnd() < .5 ? -1 : 1) * (.3 + rnd() * 1.05) + (rnd() < .5 ? Math.PI : 0);
          var desl = (rnd() - .5) * esp * .7 * f;
          var x0 = p.x - Math.sin(p.a) * desl, y0 = p.y + Math.cos(p.a) * desl;
          var comp = esp * (cam.c0 + rnd() * (cam.c1 - cam.c0)) * f;
          var x1 = x0 + Math.cos(ang) * comp, y1 = y0 + Math.sin(ang) * comp;
          var curva = (rnd() - .5) * comp * .32;
          ctx.strokeStyle = cam.cores[(rnd() * cam.cores.length) | 0];
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.quadraticCurveTo((x0 + x1) / 2 - Math.sin(ang) * curva, (y0 + y1) / 2 + Math.cos(ang) * curva, x1, y1);
          ctx.stroke();
        }
      }
    }
  }
  function esfera(ctx, x, y, r, c1, c2, c3) {
    var g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .08, x, y, r);
    g.addColorStop(0, c1); g.addColorStop(.45, c2); g.addColorStop(1, c3);
    ctx.save();
    ctx.shadowColor = 'rgba(20, 8, 4, .42)'; ctx.shadowBlur = r * .8; ctx.shadowOffsetY = r * .3;
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, DOIS_PI); ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(255, 255, 255, .85)';
    ctx.beginPath(); ctx.arc(x - r * .34, y - r * .38, r * .2, 0, DOIS_PI); ctx.fill();
  }
  /* bagas vermelhas em cachos e bolinhas douradas aninhadas no verde */
  function pintaEnfeites(ctx, pts, esp, rnd, cada, fechado) {
    var n = pts.length, ds = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 2;
    var salto = Math.max(4, Math.round(cada / ds)), i, k, j, p, d0, x, y, q;
    for (i = Math.round(salto * .55), k = 0; i < n - (fechado ? 0 : Math.round(salto * .4)); i += salto, k++) {
      p = pts[limita(i + Math.round((rnd() - .5) * salto * .3), 0, n - 1)];
      d0 = (rnd() - .5) * esp * .7;
      x = p.x - Math.sin(p.a) * d0; y = p.y + Math.cos(p.a) * d0;
      if (k % 3 === 1) esfera(ctx, x, y, esp * .36, '#FFF6CF', '#DDB64F', '#84601A');
      else {
        q = 2 + (rnd() < .55 ? 1 : 0);
        for (j = 0; j < q; j++) esfera(ctx, x + (rnd() - .5) * esp * .6, y + (rnd() - .5) * esp * .6, esp * (.2 + rnd() * .07), '#FF9C9C', '#D21F2B', '#7A0A16');
      }
    }
  }

  /* cada lâmpada do pisca-pisca: soquete, vidro colorido e a luz por cima */
  var CORES = [
    ['#E3262F', '#FFA0A0', '#8E0D17'],
    ['#FFB52E', '#FFEAB0', '#B06A00'],
    ['#1FA35B', '#A4F2C5', '#0B5A30'],
    ['#FF5FA2', '#FFC8DE', '#B01E62'],
    ['#FFE9B8', '#FFFFFF', '#C9A24A']
  ];
  function lampada(pai, x, y, rot, i, esc, rnd) {
    var l = cria('span', 'lampada g' + (i % 4), pai), c = CORES[i % CORES.length];
    l.style.cssText = '--x:' + x.toFixed(1) + 'px;--y:' + y.toFixed(1) + 'px;--r:' + rot.toFixed(1) + 'deg;--e:' + esc +
      ';--c:' + c[0] + ';--cl:' + c[1] + ';--cd:' + c[2] + ';--j:' + rnd().toFixed(3);
    l.innerHTML = '<i class="lampada__soq"></i><i class="lampada__vidro"></i><i class="lampada__luz"></i>';
  }
  /* fio verde trançado */
  function fio(pai, d, c1, c2) {
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('class', 'pisca__fio');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<path d="' + d + '" fill="none" stroke="' + c1 + '" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + c2 + '" stroke-width="1.6" stroke-dasharray="2.5 3.5" opacity=".9"/>';
    pai.insertBefore(s, pai.firstChild);
  }
  /* varal: o fio preso em ganchos, fazendo barriga entre um e outro, com as lâmpadas penduradas */
  function varal(cx, W, o) {
    var vao = W / o.vaos, d = '', k, i, x, u, y, incl;
    for (k = 0; k < o.vaos; k++) {
      d += (k ? '' : 'M0 ' + o.topo) + 'Q' + ((k + .5) * vao).toFixed(1) + ' ' + (o.topo + 2 * o.flecha).toFixed(1) + ' ' + ((k + 1) * vao).toFixed(1) + ' ' + o.topo;
    }
    fio(cx, d, o.c1, o.c2);
    function yFio(x) {
      var u = (limita(x, 0, W - .01) % vao) / vao;
      return o.topo + 4 * o.flecha * u * (1 - u);
    }
    var qtd = Math.max(4, Math.round(W / o.passo)), passo = W / qtd;
    for (i = 0; i < qtd; i++) {
      x = (i + .5) * passo;
      u = (x % vao) / vao;
      if (u < .05 || u > .95) continue;
      y = yFio(x);
      incl = Math.atan(4 * o.flecha * (1 - 2 * u) / vao) * 180 / Math.PI;
      lampada(cx, x, y + 1, incl * .5 + (o.rnd() - .5) * 24, i, o.esc, o.rnd);
    }
    return yFio;
  }
  /* o pisca-pisca enrolado no festão: o fio ondula em volta do eixo e as lâmpadas apontam para todo lado */
  function luzesFestao(cx, pts, esp, o) {
    var n = pts.length, ds = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 2, comp = ds * (n - 1);
    var ondas = Math.max(2, Math.round(comp / (o.passo * 2.4))), d = '', i, j, q, p;
    function ponto(i) {
      var p = pts[i], des = Math.sin(i / (o.fechado ? n : n - 1) * ondas * DOIS_PI) * esp * .4;
      return [p.x - Math.sin(p.a) * des, p.y + Math.cos(p.a) * des];
    }
    var i0 = o.fechado ? 0 : Math.round(n * .02), i1 = o.fechado ? n - 1 : n - 1 - i0;
    for (i = i0; i <= i1; i += 2) { q = ponto(i); d += (d ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }
    if (o.fechado) d += 'Z';
    fio(cx, d, '#123626', '#2F7A58');
    var qtd = Math.max(4, Math.floor(comp / o.passo)), idx, lado, ang, dx, dy;
    for (j = 0; j < qtd; j++) {
      idx = limita(Math.round((j + .5) * comp / qtd / ds), 0, n - 1);
      q = ponto(idx); p = pts[idx];
      lado = j % 2 ? 1 : -1;
      ang = Math.atan2(Math.cos(p.a) * lado, -Math.sin(p.a) * lado) + (o.rnd() - .5) * 1.5;
      dx = Math.cos(ang); dy = Math.sin(ang) + .45;           /* o peso puxa um pouco para baixo */
      lampada(cx, q[0], q[1], Math.atan2(-dx, dy) * 180 / Math.PI, j, o.esc, o.rnd);
    }
  }
  /* laço de veludo vermelho com borda dourada */
  function laco(pai, x, y, larg, cls) {
    var id = 'lc' + (++uid), el = some(cria('span', 'laco' + (cls ? ' ' + cls : ''), pai));
    el.style.cssText = 'left:' + x.toFixed(1) + 'px;top:' + y.toFixed(1) + 'px;width:' + larg.toFixed(1) + 'px';
    el.innerHTML = '<svg viewBox="0 0 140 114" aria-hidden="true"><defs>' +
      '<linearGradient id="' + id + 'a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2535D"/><stop offset=".5" stop-color="#C8141F"/><stop offset="1" stop-color="#7C0913"/></linearGradient>' +
      '<linearGradient id="' + id + 'b" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2535D"/><stop offset=".5" stop-color="#C8141F"/><stop offset="1" stop-color="#7C0913"/></linearGradient>' +
      '<linearGradient id="' + id + 'c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A0B16"/><stop offset="1" stop-color="#5A060E"/></linearGradient>' +
      '<linearGradient id="' + id + 'n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0434F"/><stop offset="1" stop-color="#A30F1B"/></linearGradient>' +
      '</defs>' +
      '<g stroke="#E9C766" stroke-width="1.7" stroke-linejoin="round">' +
      '<path d="M62 50C56 66 44 84 28 100l14-1 5 11C58 92 68 72 72 54Z" fill="url(#' + id + 'b)"/>' +
      '<path d="M78 50c6 16 18 34 34 50l-14-1-5 11C82 92 72 72 68 54Z" fill="url(#' + id + 'a)"/>' +
      '<path d="M63 37C52 20 30 4 14 12 0 20 2 44 16 56c14 10 36 4 47-5Z" fill="url(#' + id + 'a)"/>' +
      '<path d="M77 37c11-17 33-33 49-25 14 8 12 32-2 44-14 10-36 4-47-5Z" fill="url(#' + id + 'b)"/>' +
      '</g>' +
      '<path d="M58 41C48 30 32 22 22 27c-8 5-6 17 4 22 10 4 24 1 32-3Z" fill="url(#' + id + 'c)"/>' +
      '<path d="M82 41c10-11 26-19 36-14 8 5 6 17-4 22-10 4-24 1-32-3Z" fill="url(#' + id + 'c)"/>' +
      '<g fill="none" stroke="#6A0710" stroke-width="1.2" stroke-linecap="round" opacity=".7"><path d="M62 39C52 31 42 27 34 27M62 49C52 55 42 57 34 56M78 39c10-8 20-12 28-12M78 49c10 6 20 8 28 7"/></g>' +
      '<path d="M61 35c5-3 13-3 18 0 3 6 3 14 0 20-5 3-13 3-18 0-3-6-3-14 0-20Z" fill="url(#' + id + 'n)" stroke="#E9C766" stroke-width="1.7"/>' +
      '<path d="M65 38c3-1.5 7-1.5 10 0" fill="none" stroke="#FFB3B8" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>' +
      '</svg>';
  }

  function natalHero() {
    var hero = $('.hero'), deco = $('[data-deco="hero"]'), mold = $('[data-deco="arco"]');
    if (!hero || !deco || !mold) return;
    var hr = hero.getBoundingClientRect(), mr = mold.getBoundingClientRect();
    var W = hr.width, w = mr.width, ah = mr.height, ax = mr.left - hr.left, ay = mr.top - hr.top, r = w / 2;
    if (w < 60) return;
    var rnd = semente(20261225), movel = W < 700;
    var esp = limita(w * .045, 13, 20);

    /* 1. varal de luzes no alto, saindo de baixo do cabeçalho */
    var vaos = Math.max(2, Math.round(W / 250)); if (vaos % 2) vaos++;
    var cxV = some(cria('div', 'pisca deco', deco));
    var yFio = varal(cxV, W, { vaos: vaos, flecha: limita(W / vaos * .13, 18, 32), topo: -3, passo: movel ? 25 : 28, esc: movel ? .92 : 1.05, rnd: rnd, c1: '#123626', c2: '#2F7A58' });

    /* 2. bolas penduradas no fio, nos cantos livres ao lado do arco */
    var cxB = some(cria('div', 'bolas deco', deco));
    var TONS = [['#C8102E', '#FF7C8A', '#6A0818'], ['#D4AF37', '#FFF3BD', '#7A5A12'], ['#F2A7B8', '#FFE7EC', '#B8506B'], ['#F3E6D3', '#FFFFFF', '#B9A58E'], ['#1F6A49', '#7BD3A4', '#0B2C1F']];
    var cyA = ay + r, RR = r + esp * 1.45;
    var teto = function (x) { var dx = Math.abs(x - (ax + r)); return dx >= RR ? 1e6 : cyA - Math.sqrt(RR * RR - dx * dx); };
    var lista = movel
      ? [[ax - 6, .4, 25, 0], [ax + w * .085, .16, 18, 1], [ax + w + 6, .34, 22, 2], [ax + w - w * .085, .13, 17, 3]]
      : [[ax - w * .13, .5, 34, 0], [ax - w * .03, .3, 26, 2], [ax + w * .075, .12, 21, 1], [ax + w + w * .13, .44, 32, 3], [ax + w + w * .03, .26, 25, 1], [ax + w - w * .075, .1, 20, 0]];
    lista.forEach(function (b) {
      var d = b[2], x = limita(b[0], d / 2 + 3, W - d / 2 - 3);
      var fundo = Math.min(ay + r * b[1], Math.min(teto(x - d / 2), teto(x), teto(x + d / 2)) - 5);
      var y0 = yFio(x), f = fundo - d - 6 - y0;
      if (f < 8) return;
      var el = cria('span', 'bola', cxB), t = TONS[b[3]];
      el.style.cssText = 'top:' + y0.toFixed(1) + 'px;--x:' + x.toFixed(1) + 'px;--d:' + d + 'px;--fio:' + f.toFixed(1) + 'px;--c:' + t[0] + ';--cl:' + t[1] + ';--cd:' + t[2] +
        ';--t:' + (3.4 + rnd() * 1.8).toFixed(2) + 's;--at:-' + (rnd() * 4).toFixed(2) + 's';
      el.innerHTML = '<i class="bola__fio"></i><i class="bola__tampa"></i><i class="bola__esfera"></i>';
    });

    /* 3. festão de pinheiro acompanhando o arco da fachada, com o pisca-pisca enrolado e o laço no alto */
    var m = Math.ceil(esp * 2.4 + 8), fim = ah - Math.max(10, esp * .8);
    var ctx = tela(mold, 'festao deco', w + m * 2, ah + m, -m, -m);
    ctx.translate(m, m);
    var pts = caminhoArco(w, fim, 2.2);
    pintaFestao(ctx, pts, esp, rnd, false);
    pintaEnfeites(ctx, pts, esp, rnd, movel ? 74 : 92, false);
    var cxA = some(cria('div', 'pisca deco', mold));
    luzesFestao(cxA, pts, esp, { passo: movel ? 25 : 30, esc: movel ? .9 : 1.05, rnd: rnd });
    laco(mold, r, movel ? 6 : 9, limita(w * .27, 84, 128), 'deco');
  }

  /* guirlanda em volta da placa da porta (uma cópia em cada folha, idênticas) */
  function natalPorta() {
    $$('[data-deco="guirlanda"]').forEach(function (placa) {
      var P = placa.offsetWidth; if (!P) return;
      var rP = P / 2, R = rP * 1.2, esp = rP * .27, S = Math.ceil(2 * (R + esp * 1.8 + 8));
      var rnd = semente(1225);
      var ctx = tela(placa, 'festao', S, S, rP - S / 2, rP - S / 2);
      ctx.translate(S / 2, S / 2);
      var pts = caminhoCirculo(R, 2.2);
      pintaFestao(ctx, pts, esp, rnd, true);
      pintaEnfeites(ctx, pts, esp, rnd, 46, true);
      var cx = some(cria('div', 'pisca', placa));
      luzesFestao(cx, pts.map(function (p) { return { x: p.x + rP, y: p.y + rP, a: p.a }; }), esp, { passo: 30, esc: .82, rnd: rnd, fechado: true });
      laco(placa, rP, rP - R + esp * .1, rP * 1.1);
    });
  }

  function natalChamada() {
    var c = $('[data-pisca="chamada"]');
    if (!c || !c.offsetWidth) return;
    var W = c.offsetWidth, cx = some(cria('div', 'pisca', c));
    varal(cx, W, { vaos: Math.max(2, Math.round(W / 200)), flecha: 26, topo: -3, passo: 27, esc: 1.15, rnd: semente(88), c1: '#07170F', c2: '#3A8C66' });
  }

  /* o "controle" do pisca-pisca: liga e vai trocando de função, como o de verdade */
  function controle() {
    if (RM.matches) { doc.setAttribute('data-pp', 'fixo'); desfaz.push(function () { doc.removeAttribute('data-pp'); }); return; }
    var seq = [['liga', 2100], ['fixo', 5200], ['alt', 7800], ['seq', 7700], ['onda', 10200], ['cint', 8000]];
    var i = 0, t;
    (function passo() {
      doc.setAttribute('data-pp', seq[i][0]);
      t = setTimeout(function () { i = i + 1 < seq.length ? i + 1 : 1; passo(); }, seq[i][1]);
    })();
    desfaz.push(function () { clearTimeout(t); doc.removeAttribute('data-pp'); });
  }

  function natal() {
    natalHero();
    natalPorta();
    natalChamada();
    controle();
  }

  /* ==========================================================================
     ANO NOVO
     ========================================================================== */

  /* franja metalizada: cada tirinha gira devagar no próprio eixo; de frente brilha, de lado escurece */
  function franja(cont) {
    var W = cont.offsetWidth, H = cont.offsetHeight;
    if (!W || !H) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var cv = some(cria('canvas', '', cont));
    cv.width = Math.round(W * dpr); cv.height = Math.round((H + 8) * dpr);
    cv.style.cssText = 'width:' + W + 'px;height:' + (H + 8) + 'px';
    var ctx = cv.getContext('2d');
    var rnd = semente(2027), larg = W < 700 ? 4 : 5, n = Math.ceil(W / larg) + 1;
    var vaos = Math.max(3, Math.round(W / 150)), vao = W / vaos, tiras = [], i, x;
    for (i = 0; i < n; i++) {
      x = i * larg + larg / 2;
      tiras.push({ x: x, comp: H * (.56 + .44 * Math.sin(Math.PI * ((x % vao) / vao))) * (.95 + rnd() * .08), fase: rnd() * DOIS_PI, vel: .8 + rnd() * 1.7, f2: rnd() * DOIS_PI });
    }
    var N = 20, TONS = [], PAR = [[0, [92, 64, 12]], [.45, [201, 161, 54]], [.8, [243, 224, 163]], [1, [255, 251, 228]]];
    for (i = 0; i < N; i++) {
      var v = i / (N - 1), k = 1;
      while (k < PAR.length - 1 && v > PAR[k][0]) k++;
      var a = PAR[k - 1], b = PAR[k], u = (v - a[0]) / (b[0] - a[0]);
      TONS.push('rgb(' + Math.round(a[1][0] + (b[1][0] - a[1][0]) * u) + ',' + Math.round(a[1][1] + (b[1][1] - a[1][1]) * u) + ',' + Math.round(a[1][2] + (b[1][2] - a[1][2]) * u) + ')');
    }
    var sombra = ctx.createLinearGradient(0, 0, 0, H);
    sombra.addColorStop(0, 'rgba(46, 24, 0, .55)'); sombra.addColorStop(.42, 'rgba(46, 24, 0, 0)');
    function pinta(t) {
      var s = t / 1000, j, tr, face, lw, dx;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H + 8);
      for (j = 0; j < n; j++) {
        tr = tiras[j];
        face = Math.abs(Math.cos(s * tr.vel + tr.fase));
        lw = larg * (.36 + .64 * face);
        dx = Math.sin(s * .8 + tr.x * .018) * 2.6 + Math.sin(s * 1.9 + tr.f2) * .8;
        ctx.fillStyle = TONS[Math.min(N - 1, (Math.pow(face, 1.7) * N) | 0)];
        ctx.beginPath();
        ctx.moveTo(tr.x - lw / 2, 0); ctx.lineTo(tr.x + lw / 2, 0);
        ctx.lineTo(tr.x + dx + lw / 2, tr.comp); ctx.lineTo(tr.x + dx - lw / 2, tr.comp);
        ctx.closePath(); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = sombra; ctx.fillRect(0, 0, W, H + 8);
      ctx.globalCompositeOperation = 'source-over';
    }
    pinta(1234);
    if (RM.matches) return;
    var ult = 0;
    anima({ quadro: function (t) { if (t - ult < 33) return; ult = t; pinta(t); } }, cont);
  }

  /* fogos da virada: sobem de trás da Casa Rosa e abrem em ouro, champanhe e rosé */
  function fogos(hero, deco, g) {
    var W = g.W, H = g.H;
    var dpr = Math.min(window.devicePixelRatio || 1, W > 900 ? 1.5 : 2);
    var cv = some(cria('canvas', 'fogos', deco));
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var ctx = cv.getContext('2d');
    var k = limita(g.w / 335, 1, 1.5);
    var chao = g.ay + g.ah - 2;
    var xa = Math.max(14, g.ax - g.w * .3), xb = Math.min(W - 14, g.ax + g.w * 1.3);
    var ya = g.ay + g.ah * .07, yb = g.ay + g.ah * .5;
    var teto = W > 900 ? 820 : 540;
    var PAL = [
      [[255, 190, 78], [255, 226, 150]],      /* ouro */
      [[246, 214, 138], [255, 240, 200]],     /* champanhe */
      [[255, 128, 164], [255, 196, 212]],     /* rosé */
      [[255, 186, 72], [255, 120, 160]],      /* ouro com miolo rosa */
      [[226, 222, 236], [255, 206, 110]]      /* prata e ouro */
    ];

    if (RM.matches) {            /* sem movimento: três fogos abertos, parados no céu */
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round';
      var rs = semente(31);
      [[.2, .3, 1, 0], [.78, .16, .8, 2], [.56, .62, .62, 1]].forEach(function (f) {
        var x = xa + (xb - xa) * f[0], y = ya + (yb - ya) * f[1], R = 78 * k * f[2], c = PAL[f[3]][0], i, a, l;
        var gr = ctx.createRadialGradient(x, y, R * .1, x, y, R);
        gr.addColorStop(0, 'rgba(' + c + ',0)'); gr.addColorStop(.55, 'rgba(' + c + ',.9)'); gr.addColorStop(1, 'rgba(' + c + ',0)');
        ctx.strokeStyle = gr; ctx.lineWidth = 1.3;
        for (i = 0; i < 44; i++) {
          a = i / 44 * DOIS_PI + rs() * .1; l = R * (.74 + rs() * .26);
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l + l * l * .0009); ctx.stroke();
        }
      });
      return;
    }

    var fog = [], pts = [], prox = 0, salva = 2, sujo = false;
    function sobe(x, y) {
      if (pts.length > teto * .75) return;
      var xl = x == null ? xa + Math.random() * (xb - xa) : x;
      var yt = y == null ? ya + Math.random() * (yb - ya) : limita(y, 34, chao - 46);
      fog.push({ x: xl, y: chao, vx: (Math.random() - .5) * .4, vy: -Math.sqrt(2 * .17 * Math.max(40, chao - yt)), pal: PAL[(Math.random() * PAL.length) | 0], tipo: Math.random() });
    }
    function estoura(f) {
      var tipo = f.tipo < .36 ? 0 : f.tipo < .8 ? 1 : 2;         /* 0 chuva de ouro · 1 peônia · 2 duas cores */
      var n = Math.round((tipo === 0 ? 62 : 84) * (W > 900 ? 1.25 : 1) * (.8 + Math.random() * .4));
      var vmax = (tipo === 0 ? 3.1 : 3.8) * k * (.85 + Math.random() * .35), i, a, casca, v, cor, vida;
      for (i = 0; i < n; i++) {
        a = Math.random() * DOIS_PI;
        casca = tipo === 1 && Math.random() < .7 ? .9 + Math.random() * .1 : Math.sqrt(Math.random());
        v = vmax * casca;
        cor = f.pal[tipo === 2 ? (casca < .62 ? 1 : 0) : (Math.random() < .8 ? 0 : 1)];
        vida = tipo === 0 ? 95 + Math.random() * 55 : 52 + Math.random() * 34;
        pts.push({ x: f.x, y: f.y, hx: f.x, hy: f.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, at: tipo === 0 ? .957 : .966, g: tipo === 0 ? .048 : .034, vida: vida, v0: vida, cor: cor[0] + ',' + cor[1] + ',' + cor[2], tam: (tipo === 0 ? 1.2 : 1.5) * (k > 1.2 ? 1.2 : 1), cauda: tipo === 0 ? .1 : .3, pisca: tipo !== 1 || Math.random() < .35 });
      }
      var gl = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 46 * k);
      gl.addColorStop(0, 'rgba(255, 246, 214, .55)'); gl.addColorStop(1, 'rgba(255, 246, 214, 0)');
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = gl;
      ctx.beginPath(); ctx.arc(f.x, f.y, 46 * k, 0, DOIS_PI); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
    function quadro(t, dt) {
      var f = dt / 16.67, i, p, a, ox, oy, at;
      if (!prox) prox = t + 900;
      if (t >= prox) {
        sobe();
        if (salva > 0) { salva--; prox = t + 280 + Math.random() * 260; }
        else { prox = t + 800 + Math.random() * 1700; if (Math.random() < .16) salva = 2 + ((Math.random() * 2) | 0); }
      }
      if (!fog.length && !pts.length) {
        if (sujo) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); sujo = false; }
        return;
      }
      sujo = true;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, ' + Math.min(.5, .15 * f).toFixed(3) + ')';
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineCap = 'round';
      for (i = fog.length - 1; i >= 0; i--) {
        p = fog[i]; ox = p.x; oy = p.y;
        p.vy += .17 * f; p.x += p.vx * f; p.y += p.vy * f;
        ctx.strokeStyle = 'rgba(255, 226, 160, .85)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(p.x, p.y); ctx.stroke();
        if (p.vy >= -.7) { estoura(p); fog[i] = fog[fog.length - 1]; fog.pop(); }
      }
      for (i = pts.length - 1; i >= 0; i--) {
        p = pts[i];
        p.vida -= f;
        if (p.vida <= 0) { pts[i] = pts[pts.length - 1]; pts.pop(); continue; }
        at = Math.pow(p.at, f);
        p.vx *= at; p.vy = p.vy * at + p.g * f;
        p.x += p.vx * f; p.y += p.vy * f;
        p.hx += (p.x - p.hx) * Math.min(1, p.cauda * f); p.hy += (p.y - p.hy) * Math.min(1, p.cauda * f);
        a = p.vida / p.v0; a = a > .5 ? 1 : a * 2;
        if (p.pisca && p.vida < p.v0 * .45 && Math.random() < .35) a *= .25;
        if (p.y > chao - 20) a *= limita((chao + 40 - p.y) / 60, 0, 1);
        if (a < .02) continue;
        ctx.strokeStyle = 'rgba(' + p.cor + ',' + a.toFixed(2) + ')';
        ctx.lineWidth = p.tam;
        ctx.beginPath(); ctx.moveTo(p.hx, p.hy); ctx.lineTo(p.x, p.y); ctx.stroke();
        ctx.fillStyle = 'rgba(255, 250, 232, ' + (a * .9).toFixed(2) + ')';      /* a ponta acesa */
        ctx.fillRect(p.x - .7, p.y - .7, 1.4, 1.4);
      }
    }
    anima({ quadro: quadro }, hero);

    /* um toque no topo solta um fogo ali */
    var toque = function (e) {
      if (e.target.closest && e.target.closest('a, button')) return;
      var r = hero.getBoundingClientRect();
      sobe(e.clientX - r.left, e.clientY - r.top);
    };
    hero.addEventListener('click', toque);
    desfaz.push(function () { hero.removeEventListener('click', toque); });
  }

  function anoNovoHero() {
    var hero = $('.hero'), deco = $('[data-deco="hero"]'), mold = $('[data-deco="arco"]');
    if (!hero || !deco || !mold) return;
    var hr = hero.getBoundingClientRect(), mr = mold.getBoundingClientRect();
    if (mr.width < 60) return;
    fogos(hero, deco, { W: hr.width, H: hr.height, w: mr.width, ah: mr.height, ax: mr.left - hr.left, ay: mr.top - hr.top });
    franja(some(cria('div', 'franja deco', hero)));
  }

  function anoNovoChamada() {
    var fr = $('[data-franja]');
    if (fr) franja(fr);

    var bo = $('[data-bolhas]');
    if (bo && !RM.matches) {
      var rnd = semente(12), alt = bo.offsetHeight || 420, i, b, t;
      for (i = 0; i < 16; i++) {
        b = some(cria('i', '', bo)); t = 5 + rnd() * 9;
        b.style.cssText = 'left:' + (3 + rnd() * 94).toFixed(1) + '%;--t:' + t.toFixed(1) + 'px;--d:' + (6 + rnd() * 6).toFixed(1) + 's;--a:-' + (rnd() * 10).toFixed(1) + 's;--dx:' + ((rnd() - .5) * 40).toFixed(0) + 'px;--alt:' + Math.round(alt * (.55 + rnd() * .4)) + 'px';
      }
    }

    /* o ano que chega e a contagem para a meia-noite de 1º de janeiro, no horário de São Paulo */
    var ano;
    try { ano = +new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', year: 'numeric' }).format(new Date()); } catch (e) { ano = new Date().getFullYear(); }
    if (!ano) ano = new Date().getFullYear();
    $$('[data-ano]').forEach(function (el) { el.textContent = String(ano + 1); });
    var cx = $('[data-contagem]');
    if (!cx) return;
    var alvo = Date.UTC(ano + 1, 0, 1, 3, 0, 0);
    var c = { d: $('[data-c="d"]', cx), h: $('[data-c="h"]', cx), m: $('[data-c="m"]', cx), s: $('[data-c="s"]', cx) };
    var dois = function (n) { return (n < 10 ? '0' : '') + n; };
    var bate = function () {
      var s = Math.max(0, Math.floor((alvo - Date.now()) / 1000));
      if (c.d) c.d.textContent = dois(Math.floor(s / 86400));
      if (c.h) c.h.textContent = dois(Math.floor(s % 86400 / 3600));
      if (c.m) c.m.textContent = dois(Math.floor(s % 3600 / 60));
      if (c.s) c.s.textContent = dois(s % 60);
    };
    bate();
    var id = setInterval(bate, 1000);
    desfaz.push(function () { clearInterval(id); });
  }

  function anoNovo() {
    anoNovoHero();
    anoNovoChamada();
  }

  /* ==========================================================================
     Troca de versão
     ========================================================================== */
  function desmonta() {
    while (desfaz.length) { try { desfaz.pop()(); } catch (e) { /* segue desmontando */ } }
    if (ciclo.id) cancelAnimationFrame(ciclo.id);
    ciclo.id = 0; ciclo.lista = [];
  }
  function aplicar(t) {
    if (t !== 'natal' && t !== 'ano-novo') t = 'normal';
    desmonta();
    temaAtual = t;
    doc.setAttribute('data-tema', t);
    var mc = $('meta[name="theme-color"]');
    if (mc) mc.setAttribute('content', t === 'natal' ? '#45101F' : t === 'ano-novo' ? '#120A0D' : '#FBF6F0');
    try {
      if (t === 'natal') natal(); else if (t === 'ano-novo') anoNovo();
    } catch (e) { /* a página segue normal mesmo se a decoração falhar */ }
    var h = $('.hero');
    altHero = h ? h.offsetHeight : 0;
  }

  /* refaz a decoração quando a largura muda ou quando o topo muda de altura (fontes carregadas, por exemplo) */
  var espera, larg = window.innerWidth;
  function refaz() {
    clearTimeout(espera);
    espera = setTimeout(function () { if (temaAtual && temaAtual !== 'normal') aplicar(temaAtual); }, 220);
  }
  window.addEventListener('resize', function () {
    if (window.innerWidth !== larg) { larg = window.innerWidth; refaz(); }
  });
  if ('ResizeObserver' in window && $('.hero')) {
    new ResizeObserver(function () {
      var h = $('.hero').offsetHeight;
      if (Math.abs(h - altHero) > 3) { altHero = h; refaz(); }
    }).observe($('.hero'));
  }
  if (RM.addEventListener) RM.addEventListener('change', refaz);

  window.Epocas = { aplicar: aplicar };
  aplicar(doc.getAttribute('data-tema') || 'normal');
})();
