/*
 * pagina-inicio.js – seção "HOJE" da página Início: a data ("Terça-feira, 8 de dezembro")
 * e duas colunas, "Missas" e "Confissões", com os horários de hoje (próximos em cima;
 * os que já passaram embaixo, em cinza, com "já aconteceu").
 * O carrossel de fotos fica em js/carrossel.js.
 */
(function () {
  'use strict';
  var H = window.Horarios;
  var el = H.el;

  var caixaHoje = document.getElementById('hoje');

  /* Textos e destino de cada coluna. */
  var COLUNAS = [
    {
      tipo: 'missas',
      caixa: document.getElementById('missas-hoje'),
      pagina: 'missas.html',
      vazio: 'Não há missas cadastradas para hoje.',
      linkVazio: 'Ver os horários de missa',
      acabou: 'Não há mais missas hoje.',
      amanha: 'Ver as missas de amanhã',
      passadas: 'Missas que já aconteceram hoje:'
    },
    {
      tipo: 'confissoes',
      caixa: document.getElementById('confissoes-hoje'),
      pagina: 'confissoes.html',
      vazio: 'Não há confissões cadastradas para hoje.',
      linkVazio: 'Ver os horários de confissão',
      acabou: 'Não há mais confissões hoje.',
      amanha: 'Ver as confissões de amanhã',
      passadas: 'Confissões que já aconteceram hoje:'
    }
  ];

  /* Regra de "já aconteceu" (igual para as duas colunas): o horário passou
     quando o seu fim já passou. O fim é o "ate", se houver (ex.: confissão das
     09h às 11h continua valendo às 10h); senão, a própria hora de início. */
  function jaAconteceu(h, agoraMin) {
    return H.minutos(h.ate || h.hora) < agoraMin;
  }

  function linkSeta(classe, href, texto) {
    return el('a', { classe: classe, href: href }, [
      el('span', {}, texto),
      el('span', { classe: 'seta-dir', 'aria-hidden': 'true' }, '›')
    ]);
  }

  function desenharColuna(col, dados, agora) {
    var caixa = col.caixa;
    var itens = H.selecionar(dados, col.tipo, function (h) { return H.aconteceEm(h, agora); });
    var agoraMin = agora.hora * 60 + agora.minuto;
    var proximas = itens.filter(function (i) { return !jaAconteceu(i.horario, agoraMin); });
    var passadas = itens.filter(function (i) { return jaAconteceu(i.horario, agoraMin); });

    // Só redesenha se algo mudou (para não fechar um mapa aberto à toa).
    var chave = agora.ano + '-' + agora.mes + '-' + agora.dia + '|' + proximas.length;
    if (chave === col.ultimaChave) { return; }
    col.ultimaChave = chave;

    caixa.textContent = '';
    caixa.removeAttribute('aria-busy');

    if (!itens.length) {
      caixa.appendChild(el('p', { classe: 'hoje-vazio' }, col.vazio));
      caixa.appendChild(el('p', { classe: 'hoje-vazio' }, linkSeta('link-pagina', col.pagina, col.linkVazio)));
      return;
    }

    if (proximas.length) {
      caixa.appendChild(H.gruposPorHorario(proximas, { nivel: 4 }));
    } else {
      var amanha = H.DIAS[(agora.diaSemana + 1) % 7];
      caixa.appendChild(el('p', {}, col.acabou));
      caixa.appendChild(el('p', {}, linkSeta('botao', col.pagina + '#' + amanha, col.amanha)));
    }

    if (passadas.length) {
      caixa.appendChild(el('p', { classe: 'rotulo-passadas' }, col.passadas));
      caixa.appendChild(H.gruposPorHorario(passadas, { passado: true, nivel: 4 }));
    }
  }

  function desenhar(dados, agora) {
    caixaHoje.textContent = H.maiuscula(window.DataReal.textoHoje(agora));
    COLUNAS.forEach(function (col) { desenharColuna(col, dados, agora); });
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
    COLUNAS.forEach(function (col) { H.mostrarErro(col.caixa); });
  });

  // A data de hoje aparece mesmo se os horários demorarem.
  window.DataReal.obter().then(function (hoje) {
    if (!caixaHoje.textContent) { caixaHoje.textContent = H.maiuscula(window.DataReal.textoHoje(hoje)); }
  });
})();
