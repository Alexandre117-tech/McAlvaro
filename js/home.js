(function () {
  'use strict';
  var WA_NUMBER = '866951590';

  // Ano no rodapé
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Header ganha fundo ao rolar
  var header = document.getElementById('header');
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 40);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Botão flutuante de WhatsApp: escondido enquanto o hero (que já tem botões) está à vista
  var waFloat = document.querySelector('.wa-float');
  var heroEl = document.getElementById('inicio');
  if (waFloat && heroEl && 'IntersectionObserver' in window) {
    waFloat.classList.add('is-hidden');
    new IntersectionObserver(function (entries) {
      waFloat.classList.toggle('is-hidden', entries[0].intersectionRatio > 0.4);
    }, { threshold: [0, 0.4, 0.6, 1] }).observe(heroEl);
  }

  // Menu mobile
  var menu = document.getElementById('menu');
  var nav = document.getElementById('nav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menu.textContent = open ? '✕' : '☰';
  }
  if (menu && nav) {
    menu.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


  // Hero: profundidade suave com o movimento do rato (só em ecrãs com rato)
  var stage = document.getElementById('heroStage');
  var heroWrap = document.getElementById('inicio');
  if (stage && heroWrap && !reduce && window.matchMedia('(hover: hover)').matches) {
    var raf = null, tx = 0, ty = 0;
    heroWrap.addEventListener('mousemove', function (e) {
      var r = heroWrap.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(function () {
        stage.style.setProperty('--mx', tx.toFixed(3));
        stage.style.setProperty('--my', ty.toFixed(3));
        raf = null;
      });
    });
    heroWrap.addEventListener('mouseleave', function () {
      stage.style.setProperty('--mx', 0);
      stage.style.setProperty('--my', 0);
    });
  }

  // Movimento reduzido: pausar as ondas do hero
  if (reduce) {
    document.querySelectorAll('.hero-curve svg').forEach(function (svg) {
      if (svg.pauseAnimations) svg.pauseAnimations();
    });
  }

  // Entradas suaves ao rolar
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  // Contadores animados
  var counters = document.querySelectorAll('[data-count]');
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduce || isNaN(target)) { el.textContent = target + suffix; return; }
    var start = null, dur = 1800;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var val = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
      var len = parseInt(el.getAttribute('data-len'), 10) || 0;
      while (val.length < len) val = '0' + val;
      el.textContent = val + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // Números no hero: contam quando a faixa aparece (depois do fade-in)
  var heroStats = document.querySelector('.hero .stats');
  if (heroStats && !reduce) {
    var heroCounters = heroStats.querySelectorAll('[data-count]');
    heroCounters.forEach(function (el) {
      var sfx = el.getAttribute('data-suffix') || '';
      var digits = el.textContent.replace(sfx, '').trim().length;
      el.setAttribute('data-len', digits);
      el.textContent = new Array(digits + 1).join('0') + sfx;
    });
    var counted = false;
    var startHero = function () {
      if (counted) return;
      counted = true;
      heroCounters.forEach(runCounter);
    };
    heroStats.addEventListener('animationstart', startHero);
    setTimeout(startHero, 1600); // reserva, caso o evento não dispare
  }

  // Outros números (fora do hero): contam ao entrar no ecrã
  var otherCounters = Array.prototype.filter.call(counters, function (el) {
    return !(heroStats && heroStats.contains(el));
  });
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCounter(en.target); co.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    otherCounters.forEach(function (el) { co.observe(el); });
  }

  // Imagens em falta na prévia da galeria são removidas
  document.querySelectorAll('img[data-hide-broken]').forEach(function (img) {
    function drop() {
      var f = img.closest('figure'); if (f) f.remove();
      if (!document.querySelector('.preview-grid figure')) {
        var sec = document.getElementById('portfolio'); if (sec) sec.hidden = true;
      }
    }
    img.addEventListener('error', drop);
    if (img.complete && img.naturalWidth === 0 && img.currentSrc) drop();
  });

  // Vídeo em falta: esconde a secção (e o link do menu)
  var video = document.querySelector('#video video');
  var source = video && video.querySelector('source');
  if (source) {
    source.addEventListener('error', function () {
      document.getElementById('video').hidden = true;
      var l = document.querySelector('#nav a[href="#video"]');
      if (l) l.remove();
    });
  }

  // Redes sociais por preencher ficam escondidas
  document.querySelectorAll('.socials a').forEach(function (a) {
    if (a.href.indexOf('SEU_USUARIO') !== -1) a.parentElement.hidden = true;
  });

  // Formulário → WhatsApp com mensagem pronta
  var form = document.getElementById('bookingForm');
  var status = document.getElementById('formStatus');
  if (form) {
    var dateInput = document.getElementById('date');
    if (dateInput) dateInput.min = new Date().toISOString().split('T')[0];

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fields = ['name', 'event', 'date', 'location'];
      var missing = fields.filter(function (id) {
        var el = document.getElementById(id);
        var bad = !el.value.trim();
        el.classList.toggle('invalid', bad);
        return bad;
      });
      if (missing.length) {
        status.className = 'form-status error';
        status.textContent = 'Preencha o nome, o formato, a data e o local.';
        document.getElementById(missing[0]).focus();
        return;
      }
      var v = function (id) { return document.getElementById(id).value.trim(); };
      var d = new Date(v('date') + 'T12:00:00');
      var dateStr = isNaN(d) ? v('date') : d.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });
      var msg = 'Olá Álvaro, gostaria de consultar a disponibilidade.\n\n' +
        'Nome: ' + v('name') + '\n' +
        'Formato: ' + v('event') + '\n' +
        'Data: ' + dateStr + '\n' +
        'Local: ' + v('location') +
        (v('details') ? '\nObservações: ' + v('details') : '');
      window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
      status.className = 'form-status';
      status.textContent = 'Pedido aberto no WhatsApp. Basta enviar a mensagem.';
      form.reset();
    });

    form.addEventListener('input', function (e) { e.target.classList.remove('invalid'); });
  }
})();
