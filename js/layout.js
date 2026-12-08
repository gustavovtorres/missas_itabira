/*
 * layout.js – partes iguais em todas as páginas:
 * link "Pular para o conteúdo", cabeçalho com logo e menu, linha
 * "Atualizado em", aviso de relógio errado e rodapé.
 *
 * Para mudar o menu de TODAS as páginas, altere só a lista MENU abaixo.
 *
 * Cada página precisa ter:
 *   <body data-pagina="missas">   (o id da aba atual, igual ao da lista MENU)
 *   <header id="cabecalho"></header>
 *   <p id="atualizado" hidden></p>
 *       – nas páginas com faixa de destaque: dentro da faixa, no fim dela;
 *       – nas outras: logo abaixo do título.
 *   <footer id="rodape"></footer>
 */
(function () {
  'use strict';

  var MENU = [
    { id: 'inicio', texto: 'Início', href: 'index.html' },
    { id: 'missas', texto: 'Missas', href: 'missas.html' },
    { id: 'confissoes', texto: 'Confissões', href: 'confissoes.html' },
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

    var itens = MENU.map(function (item) {
      var corrente = item.id === atual ? ' aria-current="page"' : '';
      return '<li><a href="' + item.href + '"' + corrente + '>' + item.texto + '</a></li>';
    }).join('');

    cabecalho.innerHTML =
      '<div class="cabecalho-dentro">' +
        '<a class="logo" href="index.html">' +
          '<span class="logo-1">Horários de</span> ' +
          '<span class="logo-linha"><span class="logo-2">Missa</span> ' +
          '<span class="logo-3">em Itabira</span></span>' +
        '</a>' +
        '<nav class="menu" aria-label="Menu principal"><ul>' + itens + '</ul></nav>' +
      '</div>';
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
        linha.innerHTML = 'Atualizado em <time datetime="' + m[0] + '">' +
          m[3] + '/' + m[2] + '/' + m[1] + '</time>';
        linha.hidden = false;
      })
      .catch(function () { /* sem arquivo: não mostra a linha */ });
  }

  /* ---------- Aviso de relógio do celular errado ---------- */
  /* Aparece no começo do conteúdo, logo depois da faixa (ou do título). */

  function avisarRelogio() {
    if (!window.DataReal) { return; }
    window.DataReal.obter().then(function (hoje) {
      if (!hoje.relogioErrado) { return; }
      var aviso = document.createElement('p');
      aviso.className = 'aviso-relogio';
      aviso.textContent = 'A data do seu celular parece estar errada. ' +
        'Os horários deste site usam a data certa.';
      var lugar = document.querySelector('.faixa') || document.getElementById('atualizado');
      if (lugar && lugar.classList.contains('faixa')) {
        var conteudo = lugar.parentNode.querySelector('.conteudo');
        if (conteudo) { conteudo.insertBefore(aviso, conteudo.firstChild); }
      } else if (lugar) {
        lugar.parentNode.insertBefore(aviso, lugar.nextSibling);
      }
    });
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
        '<p>Viu um horário errado ou falta alguma igreja? ' +
        '<a href="sugestoes.html">Envie uma sugestão</a>.</p>' +
      '</div>';
  }

  document.addEventListener('DOMContentLoaded', function () {
    montarCabecalho();
    mostrarAtualizado();
    avisarRelogio();
    montarRodape();
  });
})();
