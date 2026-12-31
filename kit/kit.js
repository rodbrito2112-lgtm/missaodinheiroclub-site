/* /kit/: sck nos links de compra, botão fixo e carrossel. Sem dado pessoal, sem cookie. */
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
  // Botão fixo: aparece depois que a dobra (hero) sai da tela e some quando os planos estão na tela.
  var fixo = document.getElementById('fixo'), topo = document.querySelector('.hero'), planos = document.getElementById('planos');
  if (fixo && topo && 'IntersectionObserver' in window) {
    var vistoTopo = true, vistoPlanos = false;
    var atualiza = function () { fixo.classList.toggle('on', !vistoTopo && !vistoPlanos); };
    new IntersectionObserver(function (es) { vistoTopo = es[0].isIntersecting; atualiza(); }).observe(topo);
    if (planos) new IntersectionObserver(function (es) { vistoPlanos = es[0].isIntersecting; atualiza(); }).observe(planos);
  }
  // faixa que desliza: pausa ao tocar (celular)
  var desl = document.querySelector('.desliza');
  if (desl) { var vol; desl.addEventListener('touchstart', function () { clearTimeout(vol); desl.classList.add('parado'); }, { passive: true });
    desl.addEventListener('touchend', function () { vol = setTimeout(function () { desl.classList.remove('parado'); }, 2500); }, { passive: true }); }
  // setas nos carrosseis da galeria: no fim, volta ao começo; no começo, vai ao fim (só ao clicar, nada se move sozinho)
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
  });
  // contagem animada do número de páginas (os números reais da config), uma vez, ao aparecer
  if (!calmo && 'IntersectionObserver' in window) {
    document.querySelectorAll('[data-pag]').forEach(function (e) {
      var alvo = parseInt(e.textContent, 10); if (!alvo) return;
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return; io.disconnect();
        var t0 = null; (function passo(t) { if (t0 === null) t0 = t; var p = Math.min((t - t0) / 900, 1);
          e.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(passo); else { e.textContent = alvo; e.classList.add('pulou'); } })(performance.now());
      }); io.observe(e);
    });
  }
  // galeria: sem menu de contexto nas imagens (só dificulta salvar)
  document.querySelectorAll('.grupo img').forEach(function (i) { i.addEventListener('contextmenu', function (e) { e.preventDefault(); }); });
})();
