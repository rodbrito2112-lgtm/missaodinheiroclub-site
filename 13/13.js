/* Página do checklist do 13º (grátis pelo Direct JANEIRO): download direto e sem condição. Venda do livro pelo botão de compra (origem no sck). */
(function () {
  'use strict';
  var F = window.MDC_FERRAMENTA;
  var el = function (id) { return document.getElementById(id); };
  var origem = '13o';
  try { origem = sessionStorage.getItem('mdc_origem') || '13o'; } catch (e) {}

  el('baixar').addEventListener('click', function () { if (window.gtag) window.gtag('event', 'isca_download', { isca: 'checklist-13o' }); });

  F.checkout(origem);
})();
