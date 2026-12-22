/* Comportamento do site: simulador de juros compostos, formulário do guia e links de compra. */
(function () {
  'use strict';
  var cfg = window.MDC_CONFIG || {};

  /* ---------- Simulador ---------- */
  var state = { monthly: 330, start: 20, rate: 12 };
  var FIM = 50; // idade final da simulação (a mesma do vídeo de vendas, VSL 2.5)
  var RATES = [6, 8, 10, 12];

  function money(v) {
    if (v >= 1000000) return 'R$ ' + (v / 1000000).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' mi';
    if (v >= 10000) return 'R$ ' + Math.round(v / 1000).toLocaleString('pt-BR') + ' mil';
    return 'R$ ' + Math.round(v).toLocaleString('pt-BR');
  }

  // Aportes ao fim de cada mês; taxa anual efetiva convertida na mensal equivalente.
  function series(monthly, start, rate) {
    var i = Math.pow(1 + rate / 100, 1 / 12) - 1;
    var pts = [];
    for (var age = start; age <= FIM; age++) {
      var n = (age - start) * 12;
      var bal = n === 0 ? 0 : monthly * (Math.pow(1 + i, n) - 1) / i;
      pts.push({ age: age, bal: bal, dep: monthly * n });
    }
    return pts;
  }

  function computeSim() {
    var monthly = state.monthly, start = state.start, rate = state.rate;
    var pts = series(monthly, start, rate);
    var lateStart = Math.min(start + 15, FIM - 1);
    var late = series(monthly, lateStart, rate);
    var last = pts[pts.length - 1];
    var lateLast = late[late.length - 1];
    var maxV = Math.max(last.bal, 1) * 1.05;
    var X0 = 70, X1 = 630, Y0 = 300, Y1 = 20;
    function sx(age) { return X0 + (age - start) / Math.max(FIM - start, 1) * (X1 - X0); }
    function sy(v) { return Y0 - v / maxV * (Y0 - Y1); }
    function line(arr, key) {
      return arr.map(function (p, k) { return (k ? 'L' : 'M') + sx(p.age).toFixed(1) + ' ' + sy(p[key]).toFixed(1); }).join(' ');
    }
    var balPath = line(pts, 'bal');
    var ratio = lateLast.bal > 0 ? last.bal / lateLast.bal : 0;
    return {
      monthlyFmt: 'R$ ' + monthly.toLocaleString('pt-BR'),
      startLabel: start + ' anos',
      finalFmt: money(last.bal),
      depositFmt: money(last.dep),
      gainFmt: money(last.bal - last.dep),
      yTop: money(maxV),
      yMid: money(maxV / 2),
      xStart: start + ' anos',
      xMid: Math.round((start + FIM) / 2) + ' anos',
      balPath: balPath,
      areaPath: balPath + ' L' + X1 + ' ' + Y0 + ' L' + X0 + ' ' + Y0 + ' Z',
      depPath: line(pts, 'dep'),
      latePath: line(late, 'bal'),
      lateLegend: 'Começando 15 anos depois, aos ' + lateStart,
      chartLabel: 'Gráfico do saldo acumulado de ' + money(monthly) + ' por mês, dos ' + start + ' aos ' + FIM + ' anos, chegando a ' + money(last.bal) + '.',
      insight: ratio > 1
        ? 'Com o mesmo valor por mês, quem começa aos ' + start + ' termina com ' + money(last.bal) + '. Quem deixa para os ' + lateStart + ' chega a ' + money(lateLast.bal) + ', cerca de ' + ratio.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' vezes menos. Não é falta de dinheiro. É falta de tempo. E tempo é o que você ainda pode dar ao seu filho.'
        : 'Ajuste a idade para comparar.',
      waitCostFmt: money(Math.max(last.bal - lateLast.bal, 0))
    };
  }

  function bind(vals) {
    Object.keys(vals).forEach(function (k) {
      document.querySelectorAll('[data-bind="' + k + '"]').forEach(function (el) { el.textContent = vals[k]; });
      document.querySelectorAll('[data-bind-d="' + k + '"]').forEach(function (el) { el.setAttribute('d', vals[k]); });
      document.querySelectorAll('[data-bind-aria-label="' + k + '"]').forEach(function (el) { el.setAttribute('aria-label', vals[k]); });
    });
  }

  function renderRates() {
    var box = document.getElementById('sim-rates');
    if (!box) return;
    box.innerHTML = '';
    RATES.forEach(function (r) {
      var on = r === state.rate;
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = r + '%';
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.style.cssText = 'font: inherit; font-weight: 600; font-size: 15px; min-width: 64px; min-height: 44px; padding: 10px 14px; border-radius: 999px; border: 1.5px solid #09274D; cursor: pointer; background: ' + (on ? '#09274D' : '#FFFFFF') + '; color: ' + (on ? '#FFFFFF' : '#09274D');
      b.addEventListener('click', function () { state.rate = r; renderSim(); });
      box.appendChild(b);
    });
  }

  var inMonthly = document.getElementById('sim-monthly');
  var inStart = document.getElementById('sim-start');

  function renderSim() {
    renderRates();
    bind(computeSim());
    // Leitores de tela ouvem "R$ 330 por mês" e "20 anos", não só o número
    if (inMonthly) inMonthly.setAttribute('aria-valuetext', 'R$ ' + state.monthly.toLocaleString('pt-BR') + ' por mês');
    if (inStart) inStart.setAttribute('aria-valuetext', state.start + ' anos');
  }

  if (inMonthly) inMonthly.addEventListener('input', function (e) { state.monthly = Number(e.target.value); renderSim(); });
  if (inStart) inStart.addEventListener('input', function (e) { state.start = Number(e.target.value); renderSim(); });
  renderSim();

  /* ---------- Botões "Quero o livro": levam ao preço e ao botão de compra ---------- */
  // Sem isso, o link #oferta para no topo da seção (foto e lista) e o botão de compra fica fora da tela.
  // Enquadra do preço até a garantia; se não couber na tela, mostra o preço no topo, com o botão logo abaixo.
  var compra = document.getElementById('compra');
  if (compra) {
    document.querySelectorAll('a[href="#oferta"]:not([data-checkout])').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var botao = document.querySelector('[data-checkout]');
        var fim = (botao && botao.nextElementSibling) || botao || compra;
        var topo = compra.getBoundingClientRect().top + window.pageYOffset;
        var base = fim.getBoundingClientRect().bottom + window.pageYOffset;
        var alto = window.innerHeight;
        var y = base - topo + 32 <= alto ? topo - (alto - (base - topo)) / 2 : topo - 16;
        var calmo = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: Math.max(y, 0), behavior: calmo ? 'auto' : 'smooth' });
        if (history.replaceState) history.replaceState(null, '', '#oferta');
        if (botao) botao.focus({ preventScroll: true });
      });
    });
  }

  /* ---------- Links de compra ---------- */
  if (cfg.checkoutUrl) {
    // Origem da visita (gravada pelo medicao.js) vai no parâmetro sck, que a Hotmart mostra em cada venda.
    var origem = 'organico';
    try { origem = sessionStorage.getItem('mdc_origem') || 'organico'; } catch (e) {}
    var linkCompra = cfg.checkoutUrl;
    try { var u = new URL(cfg.checkoutUrl); u.searchParams.set('sck', origem); linkCompra = u.toString(); } catch (e) {}
    document.querySelectorAll('[data-checkout]').forEach(function (a) {
      a.href = linkCompra;
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }
  if (cfg.guiaPdfUrl) {
    document.querySelectorAll('[data-guia]').forEach(function (a) { a.href = cfg.guiaPdfUrl; });
  }

  /* ---------- Formulário do guia grátis ---------- */
  var form = document.getElementById('lead-form');
  // Sem ferramenta de e-mail (leadEndpoint vazio), não pedimos nome nem e-mail: o guia é baixado direto.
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
        // Sem nome: "Pronto! Seu guia está liberado." (sem vírgula solta)
        var primeiro = nome.split(' ')[0];
        var titulo = sentWrap.querySelector('p');
        if (titulo) titulo.textContent = primeiro ? 'Pronto, ' + primeiro + '! Seu guia está liberado.' : 'Pronto! Seu guia está liberado.';
        formWrap.hidden = true;
        var copy = document.getElementById('lead-sent-copy');
        if (copy && !cfg.leadEndpoint) copy.hidden = true; // sem ferramenta de e-mail, não prometer envio
        sentWrap.hidden = false;
      };
      if (!cfg.leadEndpoint) { done(); return; }
      // Formulário do MailerLite (endereço público ".../forms/<id>/subscribe"; nenhuma chave fica no site).
      // Sem double opt-in (no plano grátis a confirmação só sai em inglês): o aceite fica na caixa desmarcada do formulário.
      var dados = new FormData();
      dados.append('fields[email]', email);
      if (nome) dados.append('fields[name]', nome);
      // Canal de chegada (o mesmo rótulo do sck, gravado pelo medicao.js): google, meta_livro, email, organico...
      var origemLead = 'organico';
      try { origemLead = sessionStorage.getItem('mdc_origem') || 'organico'; } catch (e) {}
      dados.append('fields[origem]', origemLead);
      dados.append('ml-submit', '1');
      dados.append('anticsrf', 'true');
      var concluir = function () {
        // Medição: só chega ao Google se a pessoa aceitou os cookies (o medicao.js segura o resto). Sem dado pessoal.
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

/* ---------- Livro que vira página (#por-dentro) ---------- */
(function () {
  'use strict';
  var livro = document.querySelector('[data-lf-livro]');
  if (!livro) return;
  var folhas = Array.prototype.slice.call(livro.querySelectorAll('.lf-folha'));
  var setas = document.querySelectorAll('[data-lf]');
  var leg = document.querySelector('[data-lf-leg]');
  var textos = Array.prototype.slice.call(document.querySelectorAll('.lf-textos li'));
  var n = 0, total = folhas.length; // n = folhas viradas (0 a total)

  function mostrar() {
    folhas.forEach(function (f, i) {
      var virada = i < n;
      f.classList.toggle('virada', virada);
      f.style.zIndex = virada ? (i + 1) : (total - i);
    });
    // livro fechado: capa centrada; no fim, a última página centrada
    var dx = n === 0 ? -25 : (n === total ? 25 : 0);
    livro.style.transform = 'translateX(' + dx + '%)';
    // legenda: página da esquerda (verso da última virada) e da direita (frente da próxima)
    var esq = n > 0 ? 2 * n - 1 : -1, dir = n < total ? 2 * n : -1;
    var partes = [esq, dir].filter(function (k) { return k >= 0; });
    leg.innerHTML = '';
    partes.forEach(function (k) {
      var p = document.createElement('p');
      var s = document.createElement('strong');
      s.textContent = textos[k].querySelector('strong').textContent;
      p.appendChild(s);
      p.appendChild(document.createTextNode(textos[k].textContent.replace(s.textContent, '').trim()));
      leg.appendChild(p);
    });
    setas.forEach(function (b) {
      var d = Number(b.getAttribute('data-lf'));
      b.disabled = (d < 0 && n === 0) || (d > 0 && n === total);
    });
  }
  function ir(d) { n = Math.max(0, Math.min(total, n + d)); mostrar(); }

  setas.forEach(function (b) { b.addEventListener('click', function () { ir(Number(b.getAttribute('data-lf'))); }); });
  livro.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); ir(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); ir(-1); }
  });
  // clique na metade direita avança; na esquerda volta; arrastar também vira
  var x0 = null, moveu = false;
  livro.addEventListener('pointerdown', function (e) { x0 = e.clientX; moveu = false; });
  livro.addEventListener('pointermove', function (e) { if (x0 !== null && Math.abs(e.clientX - x0) > 12) moveu = true; });
  livro.addEventListener('pointerup', function (e) {
    if (x0 === null) return;
    var dx = e.clientX - x0; x0 = null;
    if (moveu && Math.abs(dx) > 40) { ir(dx < 0 ? 1 : -1); return; }
    if (!moveu) {
      var r = livro.getBoundingClientRect();
      ir(e.clientX > r.left + r.width / 2 ? 1 : -1);
    }
  });
  livro.addEventListener('pointercancel', function () { x0 = null; });
  mostrar();
})();

/* Barra de compra fixa (versão B): aparece na primeira rolagem, fica acima da faixa de cookies e some na oferta e no rodapé */
(function () {
  var b = document.querySelector('[data-barra]'); if (!b) return;
  var oferta = document.getElementById('oferta'), rodape = document.querySelector('footer');
  var heroEl = document.querySelector('.hb-p0'), simEl = document.getElementById('simulador');
  b.hidden = false;
  var rolou = false, naOferta = false, noRodape = false, noSim = false, noHero = !!heroEl;
  function atualiza() {
    var av = document.querySelector('.mdc-cookies:not([hidden])');
    var cheio = !!(av && av.classList.contains('mdc-cheio'));
    b.style.bottom = (av && !cheio) ? av.offsetHeight + 'px' : '0';
    b.classList.toggle('on', (heroEl ? !noHero : rolou) && !naOferta && !noRodape && !noSim && !cheio);
  }
  window.addEventListener('scroll', function () { rolou = window.pageYOffset > 60; atualiza(); }, { passive: true });
  window.addEventListener('resize', atualiza);
  if ('IntersectionObserver' in window) {
    if (oferta) new IntersectionObserver(function (e) { naOferta = e[0].isIntersecting; atualiza(); }).observe(oferta);
    if (heroEl) new IntersectionObserver(function (e) { noHero = e[0].isIntersecting; atualiza(); }).observe(heroEl);
    if (simEl) new IntersectionObserver(function (e) { noSim = e[0].isIntersecting; atualiza(); }).observe(simEl);
    if (rodape) new IntersectionObserver(function (e) { noRodape = e[0].isIntersecting; atualiza(); }).observe(rodape);
  }
  setInterval(atualiza, 400);
})();

/* Bônus lado a lado: setas movem um cartão por vez */
(function () {
  var raiz = document.querySelector('[data-bn]'); if (!raiz) return;
  var faixa = raiz.querySelector('[data-bn-faixa]'), ant = raiz.querySelector('.bn-ant'), prox = raiz.querySelector('.bn-prox');
  function passo() { var f = faixa.children[0]; return f ? f.getBoundingClientRect().width + 24 : 300; }
  function estado() {
    ant.disabled = faixa.scrollLeft < 8;
    prox.disabled = faixa.scrollLeft + faixa.clientWidth >= faixa.scrollWidth - 8;
  }
  [ant, prox].forEach(function (b) {
    b.addEventListener('click', function () { faixa.scrollBy({ left: passo() * Number(b.getAttribute('data-bn-dir')), behavior: 'smooth' }); });
  });
  faixa.addEventListener('scroll', function () { window.requestAnimationFrame(estado); }, { passive: true });
  faixa.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { prox.click(); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { ant.click(); e.preventDefault(); }
  });
  window.addEventListener('resize', estado); estado();
})();


/* Abas das peças do método (#por-dentro) */
(function () {
  var abas = Array.prototype.slice.call(document.querySelectorAll('.pd-abas [data-pd]'));
  if (!abas.length) return;
  function abrir(b, foco) {
    abas.forEach(function (x) {
      var on = x === b;
      x.setAttribute('aria-selected', on ? 'true' : 'false');
      x.tabIndex = on ? 0 : -1;
      document.getElementById('pd-p-' + x.getAttribute('data-pd')).hidden = !on;
    });
    if (foco) b.focus();
  }
  abas.forEach(function (b, i) {
    b.addEventListener('click', function () { abrir(b); });
    b.addEventListener('keydown', function (e) {
      var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (k) { e.preventDefault(); abrir(abas[(i + k + abas.length) % abas.length], true); }
    });
  });
})();
