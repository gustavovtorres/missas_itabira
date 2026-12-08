/*
 * pagina-horarios.js – páginas Missas e Confissões (mesma estrutura).
 * O tipo vem de <body data-tipo="missas"> ou <body data-tipo="confissoes">.
 *
 * Os botões da faixa levam a "#segunda", "#lista-completa", "#por-igreja" etc.
 * Tudo aparece nesta mesma página; o botão "Voltar" do celular também funciona.
 * Sem nada depois do "#", mostra o dia de hoje.
 */
(function () {
  'use strict';
  var H = window.Horarios;
  var el = H.el;

  var tipo = document.body.getAttribute('data-tipo') === 'confissoes' ? 'confissoes' : 'missas';
  var pagina = tipo + '.html';
  var TEXTOS = {
    missas: {
      vazioDia: 'Não há missas cadastradas neste dia.',
      vazioIgreja: 'Nenhuma missa cadastrada.'
    },
    confissoes: {
      vazioDia: 'Não há confissões cadastradas neste dia.',
      vazioIgreja: 'Nenhum horário de confissão cadastrado.'
    }
  }[tipo];

  var caixaBotoes = document.getElementById('botoes-dias');
  var caixaVisao = document.getElementById('visao');
  var dados = null;
  var hoje = null;

  function visaoAtual() {
    var alvo = decodeURIComponent(location.hash.slice(1));
    if (H.DIAS.indexOf(alvo) !== -1 || alvo === 'lista-completa' || alvo === 'por-igreja') {
      return alvo;
    }
    return hoje ? H.DIAS[hoje.diaSemana] : 'segunda';
  }

  /* Título "SEGUNDA-FEIRA" (+ "hoje" pequeno) e os horários do dia. */
  function secaoDoDia(dia) {
    var titulo = H.tituloSecao(H.maiuscula(H.NOME_DIA[dia]), 2);
    if (hoje && H.DIAS[hoje.diaSemana] === dia) {
      titulo.appendChild(el('span', { classe: 'marca-hoje' }, ' (hoje)'));
    }
    var itens = H.doDia(dados, tipo, dia);
    var secao = el('section', { classe: 'secao-dia' }, titulo);
    secao.appendChild(itens.length ? H.gruposPorHorario(itens) : el('p', {}, TEXTOS.vazioDia));
    return secao;
  }

  function desenhar(moverFoco) {
    var visao = visaoAtual();
    H.botoesDias(caixaBotoes, pagina, {
      porIgreja: true, atual: visao, hoje: hoje ? hoje.diaSemana : undefined
    });

    caixaVisao.textContent = '';
    caixaVisao.removeAttribute('aria-busy');

    if (visao === 'lista-completa') {
      H.ORDEM.forEach(function (dia) { caixaVisao.appendChild(secaoDoDia(dia)); });
    } else if (visao === 'por-igreja') {
      caixaVisao.appendChild(H.tituloSecao('Por igreja', 2));
      dados.igrejas.forEach(function (igreja) {
        caixaVisao.appendChild(H.blocoIgreja(igreja, tipo, 3, TEXTOS.vazioIgreja));
      });
    } else {
      caixaVisao.appendChild(secaoDoDia(visao));
    }

    if (moverFoco) {
      // Leva a pessoa (e o leitor de tela) direto para os horários escolhidos.
      var primeiro = caixaVisao.querySelector('h2');
      primeiro.focus({ preventScroll: true });
      primeiro.scrollIntoView({ block: 'start' });
    }
  }

  // Botões aparecem logo, mesmo antes de os dados chegarem.
  H.botoesDias(caixaBotoes, pagina, { porIgreja: true });

  Promise.all([H.carregar(), window.DataReal.obter()]).then(function (r) {
    dados = r[0];
    hoje = r[1];
    desenhar(location.hash.length > 1);
    window.addEventListener('hashchange', function () { desenhar(true); });
  }).catch(function (erro) {
    console.error(erro);
    H.mostrarErro(caixaVisao);
  });
})();
