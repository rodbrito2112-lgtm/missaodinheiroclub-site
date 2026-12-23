(function () {
  'use strict';
  var Q = window.QUIZ, cfg = window.MDC_CONFIG || {};
  var raiz = document.getElementById('quiz');
  var respostas = {}, passo = -1; // -1 abertura; 0..6 perguntas; 7 resultado
  var total = Q.perguntas.length;

  // GA: só quiz_inicio, quiz_pergunta_N (número) e quiz_fim. Sem resposta, idade nem caminho. Nada vai à Meta.
  function ev(nome, dados) { try { if (window.gtag) window.gtag('event', nome, dados || {}); } catch (e) {} }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  function linkCompra() {
    var origem = 'diagnostico';
    try { origem = sessionStorage.getItem('mdc_origem') || 'diagnostico'; } catch (e) {}
    origem = origem.replace(/^meta_livro/, 'meta_diag');
    if (origem === 'organico' || origem === 'meta_casa') origem = 'diagnostico';
    try { var u = new URL(cfg.checkoutUrl); u.searchParams.set('sck', origem.slice(0, 30)); return u.toString(); } catch (e) { return cfg.checkoutUrl || '#'; }
  }

  // A pergunta 7 decide o caminho (regra da Copy). A 2 acrescenta uma linha; a 1 escolhe a adaptação da idade.
  function caminho() { return Q.caminhoDoObjetivo[respostas.objetivo]; }

  function foco() { var h = raiz.querySelector('h1, h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } window.scrollTo(0, 0); }

  function abertura() {
    raiz.innerHTML = '';
    var c = el('section', 'qz-tela');
    c.appendChild(el('h1', 'qz-titulo', Q.abertura.titulo));
    c.appendChild(el('p', 'qz-texto', Q.abertura.texto));
    var b = el('button', 'qz-btn', Q.abertura.botao); b.type = 'button';
    b.addEventListener('click', function () { ev('quiz_inicio'); passo = 0; pergunta(); });
    c.appendChild(b);
    c.appendChild(el('p', 'qz-peq', Q.abertura.linha));
    raiz.appendChild(c); foco();
  }

  function pergunta() {
    var p = Q.perguntas[passo]; raiz.innerHTML = '';
    var c = el('section', 'qz-tela');
    c.appendChild(el('p', 'qz-prog', 'Pergunta ' + (passo + 1) + ' de ' + total));
    var barra = el('div', 'qz-barra'); barra.setAttribute('role', 'progressbar'); barra.setAttribute('aria-valuemin', '0'); barra.setAttribute('aria-valuemax', String(total)); barra.setAttribute('aria-valuenow', String(passo + 1)); barra.setAttribute('aria-label', 'Progresso do quiz');
    var fill = el('div', 'qz-fill'); fill.style.width = ((passo + 1) / total * 100) + '%'; barra.appendChild(fill); c.appendChild(barra);
    c.appendChild(el('h2', 'qz-pergunta', p.texto));
    if (p.ajuda) c.appendChild(el('p', 'qz-ajuda', p.ajuda));
    var ver = null;
    var lista = el('div', 'qz-ops'); lista.setAttribute('role', 'radiogroup'); lista.setAttribute('aria-label', p.texto);
    p.opcoes.forEach(function (o) {
      var b = el('button', 'qz-op', o); b.type = 'button'; b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', respostas[p.id] === o ? 'true' : 'false');
      if (respostas[p.id] === o) b.classList.add('on');
      b.addEventListener('click', function () {
        if (passo === total - 1) {
          lista.querySelectorAll('.qz-op').forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-checked', 'false'); });
          b.classList.add('on'); b.setAttribute('aria-checked', 'true'); respostas[p.id] = o; if (ver) ver.disabled = false; return;
        }
        b.classList.add('on'); b.setAttribute('aria-checked', 'true'); responder(p, o);
      });
      lista.appendChild(b);
    });
    c.appendChild(lista);
    if (passo === total - 1) { ver = el('button', 'qz-btn', Q.botaoFinal); ver.type = 'button'; ver.disabled = !respostas[p.id]; ver.addEventListener('click', function () { responder(p, respostas[p.id]); }); c.appendChild(ver); }
    if (passo > 0) { var v = el('button', 'qz-voltar', 'Voltar'); v.type = 'button'; v.addEventListener('click', function () { passo--; pergunta(); }); c.appendChild(v); }
    raiz.appendChild(c); foco();
  }

  function responder(p, valor) {
    respostas[p.id] = valor;
    ev('quiz_pergunta_' + (passo + 1));
    window.setTimeout(function () { passo++; if (passo >= total) resultado(); else pergunta(); }, 160);
  }

  function resultado() {
    var k = caminho(), cm = Q.caminhos[k], o = Q.oferta, ms = cm.missao;
    ev('quiz_fim');
    raiz.innerHTML = '';
    var c = el('section', 'qz-tela qz-res');
    c.setAttribute('data-clarity-mask', 'True'); // Clarity: o bloco de resultado fica mascarado nas gravações
    c.appendChild(el('p', 'qz-prog', 'Seu resultado'));
    c.appendChild(el('h2', 'qz-pergunta', 'Seu ponto de partida: ' + cm.nome));
    c.appendChild(el('p', 'qz-texto', cm.texto));
    if (Q.linhaSituacao[respostas.situacao]) c.appendChild(el('p', 'qz-texto', Q.linhaSituacao[respostas.situacao]));
    c.appendChild(el('h3', 'qz-sub', 'Missão de hoje: ' + ms.titulo));
    var ol = el('ol', 'qz-lista'); ms.passos.forEach(function (t) { ol.appendChild(el('li', null, t)); }); c.appendChild(ol);
    var ni = el('p', 'qz-nota'); var st = el('strong', null, 'Na idade dele (' + respostas.idade + '): '); ni.appendChild(st); ni.appendChild(document.createTextNode(cm.idade[respostas.idade])); c.appendChild(ni);
    if (respostas.recebe === 'Ainda não') c.appendChild(el('p', 'qz-nota', Q.notaFichas));
    if (respostas.adulto === 'Meu próprio dinheiro também está bagunçado') c.appendChild(el('p', 'qz-nota', Q.dicaAdulto));
    var of = el('div', 'qz-oferta');
    of.appendChild(el('p', 'qz-liga', o.ligacao));
    of.appendChild(el('p', 'qz-texto', o.titulo));
    var img = el('img', 'qz-capa'); img.src = '../livro/assets/pacote-completo-800.webp'; img.width = 800; img.height = 553; img.alt = 'O guia do método, os 16 cartões de missão, o mapa por idade e a planilha'; of.appendChild(img);
    of.appendChild(el('p', 'qz-linha', o.entrega));
    of.appendChild(el('p', 'qz-preco', o.preco));
    var a = el('a', 'qz-btn', o.botao); a.href = linkCompra(); a.target = '_blank'; a.rel = 'noopener'; of.appendChild(a);
    of.appendChild(el('p', 'qz-peq', o.abaixo));
    var l = el('a', 'qz-link', o.link); l.href = '../livro/'; of.appendChild(l);
    c.appendChild(of);
    var v = el('button', 'qz-voltar', 'Voltar às perguntas'); v.type = 'button'; v.addEventListener('click', function () { passo = total - 1; pergunta(); }); c.appendChild(v);
    c.appendChild(el('p', 'qz-peq', o.rodape));
    raiz.appendChild(c); foco();
  }

  abertura();
})();
