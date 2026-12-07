/* Página da isca NATAL: download direto e sem condição. Venda do livro pelo botão de compra (origem no sck, ig-dm-natal quando vem do direct). */
(function () {
  'use strict';
  var F = window.MDC_FERRAMENTA;
  var el = function (id) { return document.getElementById(id); };

  var origem = 'natal';
  try { origem = sessionStorage.getItem('mdc_origem') || 'natal'; } catch (e) {}

  el('baixar').addEventListener('click', function () { if (window.gtag) window.gtag('event', 'isca_download', { isca: 'natal' }); });

  F.checkout(origem);
})();
