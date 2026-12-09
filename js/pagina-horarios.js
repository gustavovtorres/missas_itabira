/*
 * pagina-horarios.js – páginas Missas, Confissões e Adoração (mesma estrutura).
 * O tipo vem de <body data-tipo="missas">, "confissoes" ou "adoracoes".
 *
 * A página mostra só a lista de igrejas, em ordem alfabética, cada uma num
 * bloco com endereço (link para o mapa), telefone e as linhas de horários
 * ("Terça a sexta-feira - 7h"). Em Missas e Confissões aparecem todas as
 * igrejas (sem horários: "Horários ainda não informados. Ligue para a
 * paróquia."); em Adoração, só as que têm horário.
 */
(function () {
  'use strict';
  var H = window.Horarios;
  var el = H.el;

  var TEXTOS = {
    missas: { vazio: 'Ainda não há horários de missa cadastrados.' },
    confissoes: { vazio: 'Ainda não há horários de confissão cadastrados.' },
    adoracoes: { vazio: 'Ainda não há horários de adoração cadastrados.' }
  };
  var tipo = document.body.getAttribute('data-tipo');
  if (!TEXTOS[tipo]) { tipo = 'missas'; }

  var caixa = document.getElementById('lista-igrejas');

  /* Mensagem dentro da coluna central (carregando, vazio, erro). */
  function mensagem() {
    caixa.textContent = '';
    caixa.removeAttribute('aria-busy');
    var coluna = el('div', { classe: 'conteudo' });
    caixa.appendChild(coluna);
    return coluna;
  }

  H.carregar().then(function (dados) {
    // Missas e Confissões: todas as igrejas (sem horários, aparece "Horários
    // ainda não informados…"). Adoração: só as que têm horário.
    var igrejas = dados.igrejas.filter(function (igreja) { return H.apareceNaPagina(igreja, tipo); });
    if (!igrejas.length) {
      mensagem().appendChild(el('p', {}, TEXTOS[tipo].vazio));
      return;
    }
    caixa.textContent = '';
    caixa.removeAttribute('aria-busy');
    igrejas.forEach(function (igreja) {
      caixa.appendChild(H.blocoIgreja(igreja, tipo));
    });
  }).catch(function (erro) {
    console.error(erro);
    H.mostrarErro(mensagem());
  });
})();
