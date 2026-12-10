/*
 * layout.js – partes iguais em todas as páginas:
 * link "Pular para o conteúdo", cabeçalho com logo e menu, linha
 * "Atualizado em" e rodapé.
 *
 * Para mudar o menu de TODAS as páginas, altere só a lista MENU abaixo.
 *
 * Cada página precisa ter:
 *   <body data-pagina="missas">   (o id da aba atual, igual ao da lista MENU)
 *   <header id="cabecalho"></header>
 *   <p id="atualizado" hidden></p>
 *       – Missas, Confissões e Adoração: logo abaixo da faixa, com
 *         data-texto="Site atualizado em";
 *       – Sugestões: dentro da faixa, no fim dela;
 *       – nas outras: logo abaixo do título.
 *   <footer id="rodape"></footer>
 *
 * Cabeçalho (computador e celular): fixo no topo; some ao descer a página e
 * volta ao subir um pouco. Perto do topo (~100px), com o menu do celular
 * aberto ou com o foco do teclado nele, fica sempre visível.
 * Celular (< 56em): logo + botão de três barrinhas, que abre o menu num
 * painel de tela inteira, abaixo do cabeçalho (Esc, ✕, toque fora ou num
 * item fecham); enquanto aberto, a página de trás não rola.
 */
(function () {
  'use strict';

  var MENU = [
    { id: 'inicio', texto: 'Início', href: 'index.html' },
    { id: 'missas', texto: 'Missas', href: 'missas.html' },
    { id: 'missas-por-dia', texto: 'Missas por dia de semana', href: 'missas-por-dia.html' },
    { id: 'confissoes', texto: 'Confissões', href: 'confissoes.html' },
    { id: 'confissoes-por-dia', texto: 'Confissões por dia de semana', href: 'confissoes-por-dia.html' },
    { id: 'adoracao', texto: 'Adoração', href: 'adoracao.html' },
    { id: 'exame', texto: 'Exame de Consciência', href: 'exame.html' },
    { id: 'sugestoes', texto: 'Sugestões', href: 'sugestoes.html' }
  ];

  /* ---------- Cabeçalho ---------- */

  function montarCabecalho() {
    var atual = document.body.getAttribute('data-pagina');

    var pular = document.createElement('a');
    pular.className = 'pular';
    pular.href = '#conteudo';
    pular.textContent = 'Pular para o conteúdo';
    document.body.insertBefore(pular, document.body.firstChild);

    var cabecalho = document.getElementById('cabecalho');
    if (!cabecalho) { return; }
    cabecalho.className = 'cabecalho';

    // --i: posição do item (no celular, os itens aparecem em sequência).
    var itens = MENU.map(function (item, i) {
      var corrente = item.id === atual ? ' aria-current="page"' : '';
      return '<li style="--i:' + i + '"><a href="' + item.href + '"' + corrente + '>' + item.texto + '</a></li>';
    }).join('');

    cabecalho.innerHTML =
      '<div class="cabecalho-dentro">' +
        '<a class="logo" href="index.html">' +
          '<span class="logo-1">Horários de</span> ' +
          '<span class="logo-linha"><span class="logo-2">Missa</span> ' +
          '<span class="logo-3">em Itabira</span></span>' +
        '</a>' +
        // Botão do celular (escondido no computador pelo CSS)
        '<button type="button" class="menu-botao" aria-label="Abrir menu" aria-expanded="false" ' +
          'aria-controls="menu-principal">' +
          '<svg class="icone-abrir" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false">' +
            '<path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
          '<svg class="icone-fechar" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false">' +
            '<path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
        '</button>' +
        '<nav class="menu" id="menu-principal" aria-label="Menu principal"><ul>' + itens + '</ul></nav>' +
      '</div>';

    menuCelular(cabecalho);
    cabecalhoQueSome(cabecalho);
  }

  var CELULAR = window.matchMedia('(max-width: 55.99em)');
  var menuAberto = false;

  /* Trava a página de trás enquanto o menu do celular está aberto e devolve
     a posição da rolagem ao fechar. */
  var posicaoGuardada = 0;
  function travarRolagem() {
    posicaoGuardada = window.pageYOffset;
    document.body.style.top = -posicaoGuardada + 'px';
    document.body.classList.add('menu-travado');
  }
  function destravarRolagem() {
    document.body.classList.remove('menu-travado');
    document.body.style.top = '';
    // "instant": sem a rolagem suave do site, a página volta direto ao lugar.
    try {
      window.scrollTo({ top: posicaoGuardada, left: 0, behavior: 'instant' });
    } catch (e) {
      window.scrollTo(0, posicaoGuardada);
    }
  }

  /* ---------- Menu do celular (três barrinhas) ---------- */

  function menuCelular(cabecalho) {
    var botao = cabecalho.querySelector('.menu-botao');
    var painel = cabecalho.querySelector('.menu');
    var links = function () { return [].slice.call(painel.querySelectorAll('a')); };

    function abrir() {
      menuAberto = true;
      cabecalho.classList.add('menu-aberto');
      cabecalho.classList.remove('escondido');
      travarRolagem();
      botao.setAttribute('aria-expanded', 'true');
      botao.setAttribute('aria-label', 'Fechar menu');
      links()[0].focus();
    }

    function fechar(devolverFoco) {
      if (!menuAberto) { return; }
      menuAberto = false;
      cabecalho.classList.remove('menu-aberto');
      destravarRolagem();
      botao.setAttribute('aria-expanded', 'false');
      botao.setAttribute('aria-label', 'Abrir menu');
      if (devolverFoco) { botao.focus(); }
    }

    botao.addEventListener('click', function () {
      if (menuAberto) { fechar(true); } else { abrir(); }
    });
    // Tocar num item: fecha (e a página nova abre).
    painel.addEventListener('click', function (e) {
      if (e.target.closest('a')) { fechar(false); }
    });
    // Tocar fora do painel (e fora do botão): fecha.
    document.addEventListener('click', function (e) {
      if (menuAberto && !painel.contains(e.target) && !botao.contains(e.target)) { fechar(true); }
    });
    document.addEventListener('keydown', function (e) {
      if (!menuAberto) { return; }
      if (e.key === 'Escape' || e.key === 'Esc') {
        e.preventDefault();
        fechar(true);
        return;
      }
      // Tab fica dentro do menu: botão ✕ → itens → botão ✕.
      if (e.key === 'Tab') {
        var lista = [botao].concat(links());
        var primeiro = lista[0], ultimo = lista[lista.length - 1];
        if (lista.indexOf(document.activeElement) === -1) {
          e.preventDefault();
          primeiro.focus();
        } else if (e.shiftKey && document.activeElement === primeiro) {
          e.preventDefault();
          ultimo.focus();
        } else if (!e.shiftKey && document.activeElement === ultimo) {
          e.preventDefault();
          primeiro.focus();
        }
      }
    });
    // Tela ficou larga (girou o tablet, zoom): o menu volta a ser o do computador.
    var aoMudar = function () { if (!CELULAR.matches) { fechar(false); } };
    if (CELULAR.addEventListener) { CELULAR.addEventListener('change', aoMudar); } else { CELULAR.addListener(aoMudar); }
  }

  /* ---------- Cabeçalho que some ao descer e volta ao subir ---------- */

  function cabecalhoQueSome(cabecalho) {
    var raiz = document.documentElement;
    var TOPO = 100;        // perto do topo: sempre visível
    var FOLGA = 4;         // ignora tremidas de poucos pixels
    var ultimoY = window.pageYOffset;

    /* Altura do cabeçalho em variáveis CSS:
       --altura-cabecalho: sempre (scroll-margin-top dos destinos #...);
       --cabecalho-visivel: 0 quando escondido (coluna fixa dos Dias de preceito). */
    function medir() {
      var altura = cabecalho.offsetHeight;
      raiz.style.setProperty('--altura-cabecalho', altura + 'px');
      raiz.style.setProperty('--cabecalho-visivel', cabecalho.classList.contains('escondido') ? '0px' : altura + 'px');
    }

    function mostrar(visivel) {
      if (cabecalho.classList.contains('escondido') === !visivel) { return; }
      cabecalho.classList.toggle('escondido', !visivel);
      medir();
    }

    function podeEsconder() {
      return !menuAberto && !cabecalho.contains(document.activeElement);
    }

    // O evento de rolagem já vem no máximo uma vez por quadro, e a conta é
    // pequena: não precisa de requestAnimationFrame.
    function aoRolar() {
      // Menu aberto: a página está travada (e volta ao mesmo lugar ao fechar).
      if (menuAberto) { return; }
      var y = window.pageYOffset;
      if (y <= TOPO) {
        mostrar(true);
        ultimoY = y;
        return;
      }
      var delta = y - ultimoY;
      if (Math.abs(delta) < FOLGA) { return; }
      if (delta > 0) {
        if (podeEsconder()) { mostrar(false); }
      } else {
        mostrar(true);
      }
      ultimoY = y;
    }

    window.addEventListener('scroll', aoRolar, { passive: true });
    // Foco do teclado (Tab) num item do cabeçalho: aparece.
    cabecalho.addEventListener('focusin', function () { mostrar(true); });
    window.addEventListener('resize', medir);
    medir();
  }

  /* ---------- "Atualizado em DD/MM/AAAA" ---------- */
  /* dados/atualizado.json é criado pelo workflow de publicação, com a data da
     última alteração na pasta dados/. Sem o arquivo, a linha não aparece. */

  function mostrarAtualizado() {
    var linha = document.getElementById('atualizado');
    if (!linha || !window.fetch) { return; }
    fetch('dados/atualizado.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) { throw new Error(); } return r.json(); })
      .then(function (json) {
        var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(json && json.data);
        if (!m) { return; }
        // Texto antes da data: data-texto="Site atualizado em" (Missas,
        // Confissões, Adoração) ou o padrão "Atualizado em".
        var texto = linha.getAttribute('data-texto') || 'Atualizado em';
        linha.textContent = texto + ' ';
        linha.insertAdjacentHTML('beforeend', '<time datetime="' + m[0] + '">' +
          m[3] + '/' + m[2] + '/' + m[1] + '</time>');
        linha.hidden = false;
      })
      .catch(function () { /* sem arquivo: não mostra a linha */ });
  }

  /* ---------- Rodapé ---------- */

  function montarRodape() {
    var rodape = document.getElementById('rodape');
    if (!rodape) { return; }
    rodape.className = 'rodape';
    rodape.innerHTML =
      '<div class="rodape-dentro">' +
        '<h2 class="rodape-titulo">Atenção:</h2>' +
        '<p>Este site não tem nenhuma relação com a Diocese de Itabira-Coronel Fabriciano ' +
        'ou com nenhuma paróquia da região.</p>' +
      '</div>';
  }

  document.addEventListener('DOMContentLoaded', function () {
    montarCabecalho();
    mostrarAtualizado();
    montarRodape();
  });
})();
