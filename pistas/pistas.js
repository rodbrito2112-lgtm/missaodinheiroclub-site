/* Página de venda do Pistas (para adultos). O botão leva ao checkout da Hotmart com sck=meta_pistas. Nunca linka o jogo. */
(function () {
  'use strict';
  /* Checkout do Pistas R$ 27,97 (produto 9004055, preço base iccs8sve), confirmado pela Estratégia em 13/12. NÃO usar a oferta 6tixbcq6 (R$ 17,90, só bump). */
  var CHECKOUT_PISTAS = 'https://pay.hotmart.com/I108547624A?off=iccs8sve';
  var links = document.querySelectorAll('[data-comprar]');
  var url = CHECKOUT_PISTAS;
  try { var u = new URL(CHECKOUT_PISTAS); u.searchParams.set('sck', 'meta_pistas'); url = u.toString(); } catch (e) {}
  links.forEach(function (a) {
    if (url) a.setAttribute('href', url);
    a.addEventListener('click', function () { if (window.gtag) window.gtag('event', 'begin_checkout', { origem: 'meta_pistas' }); });
  });
})();
