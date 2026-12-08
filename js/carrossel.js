/*
 * carrossel.js – fotos que passam sozinhas na faixa grande da página Início.
 *
 * - Troca de foto a cada 6 segundos, com esmaecimento suave (feito no CSS).
 * - Só a primeira foto carrega de imediato; cada foto seguinte é baixada
 *   pouco antes de aparecer.
 * - Se o aparelho estiver com "reduzir movimento" ligado, mostra só a
 *   primeira foto, parada.
 * - As fotos são decorativas: alt="" (o leitor de tela as ignora).
 */
(function () {
  'use strict';

  /* ===== LISTA DAS FOTOS DO CARROSSEL =====
   * Para trocar: coloque os arquivos em img/carrossel/ e escreva os nomes aqui,
   * na ordem em que devem aparecer. Registre autor e licença em
   * img/carrossel/CREDITOS.md. */
  var PASTA = 'img/carrossel/';
  var FOTOS = [
    'foto-1.webp',
    'foto-2.webp',
    'foto-3.webp',
    'foto-4.webp'
  ];
  var INTERVALO_MS = 6000;

  var caixa = document.getElementById('carrossel');
  if (!caixa || !FOTOS.length) { return; }

  var reduzir = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var imagens = [];

  function criarImagem(i) {
    var img = document.createElement('img');
    img.className = 'carrossel-foto';
    img.alt = '';
    img.decoding = 'async';
    img.src = PASTA + FOTOS[i];
    caixa.appendChild(img);
    imagens[i] = img;
    return img;
  }

  var primeira = criarImagem(0);
  primeira.setAttribute('fetchpriority', 'high');
  primeira.classList.add('visivel');

  if (FOTOS.length < 2 || (reduzir && reduzir.matches)) { return; }

  var atual = 0;

  // Baixa a próxima foto com antecedência, depois que a atual já carregou.
  function prepararProxima() {
    var n = (atual + 1) % FOTOS.length;
    if (!imagens[n]) { criarImagem(n); }
  }
  if (primeira.complete) { prepararProxima(); } else { primeira.addEventListener('load', prepararProxima); }

  function avancar() {
    if (document.hidden) { return; } // aba escondida: não gasta internet
    if (reduzir && reduzir.matches) { return; } // a pessoa ligou "reduzir movimento"
    var n = (atual + 1) % FOTOS.length;
    var proxima = imagens[n] || criarImagem(n);
    function mostrar() {
      imagens[atual].classList.remove('visivel');
      proxima.classList.add('visivel');
      atual = n;
      prepararProxima();
    }
    if (proxima.complete) { mostrar(); } else { proxima.addEventListener('load', mostrar, { once: true }); }
  }

  setInterval(avancar, INTERVALO_MS);
})();
