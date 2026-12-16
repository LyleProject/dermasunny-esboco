/* Derma Sunny · A Casa Rosa de Caieiras · interações do site */
(function () {
  'use strict';

  var doc = document.documentElement;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var limita = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var suaviza = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

  /* ---------- 1. O nascer do sol do topo ---------- */
  function amanhecer() {
    requestAnimationFrame(function () { requestAnimationFrame(function () { doc.classList.add('pronto'); }); });
  }
  if (document.fonts && document.fonts.ready) {
    var jaFoi = false;
    var vai = function () { if (!jaFoi) { jaFoi = true; amanhecer(); } };
    document.fonts.ready.then(vai);
    setTimeout(vai, 1400);
  } else { amanhecer(); }

  /* ---------- 2. Títulos: palavras sobem do horizonte ---------- */
  $$('[data-pal]').forEach(function (h) {
    var texto = h.textContent.replace(/\s+/g, ' ').trim();
    h.setAttribute('aria-label', texto);
    h.innerHTML = texto.split(' ').map(function (p, i) {
      return '<span class="pal" aria-hidden="true"><i style="--w:' + i + '">' + p + '</i></span>';
    }).join(' ');
  });

  /* frase da missão: palavra por palavra, para acender com a rolagem */
  var missao = $('[data-missao] .missao__frase');
  var missaoPal = [];
  if (missao) {
    var mtxt = missao.textContent.replace(/\s+/g, ' ').trim();
    missao.setAttribute('aria-label', mtxt);
    missao.innerHTML = mtxt.split(' ').map(function (p) {
      var d = /naturalidade|individualidade/.test(p) ? ' class="destaque"' : '';
      return '<span aria-hidden="true"' + d + '>' + p + '</span>';
    }).join(' ');
    missaoPal = $$('span', missao);
  }

  /* ---------- 3. Entradas ao rolar ---------- */
  var alvos = $$('[data-rev], [data-pal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visivel'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    alvos.forEach(function (el) { io.observe(el); });

    var ioPainel = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('entra'); ioPainel.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
    $$('.painel').forEach(function (p) { ioPainel.observe(p); });
  } else {
    alvos.forEach(function (el) { el.classList.add('visivel'); });
    $$('.painel').forEach(function (p) { p.classList.add('entra'); });
  }

  /* ---------- 4. Cena única de rolagem ---------- */
  var topo = $('.topo');
  var pars = $$('[data-par]');
  var porta = $('[data-porta]');
  var caminho = $('[data-caminho]');
  var passos = caminho ? $$('.passo', caminho) : [];
  var redux = $('[data-redux]');
  var rodape = $('.rodape');
  var pedido = false;

  function quadro() {
    pedido = false;
    var y = window.pageYOffset || 0;
    var vh = window.innerHeight;
    var max = doc.scrollHeight - vh;
    if (topo) topo.style.setProperty('--p', max > 0 ? limita(y / max, 0, 1).toFixed(4) : '0');
    doc.classList.toggle('rolou', y > 14);
    if (RM.matches) return;

    var i, r, el;
    for (i = 0; i < pars.length; i++) {
      el = pars[i]; r = el.getBoundingClientRect();
      if (r.bottom < -80 || r.top > vh + 80) continue;
      el.style.setProperty('--y', (((r.top + r.height / 2) - vh / 2) / vh).toFixed(3));
    }

    if (porta) {
      r = porta.getBoundingClientRect();
      if (r.bottom > -40 && r.top < vh + 40) {
        var curso = Math.max(1, r.height - vh);
        var a = limita(-r.top / curso, 0, 1);
        porta.style.setProperty('--a', a.toFixed(4));
        porta.style.setProperty('--ab', suaviza(limita((a - 0.04) / 0.72, 0, 1)).toFixed(4));
      }
    }

    if (missaoPal.length) {
      r = missao.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        var pm = limita((vh * 0.86 - r.top) / (vh * 0.42), 0, 1);
        var n = Math.round(pm * missaoPal.length);
        for (i = 0; i < missaoPal.length; i++) missaoPal[i].classList.toggle('aceso', i < n);
      }
    }

    if (redux) {
      r = redux.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        redux.style.setProperty('--m', limita((vh * 0.9 - r.top) / (r.height + vh * 0.15), 0, 1).toFixed(3));
      }
    }

    if (caminho) {
      r = caminho.getBoundingClientRect();
      if (r.bottom > -60 && r.top < vh + 60) {
        var c = limita((vh * 0.68 - r.top) / Math.max(1, r.height), 0, 1);
        caminho.style.setProperty('--c', c.toFixed(4));
        caminho.style.setProperty('--arco', Math.sin(c * Math.PI).toFixed(4));
        for (i = 0; i < passos.length; i++) passos[i].classList.toggle('ativo', c >= i * 0.37 + 0.02);
        caminho.classList.toggle('chegou', c >= 0.97);
      }
    }

    if (rodape) {
      r = rodape.getBoundingClientRect();
      if (r.top < vh) rodape.style.setProperty('--f', limita((vh - r.top) / Math.max(1, r.height), 0, 1).toFixed(3));
    }
  }
  function pedir() { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }
  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir);
  window.addEventListener('load', pedir);
  pedir();
  if (RM.matches) {
    passos.forEach(function (p) { p.classList.add('ativo'); });
    if (caminho) caminho.classList.add('chegou');
  }

  /* ---------- 5. Abas de tratamentos ---------- */
  var abas = $$('.aba');
  function escolhe(aba, foco) {
    abas.forEach(function (b) {
      var ativa = b === aba;
      b.setAttribute('aria-selected', ativa ? 'true' : 'false');
      if (ativa) b.removeAttribute('tabindex'); else b.setAttribute('tabindex', '-1');
      var p = document.getElementById(b.getAttribute('aria-controls'));
      if (!p) return;
      if (ativa) {
        p.hidden = false;
        p.classList.remove('entra');
        void p.offsetWidth;
        p.classList.add('entra');
        var t = $('.trilho', p);
        if (t) { t.scrollLeft = 0; atualizaTrilho(t); }
      } else {
        p.hidden = true;
      }
    });
    if (foco) aba.focus();
  }
  abas.forEach(function (aba, i) {
    aba.addEventListener('click', function () { escolhe(aba, false); });
    aba.addEventListener('keydown', function (e) {
      var k = e.key, j = -1;
      if (k === 'ArrowRight' || k === 'ArrowDown') j = (i + 1) % abas.length;
      else if (k === 'ArrowLeft' || k === 'ArrowUp') j = (i - 1 + abas.length) % abas.length;
      else if (k === 'Home') j = 0;
      else if (k === 'End') j = abas.length - 1;
      if (j > -1) { e.preventDefault(); escolhe(abas[j], true); }
    });
  });

  /* ---------- 6. Trilho de cartões no celular ---------- */
  function atualizaTrilho(t) {
    var painel = t.parentNode;
    var barra = $('.trilho__barra', painel);
    if (!barra) return;
    var sobra = t.scrollWidth - t.clientWidth;
    var f = sobra > 4 ? limita(t.scrollLeft / sobra, 0, 1) : 0;
    var n = parseInt(painel.getAttribute('data-n'), 10) || 1;
    $('.trilho__linha', barra).style.setProperty('--t', f.toFixed(3));
    var num = Math.round(f * (n - 1)) + 1;
    $('.trilho__conta b', barra).textContent = (num < 10 ? '0' : '') + num;
    $('.trilho__dica', barra).style.opacity = f > 0.04 ? '0' : '1';
  }
  $$('.trilho').forEach(function (t) {
    var esp = false;
    t.addEventListener('scroll', function () {
      if (esp) return; esp = true;
      requestAnimationFrame(function () { esp = false; atualizaTrilho(t); });
    }, { passive: true });
  });

  /* ---------- 7. Menu ---------- */
  var btnMenu = $('.topo__menu');
  var menu = $('#menu');
  function fechaMenu() {
    doc.classList.remove('menu-aberto');
    if (btnMenu) { btnMenu.setAttribute('aria-expanded', 'false'); btnMenu.setAttribute('aria-label', 'Abrir menu'); }
  }
  if (btnMenu && menu) {
    btnMenu.addEventListener('click', function () {
      var abrir = !doc.classList.contains('menu-aberto');
      doc.classList.toggle('menu-aberto', abrir);
      btnMenu.setAttribute('aria-expanded', abrir ? 'true' : 'false');
      btnMenu.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', fechaMenu); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1120) fechaMenu(); });
  }

  /* ---------- 8. Ampliação da galeria ---------- */
  var lupa = $('[data-lupa]');
  var fotos = $$('.galeria__btn');
  var atual = 0, voltarFoco = null;
  if (lupa && fotos.length) {
    var lImg = $('img', lupa), lSrc = $('source', lupa), lLeg = $('figcaption', lupa);
    var mostra = function (i) {
      atual = (i + fotos.length) % fotos.length;
      var b = fotos[atual];
      var base = b.getAttribute('data-grande');
      lSrc.srcset = base + '.webp';
      lImg.width = parseInt(b.getAttribute('data-w'), 10);
      lImg.height = parseInt(b.getAttribute('data-h'), 10);
      lImg.src = base + '.jpg';
      lImg.alt = $('img', b).alt;
      lLeg.textContent = $('.galeria__leg', b).textContent;
    };
    var abre = function (i) {
      voltarFoco = document.activeElement;
      mostra(i);
      lupa.hidden = false;
      doc.style.overflow = 'hidden';
      $('.lupa__fechar', lupa).focus();
    };
    var fecha = function () {
      lupa.hidden = true;
      doc.style.overflow = '';
      if (voltarFoco && voltarFoco.focus) voltarFoco.focus();
    };
    fotos.forEach(function (b, i) { b.addEventListener('click', function () { abre(i); }); });
    $('.lupa__fechar', lupa).addEventListener('click', fecha);
    $('.lupa__nav--ant', lupa).addEventListener('click', function () { mostra(atual - 1); });
    $('.lupa__nav--prox', lupa).addEventListener('click', function () { mostra(atual + 1); });
    lupa.addEventListener('click', function (e) { if (e.target === lupa) fecha(); });
    var x0 = null;
    lupa.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lupa.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 48) mostra(atual + (dx < 0 ? 1 : -1));
    });
    document.addEventListener('keydown', function (e) {
      if (lupa.hidden) return;
      if (e.key === 'Escape') fecha();
      else if (e.key === 'ArrowRight') mostra(atual + 1);
      else if (e.key === 'ArrowLeft') mostra(atual - 1);
      else if (e.key === 'Tab') {
        var f = $$('button', lupa), pri = f[0], ult = f[f.length - 1];
        if (e.shiftKey && document.activeElement === pri) { e.preventDefault(); ult.focus(); }
        else if (!e.shiftKey && document.activeElement === ult) { e.preventDefault(); pri.focus(); }
      }
    });
  }

  /* ---------- 9. Datas: dia de hoje e ano (horário de São Paulo) ---------- */
  try {
    var dia = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short' }).format(new Date());
    var idx = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(dia);
    $$('.horario tr[data-dias]').forEach(function (tr) {
      if (tr.getAttribute('data-dias').split(',').indexOf(String(idx)) > -1) tr.classList.add('hoje');
    });
    var ano = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', year: 'numeric' }).format(new Date());
    $$('[data-ano-atual]').forEach(function (s) { s.textContent = ano; });
  } catch (e) { /* mantém o texto do HTML */ }

  /* ---------- 10. Prévia das versões de época ---------- */
  var previa = $('[data-previa]');
  if (previa) {
    var pBtn = $('.previa__btn', previa), pLista = $('.previa__lista', previa), ops = $$('[data-tema-op]', previa);
    var marca = function () {
      var t = doc.getAttribute('data-tema');
      ops.forEach(function (o) { o.setAttribute('aria-pressed', o.getAttribute('data-tema-op') === t ? 'true' : 'false'); });
    };
    var abreP = function (v) { pLista.hidden = !v; pBtn.setAttribute('aria-expanded', v ? 'true' : 'false'); };
    pBtn.addEventListener('click', function () { abreP(pLista.hidden); });
    ops.forEach(function (o) {
      o.addEventListener('click', function () {
        var t = o.getAttribute('data-tema-op');
        try {
          var u = new URL(window.location.href);
          u.searchParams.set('tema', t);
          window.history.replaceState(null, '', u.toString());
        } catch (e) { /* segue sem atualizar o endereço */ }
        abreP(false);
        window.scrollTo(0, 0);
        if (window.Epocas) window.Epocas.aplicar(t); else doc.setAttribute('data-tema', t);
        marca();
        doc.classList.remove('pronto');
        void doc.offsetWidth;
        amanhecer();
        pedir();
      });
    });
    document.addEventListener('click', function (e) { if (!previa.contains(e.target)) abreP(false); });
    marca();
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    fechaMenu();
    if (previa) { $('.previa__lista', previa).hidden = true; $('.previa__btn', previa).setAttribute('aria-expanded', 'false'); }
  });
})();
