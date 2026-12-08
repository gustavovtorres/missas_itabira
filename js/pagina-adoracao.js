/*
 * pagina-adoracao.js – página Adoração: lista por igreja com dias e horários.
 */
(function () {
  'use strict';
  var H = window.Horarios;
  var caixa = document.getElementById('lista-adoracao');

  H.carregar().then(function (dados) {
    caixa.textContent = '';
    caixa.removeAttribute('aria-busy');
    var comAdoracao = dados.igrejas.filter(function (igreja) { return igreja.adoracoes.length; });
    if (!comAdoracao.length) {
      caixa.appendChild(H.el('p', {}, 'Ainda não há horários de adoração cadastrados.'));
      return;
    }
    comAdoracao.forEach(function (igreja) {
      caixa.appendChild(H.blocoIgreja(igreja, 'adoracoes', 2, ''));
    });
  }).catch(function (erro) {
    console.error(erro);
    H.mostrarErro(caixa);
  });
})();
