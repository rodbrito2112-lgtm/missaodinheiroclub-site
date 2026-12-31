/* Funções comuns das ferramentas grátis para pais (/mesada/ e /sonho/).
 * Tudo roda no navegador: nenhum número ou texto digitado é guardado ou enviado. */
window.MDC_FERRAMENTA = (function () {
  'use strict';
  function reais(v) {
    var c = Math.round(v * 100) / 100;
    return 'R$ ' + c.toLocaleString('pt-BR', { minimumFractionDigits: c % 1 ? 2 : 0, maximumFractionDigits: 2 });
  }
  function bind(vals) {
    Object.keys(vals).forEach(function (k) {
      document.querySelectorAll('[data-bind="' + k + '"]').forEach(function (el) { el.textContent = vals[k]; });
    });
  }
  // Mede só que a ferramenta foi usada (se a pessoa aceitou os cookies). Nenhum valor digitado vai junto.
  var usada = false;
  function usou(nome) {
    if (usada) return;
    usada = true;
    if (window.gtag) window.gtag('event', nome + '_uso');
  }
  function checkout(padrao) {
    try { var og = sessionStorage.getItem('mdc_origem'); if (!og || og === 'organico') sessionStorage.setItem('mdc_origem', padrao); } catch (e) {}
  }
  return { reais: reais, bind: bind, usou: usou, checkout: checkout };
})();
