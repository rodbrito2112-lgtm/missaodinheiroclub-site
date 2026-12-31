(function () {
  'use strict';
  var cfg = {
    leadEndpoint: 'https://assets.mailerlite.com/jsonp/2805335/forms/204441931417126597/subscribe',
    guiaPdfUrl: '../livro/assets/guia-gratuito-3-descobertas.pdf'
  };
  function bind(vals) {
    Object.keys(vals).forEach(function (k) {
      document.querySelectorAll('[data-bind="' + k + '"]').forEach(function (el) { el.textContent = vals[k]; });
    });
  }
  document.querySelectorAll('[data-guia]').forEach(function (a) { a.href = cfg.guiaPdfUrl; });

  var form = document.getElementById('lead-form');
  if (form && !cfg.leadEndpoint) {
    var fw = document.getElementById('lead-form-wrap');
    var sw = document.getElementById('lead-sent');
    if (fw && sw) {
      fw.hidden = true;
      var titulo = sw.querySelector('p');
      if (titulo) titulo.textContent = 'O guia é grátis e não pede cadastro.';
      var copia = document.getElementById('lead-sent-copy');
      if (copia) copia.hidden = true;
      sw.hidden = false;
    }
    form = null;
  }
  if (form) {
    var errWrap = document.getElementById('lead-error-wrap');
    var formWrap = document.getElementById('lead-form-wrap');
    var sentWrap = document.getElementById('lead-sent');
    var showError = function (msg, campo) {
      bind({ leadError: msg });
      errWrap.hidden = !msg;
      ['email', 'consentimento'].forEach(function (n) {
        var el = form.elements[n];
        if (el) el.setAttribute('aria-invalid', n === campo ? 'true' : 'false');
      });
      if (campo && form.elements[campo]) form.elements[campo].focus();
    };
    form.addEventListener('input', function () { showError(''); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nome = (form.elements.nome.value || '').trim();
      var email = (form.elements.email.value || '').trim();
      var consent = form.elements.consentimento.checked;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError('Digite um e-mail válido, como nome@exemplo.com.', 'email'); return; }
      if (!consent) { showError('Marque a caixa para receber o guia por e-mail.', 'consentimento'); return; }
      var btn = form.querySelector('button[type="submit"], button:not([type])');
      if (btn) btn.disabled = true;
      var done = function () {
        bind({ leadEmail: email });
        var primeiro = nome.split(' ')[0];
        var titulo = sentWrap.querySelector('p');
        if (titulo) titulo.textContent = primeiro ? 'Pronto, ' + primeiro + '! Seu guia está liberado.' : 'Pronto! Seu guia está liberado.';
        formWrap.hidden = true;
        var copy = document.getElementById('lead-sent-copy');
        if (copy && !cfg.leadEndpoint) copy.hidden = true;
        sentWrap.hidden = false;
      };
      if (!cfg.leadEndpoint) { done(); return; }
      var dados = new FormData();
      dados.append('fields[email]', email);
      if (nome) dados.append('fields[name]', nome);
      var origemLead = 'organico';
      try { origemLead = sessionStorage.getItem('mdc_origem') || 'organico'; } catch (e) {}
      dados.append('fields[origem]', origemLead);
      dados.append('ml-submit', '1');
      dados.append('anticsrf', 'true');
      var concluir = function () {
        if (window.gtag) window.gtag('event', 'generate_lead', { local: 'guia_gratis' });
        if (window.mdcPixel) window.mdcPixel('Lead', { content_name: 'guia gratis' });
        done();
      };
      fetch(cfg.leadEndpoint, { method: 'POST', body: dados }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json().catch(function () { return {}; });
      }).then(function (j) {
        if (j && j.success === false) throw new Error('recusado');
        concluir();
      }).catch(function () {
        if (btn) btn.disabled = false;
        showError('Não conseguimos enviar agora. Tente de novo em instantes.');
      });
    });
  }
})();
