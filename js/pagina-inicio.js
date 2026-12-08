/*
 * pagina-inicio.js – seção "HOJE" da página Início: a data ("Terça-feira, 8 de dezembro") e a lista
 * das missas de hoje (próximas em cima; as que já passaram embaixo, em cinza).
 * O carrossel de fotos fica em js/carrossel.js.
 */
(function () {
  'use strict';
  var H = window.Horarios;
  var el = H.el;

  var caixaHoje = document.getElementById('hoje');
  var caixaLista = document.getElementById('missas-hoje');

  var ultimaChave = '';

  function desenhar(dados, agora) {
    var itens = H.selecionar(dados, 'missas', function (h) { return H.aconteceEm(h, agora); });
    var agoraMin = agora.hora * 60 + agora.minuto;
    var proximas = itens.filter(function (i) { return H.minutos(i.horario.hora) >= agoraMin; });
    var passadas = itens.filter(function (i) { return H.minutos(i.horario.hora) < agoraMin; });

    // Só redesenha se algo mudou (para não fechar um mapa aberto à toa).
    var chave = agora.ano + '-' + agora.mes + '-' + agora.dia + '|' + proximas.length;
    if (chave === ultimaChave) { return; }
    ultimaChave = chave;

    caixaHoje.textContent = H.maiuscula(window.DataReal.textoHoje(agora));

    caixaLista.textContent = '';
    caixaLista.removeAttribute('aria-busy');

    if (!itens.length) {
      caixaLista.appendChild(el('p', {}, 'Hoje não há missas cadastradas.'));
      return;
    }

    if (proximas.length) {
      caixaLista.appendChild(H.gruposPorHorario(proximas));
    } else {
      var amanha = H.DIAS[(agora.diaSemana + 1) % 7];
      caixaLista.appendChild(el('p', {}, 'Não há mais missas hoje.'));
      caixaLista.appendChild(el('p', {}, el('a', { classe: 'botao', href: 'missas.html#' + amanha }, [
        el('span', {}, 'Ver as missas de amanhã'),
        el('span', { classe: 'seta-dir', 'aria-hidden': 'true' }, '›')
      ])));
    }

    if (passadas.length) {
      caixaLista.appendChild(el('p', { classe: 'rotulo-passadas' }, 'Missas que já aconteceram hoje:'));
      caixaLista.appendChild(H.gruposPorHorario(passadas, { passado: true }));
    }
  }

  Promise.all([H.carregar(), window.DataReal.obter()]).then(function (r) {
    var dados = r[0];
    var hoje = r[1];
    desenhar(dados, hoje);
    // Quando a pessoa volta para o site depois de um tempo, atualiza a lista.
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') { desenhar(dados, hoje.agora()); }
    });
  }).catch(function (erro) {
    console.error(erro);
    H.mostrarErro(caixaLista);
  });

  // "Hoje é ..." aparece mesmo se os horários demorarem.
  window.DataReal.obter().then(function (hoje) {
    if (!caixaHoje.textContent) { caixaHoje.textContent = H.maiuscula(window.DataReal.textoHoje(hoje)); }
  });
})();
