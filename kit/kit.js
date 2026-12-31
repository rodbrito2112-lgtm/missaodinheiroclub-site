(function () {
  'use strict';
  var P = (window.MDC_KIT && window.MDC_KIT.paginas) || null;
  if (P) document.querySelectorAll('[data-pag]').forEach(function (e) { if (P[e.dataset.pag] != null) e.textContent = P[e.dataset.pag]; });
  var cfg = window.MDC_KIT || {};
  var origem = 'organico';
  try { origem = sessionStorage.getItem('mdc_origem') || 'organico'; } catch (e) {}
  function comSck(url) { try { var u = new URL(url); u.searchParams.set('sck', origem.slice(0, 30)); return u.toString(); } catch (e) { return ''; } }
  var links = { basico: comSck(cfg.checkoutBasico), completo: comSck(cfg.checkoutCompleto) };
  document.querySelectorAll('[data-comprar]').forEach(function (a) {
    var url = links[a.getAttribute('data-comprar')];
    if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; } else { a.href = '#planos'; }
  });
  var fixo = document.getElementById('fixo'), topo = document.querySelector('.hero'), planos = document.getElementById('planos');
  if (fixo && topo && 'IntersectionObserver' in window) {
    var vistoTopo = true, vistoPlanos = false;
    var atualiza = function () { fixo.classList.toggle('on', !vistoTopo && !vistoPlanos); };
    new IntersectionObserver(function (es) { vistoTopo = es[0].isIntersecting; atualiza(); }).observe(topo);
    if (planos) new IntersectionObserver(function (es) { vistoPlanos = es[0].isIntersecting; atualiza(); }).observe(planos);
  }
  document.querySelectorAll('.desliza').forEach(function (desl) { var vol; desl.addEventListener('touchstart', function () { clearTimeout(vol); desl.classList.add('parado'); }, { passive: true });
    desl.addEventListener('touchend', function () { vol = setTimeout(function () { desl.classList.remove('parado'); }, 2500); }, { passive: true }); });
  var calmo = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var comp = calmo ? 'auto' : 'smooth';
  var chev = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') + '"/></svg>'; };
  document.querySelectorAll('.grupo .carrossel').forEach(function (ul) {
    var w = document.createElement('div'); w.className = 'car-wrap';
    ul.parentNode.insertBefore(w, ul); w.appendChild(ul);
    function seta(cls, rot, d) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'car-seta ' + cls; b.setAttribute('aria-label', rot); b.innerHTML = chev(d);
      b.addEventListener('click', function () {
        var fim = ul.scrollLeft + ul.clientWidth >= ul.scrollWidth - 4, ini = ul.scrollLeft <= 4;
        if (d > 0) ul.scrollTo({ left: fim ? 0 : ul.scrollLeft + ul.clientWidth * 0.8, behavior: comp });
        else ul.scrollTo({ left: ini ? ul.scrollWidth : ul.scrollLeft - ul.clientWidth * 0.8, behavior: comp });
      });
      w.appendChild(b);
    }
    seta('ant', 'Anterior', -1); seta('prox', 'Próximo', 1);
    var cabe = function () { w.classList.toggle('cabe', ul.scrollWidth <= ul.clientWidth + 4); };
    cabe(); window.addEventListener('load', cabe); window.addEventListener('resize', cabe);
  });
  document.querySelectorAll('.grupo img').forEach(function (i) { i.addEventListener('contextmenu', function (e) { e.preventDefault(); }); });
  if (location.hash.length > 1) {
    var alvo = null, mexeu = false;
    try { alvo = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) {}
    if (alvo) {
      ['touchstart', 'wheel', 'keydown', 'mousedown'].forEach(function (ev) { window.addEventListener(ev, function () { mexeu = true; }, { passive: true, once: true }); });
      var raiz = document.documentElement, vai = function () { if (mexeu) return; raiz.style.scrollBehavior = 'auto'; alvo.scrollIntoView(); raiz.style.scrollBehavior = ''; };
      var imgs = document.querySelectorAll('img');
      for (var n = 0; n < imgs.length; n++) { imgs[n].loading = 'eager'; if (!imgs[n].complete) imgs[n].addEventListener('load', vai, { once: true }); }
      window.addEventListener('load', function () { vai(); setTimeout(vai, 400); setTimeout(vai, 1500); });
      vai();
    }
  }
})();
