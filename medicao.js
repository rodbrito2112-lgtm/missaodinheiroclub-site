/*
 * Medição de visitas do site Missão Dinheiro Club (Google Analytics 4) com consentimento (LGPD).
 *
 * Como funciona:
 * - Enquanto GA_ID estiver vazio, nada acontece: sem aviso e sem medição.
 * - Com GA_ID preenchido, aparece um aviso com "Aceitar" e "Recusar".
 *   O Google Analytics só é carregado depois de "Aceitar" (Consent Mode v2, tudo negado por padrão).
 * - Anúncios ficam sempre negados. Nenhum evento leva nome, e-mail ou qualquer dado pessoal.
 * - O link "Preferências de cookies" no rodapé reabre o aviso.
 */
/*
 * Origem da visita para o relatório de vendas da Hotmart (parâmetro sck do checkout).
 * Lê só a UTM do endereço de chegada e guarda um rótulo de canal (google, meta_casa, meta_livro, meta_vsl, meta_tempo, email, ig-dm-<palavra>, video-<campanha> ou organico)
 * no sessionStorage, que some quando a aba é fechada. Não usa cookie e não guarda nenhum dado pessoal.
 * Funciona sem o aceite de cookies, porque não identifica ninguém e não vai para o Google.
 */
(function () {
  try {
    var q = new URLSearchParams(location.search);
    var fonte = (q.get('utm_source') || '').toLowerCase();
    if (!fonte) return;
    var conteudo = (q.get('utm_content') || '').toLowerCase();
    var meio = (q.get('utm_medium') || '').toLowerCase();
    var campanha = (q.get('utm_campaign') || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    // Anúncios do R3/R4: o código do anúncio (utm_content) vai junto no sck (só a-z, 0-9 e _, até 30 caracteres).
    var codigo = conteudo.replace(/[^a-z0-9]/g, '').slice(0, 14);
    var sckUrl = (q.get('sck') || '').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 30);
    var origem = fonte === 'google' ? 'google'
      : fonte === 'meta' ? (campanha === 'livrovenda' && codigo ? 'meta_livro_' + codigo
        : campanha === 'pistasvenda' && codigo ? 'meta_pistas_' + codigo
        : conteudo === 'livro' ? 'meta_livro' : conteudo === 'vsl' ? 'meta_vsl' : conteudo === 'tempo' ? 'meta_tempo' : (sckUrl || 'meta_casa'))
      : fonte === 'email' ? 'email'
      : fonte === 'instagram' && meio === 'dm' ? 'ig-dm-' + (conteudo.replace(/[^a-z0-9]/g, '') || 'geral')
      : fonte === 'bio' ? 'bio-' + (meio.replace(/[^a-z0-9]/g, '') || 'geral')
      : fonte === 'video_organico' && campanha ? 'video-' + campanha
      : 'organico';
    sessionStorage.setItem('mdc_origem', origem.slice(0, 30));
  } catch (e) {}
})();

(function () {
  'use strict';

  // ID de medição do GA4 (formato G-XXXXXXXXXX). Vem da propriedade "Missão Dinheiro Club".
  var GA_ID = 'G-RQFP60SYDZ';

  // ID do Meta Pixel (só números, lido no Gerenciador de Eventos). Enquanto for 'PIXEL_ID' o pixel não existe:
  // nada é carregado e o aviso de cookies continua falando só do Google Analytics.
  var PIXEL_ID = '1507641938097273';
  // O pixel só roda nestas páginas, todas para adultos. Nunca em /jogo/ nem em qualquer página ou tela para criança.
  var PAGINAS_PIXEL = ['/', '/livro/', '/links/', '/idade/', '/mercado/', '/simulador/', '/mesada/', '/sonho/', '/natal/', '/bonus-natal/', '/13/', '/pistas/'];
  var caminho = location.pathname.replace(/index\.html$/, '');
  var PIXEL_NA_PAGINA = /^[0-9]{8,20}$/.test(PIXEL_ID) && PAGINAS_PIXEL.indexOf(caminho) > -1;

  var CHAVE = 'mdc_consentimento';
  var VALIDADE_DIAS = 365;

  var script = document.currentScript;
  var raiz = script ? new URL('./', script.src).href : '/';

  function lerEscolha() {
    try {
      var r = JSON.parse(localStorage.getItem(CHAVE) || 'null');
      if (!r || (Date.now() - r.d) > VALIDADE_DIAS * 864e5) return null;
      return r.v;
    } catch (e) { return null; }
  }
  function salvarEscolha(v) {
    try { localStorage.setItem(CHAVE, JSON.stringify({ v: v, d: Date.now() })); } catch (e) {}
  }
  // Anúncios (Meta) são uma finalidade separada: têm escolha própria e nunca ficam marcados por padrão.
  var CHAVE_META = 'mdc_consentimento_meta';
  function lerEscolhaMeta() {
    try {
      var r = JSON.parse(localStorage.getItem(CHAVE_META) || 'null');
      if (!r || (Date.now() - r.d) > VALIDADE_DIAS * 864e5) return null;
      return r.v;
    } catch (e) { return null; }
  }
  function salvarEscolhaMeta(v) {
    try { localStorage.setItem(CHAVE_META, JSON.stringify({ v: v, d: Date.now() })); } catch (e) {}
  }

  // Sem ID: esconde o link de preferências e não faz mais nada.
  if (!GA_ID) {
    document.addEventListener('DOMContentLoaded', function () {
      document.querySelectorAll('[data-cookies]').forEach(function (el) { el.hidden = true; });
    });
    return;
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });

  // ---------- Meta Pixel (decisão do Rodrigo, 15/12: carrega na abertura, só nas páginas da lista; quem recusa desliga e apaga _fbp/_fbc) ----------
  // Eventos: PageView (toda página da lista), ViewContent (/livro/ e /pistas/) e Lead (cadastro no MailerLite concluído, via window.mdcPixel).
  // Nenhum evento leva e-mail, nome ou dado digitado: a configuração automática e a correspondência avançada ficam desligadas.
  var pixelCarregado = false;
  function ligarPixel() {
    if (!PIXEL_NA_PAGINA) return;
    if (pixelCarregado) { if (window.fbq) window.fbq('consent', 'grant'); return; }
    pixelCarregado = true;
    /* eslint-disable */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('set', 'autoConfig', false, PIXEL_ID);
    window.fbq('init', PIXEL_ID);
    window.fbq('track', 'PageView');
    if (caminho === '/livro/') window.fbq('track', 'ViewContent', { content_name: 'livro', content_type: 'product', value: 27.97, currency: 'BRL' });
    if (caminho === '/pistas/') window.fbq('track', 'ViewContent', { content_name: 'pistas', content_type: 'product', value: 27.97, currency: 'BRL' });
  }
  function desligarPixel() {
    if (window.fbq) window.fbq('consent', 'revoke');
    var dominios = ['', location.hostname, '.' + location.hostname.replace(/^www\./, '')];
    document.cookie.split(';').forEach(function (c) {
      var nome = c.split('=')[0].trim();
      if (nome !== '_fbp' && nome !== '_fbc') return;
      dominios.forEach(function (d) {
        document.cookie = nome + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }
  // Para as outras páginas chamarem (ex.: Lead depois do cadastro). Só envia com aceite e com o pixel ligado.
  window.mdcPixel = function (nome, dados) {
    if (!PIXEL_NA_PAGINA || !pixelCarregado || lerEscolhaMeta() === 'recusado' || !window.fbq) return;
    if (dados) window.fbq('track', nome, dados); else window.fbq('track', nome);
  };

  var carregado = false;
  function ligar() {
    gtag('consent', 'update', { analytics_storage: 'granted' });
    if (carregado) return;
    carregado = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
  }

  function apagarCookiesGA() {
    var dominios = ['', location.hostname, '.' + location.hostname.replace(/^www\./, '')];
    document.cookie.split(';').forEach(function (c) {
      var nome = c.split('=')[0].trim();
      if (nome.indexOf('_ga') !== 0) return;
      dominios.forEach(function (d) {
        document.cookie = nome + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }
  function desligar() {
    gtag('consent', 'update', { analytics_storage: 'denied' });
    apagarCookiesGA();
  }

  // ---------- Eventos (só são enviados com consentimento) ----------
  function evento(nome, el) {
    if (lerEscolha() !== 'aceito') return;
    var secao = el.closest('section[id], header, footer');
    var local = secao ? (secao.id || secao.tagName.toLowerCase()) : 'pagina';
    gtag('event', nome, { local: local });
  }
  function classificar(href) {
    if (!href) return null;
    if (/trilha-missao-dinheiro/.test(href)) return 'jogar_gratis';
    if (/sub_confirmation=1/.test(href)) return 'inscrever_canal';
    if (/youtu\.be\/|youtube\.com\/(watch|shorts)/.test(href)) return 'ver_youtube';
    if (/hotmart\.com|pay\.hotmart|go\.hotmart/.test(href)) return 'ir_hotmart';
    return null;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (a) {
      var nome = classificar(a.href);
      if (nome) evento(nome, a);
      if (nome === 'ir_hotmart' && window.mdcPixel) window.mdcPixel('InitiateCheckout', { content_name: caminho === '/pistas/' ? 'pistas' : 'livro', content_type: 'product', value: 27.97, currency: 'BRL' });
      return;
    }
    var play = e.target.closest('#video-play');
    if (play) evento('assistir_episodio', play);
  }, true);

  // ---------- Aviso de cookies ----------
  var css = '' +
    '.mdc-cookies{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:520px;margin:0 auto;' +
    'background:#0B1E3D;color:#E8EEF7;border:2px solid #24467A;border-radius:16px;padding:14px 16px;' +
    'font:14px/1.5 Inter,system-ui,sans-serif;box-shadow:0 12px 32px rgba(0,0,0,.45)}' +
    '.mdc-cookies[hidden]{display:none!important}' +
    '.mdc-cookies h2{margin:0 0 4px;font:800 16px/1.3 Nunito,system-ui,sans-serif;color:#FFFFFF}' +
    '.mdc-cookies p{margin:0}' +
    '.mdc-cookies a{color:#FFC12E}' +
    '.mdc-cookies-op{display:flex;gap:10px;align-items:flex-start;margin-top:10px;cursor:pointer}' +
    '.mdc-cookies-op input{width:22px;height:22px;flex:none;margin:1px 0 0;accent-color:#FFC12E}' +
    '.mdc-cookies-botoes{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}' +
    '.mdc-cookies button{flex:1 1 140px;min-height:44px;border-radius:10px;border:2px solid #FFFFFF;background:transparent;' +
    'color:#FFFFFF;font:600 15px Inter,system-ui,sans-serif;cursor:pointer}' +
    '.mdc-cookies button:hover{background:#FFFFFF;color:#09274D}' +
    '.mdc-cookies button:focus-visible{outline:3px solid #FFC12E;outline-offset:2px}';

  var aviso;
  function montarAviso() {
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
    aviso = document.createElement('div');
    aviso.className = 'mdc-cookies';
    aviso.setAttribute('role', 'region');
    aviso.setAttribute('aria-labelledby', 'mdc-cookies-titulo');
    aviso.hidden = true;
    // Texto: VERSÃO FINAL da opção B da Copy (15/12). Sem pixel na página, vale o texto antigo (só Google Analytics).
    if (PIXEL_NA_PAGINA) {
      aviso.innerHTML =
        '<h2 id="mdc-cookies-titulo">Cookies e anúncios</h2>' +
        '<p>Nesta página, o pixel da Meta (Facebook e Instagram) liga assim que a página abre: ele grava cookies da Meta no seu aparelho e envia dados técnicos da visita, como endereço IP e tipo de aparelho, para medirmos nossos anúncios. Se você recusar, apagamos esses cookies e paramos os envios. Se aceitar, eles continuam, ligamos também a medição do Google Analytics, e você pode ver nossos anúncios depois. No jogo e nas páginas para crianças, nada disso roda. Você pode mudar sua escolha quando quiser, em "Preferências de cookies", no rodapé. <a href="' + raiz + 'privacidade/">Saiba mais</a>.</p>' +
        '<label class="mdc-cookies-op"><input type="checkbox" id="mdc-op-ga"> <span>Medição de visitas (Google Analytics)</span></label>' +
        '<label class="mdc-cookies-op"><input type="checkbox" id="mdc-op-meta"> <span>Anúncios da Meta (Facebook e Instagram)</span></label>' +
        '<div class="mdc-cookies-botoes">' +
        '<button type="button" data-escolha="nada">Recusar tudo</button>' +
        '<button type="button" data-escolha="tudo">Aceitar tudo</button>' +
        '<button type="button" data-escolha="salvar">Salvar minha escolha</button>' +
        '</div>';
    } else {
      aviso.innerHTML =
        '<h2 id="mdc-cookies-titulo">Podemos medir as visitas?</h2>' +
        '<p>Com a sua permissão, o Google Analytics conta as visitas e de onde elas vêm. Sem anúncios e sem dados de crianças. ' +
        '<a href="' + raiz + 'privacidade/">Saiba mais</a>.</p>' +
        '<div class="mdc-cookies-botoes">' +
        '<button type="button" data-escolha="recusado">Recusar</button>' +
        '<button type="button" data-escolha="aceito">Aceitar</button>' +
        '</div>';
    }
    aviso.addEventListener('click', function (e) {
      var b = e.target.closest('[data-escolha]');
      if (!b) return;
      var v = b.getAttribute('data-escolha');
      var ga, meta;
      if (v === 'salvar') { ga = aviso.querySelector('#mdc-op-ga').checked; meta = aviso.querySelector('#mdc-op-meta').checked; }
      else if (v === 'tudo') { ga = true; meta = true; }
      else if (v === 'nada' || v === 'recusado') { ga = false; meta = false; }
      else { ga = true; meta = false; }
      salvarEscolha(ga ? 'aceito' : 'recusado');
      if (ga) ligar(); else desligar();
      if (PIXEL_NA_PAGINA) {
        salvarEscolhaMeta(meta ? 'aceito' : 'recusado');
        if (meta) ligarPixel(); else desligarPixel();
      }
      aviso.hidden = true;
    });
    document.body.appendChild(aviso);
  }

  function abrirAviso() {
    if (!aviso) montarAviso();
    var g = aviso.querySelector('#mdc-op-ga'), m = aviso.querySelector('#mdc-op-meta');
    if (g) g.checked = lerEscolha() === 'aceito';
    if (m) m.checked = lerEscolhaMeta() === 'aceito';
    aviso.hidden = false;
  }

  var escolha = lerEscolha();
  var escolhaMeta = lerEscolhaMeta();
  if (escolha === 'aceito') ligar();
  if (PIXEL_NA_PAGINA) { if (escolhaMeta === 'recusado') desligarPixel(); else ligarPixel(); }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-cookies]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        abrirAviso();
        var b = aviso.querySelector('button');
        if (b) b.focus();
      });
    });
    // Pede de novo uma vez só a quem já escolheu antes de existir o pixel: anúncios são uma finalidade nova.
    if (!escolha || (PIXEL_NA_PAGINA && !escolhaMeta)) abrirAviso();
  });
})();
