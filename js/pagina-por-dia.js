/*
 * pagina-por-dia.js – páginas "por dia de semana":
 *   missas-por-dia.html      (<body data-tipo="missas">)
 *   confissoes-por-dia.html  (<body data-tipo="confissoes">)
 *
 * A página mostra a semana inteira, de segunda a domingo, um bloco por dia
 * (fundo bege alternado, como nas listas por igreja). Em cada dia, os
 * horários agrupados: o horário em negrito ("7h"; nas confissões "14h às
 * 16h30") e, embaixo, as igrejas daquele horário (link para a página da
 * igreja, bairro em itálico e observação).
 *
 * Os botões da faixa (Segunda-feira ... Domingo) levam direto ao dia
 * ("#segunda"); o oitavo botão, "Horários por igreja", leva à página por
 * igreja. O dia de hoje vem de js/data-real.js (data do servidor, não do
 * celular): ganha "(hoje)" no botão e no título, e a página abre nele.
 */
(function () {
  'use strict';
  var H = window.Horarios;
  var el = H.el;

  var CONFIG = {
    missas: {
      porIgreja: 'missas.html',
      rotuloNav: 'Missas por dia da semana',
      vazio: 'Não há missas cadastradas neste dia.'
    },
    confissoes: {
      porIgreja: 'confissoes.html',
      rotuloNav: 'Confissões por dia da semana',
      vazio: 'Não há confissões cadastradas neste dia.'
    }
  };
  var tipo = document.body.getAttribute('data-tipo');
  if (!CONFIG[tipo]) { tipo = 'missas'; }
  var config = CONFIG[tipo];

  var caixaBotoes = document.getElementById('botoes-dias');
  var caixaDias = document.getElementById('dias-semana');

  function nomeDia(dia) { return H.maiuscula(H.NOME_DIA[dia]); }

  function marcaHoje() { return el('span', { classe: 'marca-hoje' }, ' (hoje)'); }

  /* Botões Segunda-feira ... Domingo + "Horários por igreja". */
  function montarBotoes(diaHoje) {
    caixaBotoes.textContent = '';
    var itens = H.ORDEM.map(function (dia) {
      return el('li', {}, el('a', {
        classe: 'botao-dia' + (dia === diaHoje ? ' hoje' : ''),
        href: '#' + dia
      }, el('span', {}, [nomeDia(dia), dia === diaHoje ? marcaHoje() : null])));
    });
    itens.push(el('li', {}, el('a', { classe: 'botao-dia botao-por-igreja', href: config.porIgreja },
      'Horários por igreja')));
    caixaBotoes.appendChild(el('nav', { 'aria-label': config.rotuloNav },
      el('ul', { classe: 'botoes-dias' }, itens)));
  }

  /* Texto extra de um horário: "(só na 1ª sexta-feira do mês; obs)" */
  function textoExtra(h) {
    var partes = [];
    if (h.semanas) {
      partes.push('só ' + (H.DIA_MASCULINO[h.dia] ? 'no ' : 'na ') + H.textoMensal(h.dia, h.semanas));
    }
    if (h.obs) { partes.push(h.obs); }
    return partes.join('; ');
  }

  /* "Catedral ... (Centro) (só na 1ª sexta-feira do mês)" */
  function linhaIgreja(igreja, h) {
    var li = el('li', {}, H.linkIgreja(igreja));
    if (igreja.bairro) {
      li.appendChild(document.createTextNode(' ('));
      li.appendChild(el('i', {}, igreja.bairro));
      li.appendChild(document.createTextNode(')'));
    }
    var extra = textoExtra(h);
    if (extra) { li.appendChild(el('span', { classe: 'obs' }, ' (' + extra + ')')); }
    return li;
  }

  /* Horários do dia agrupados por horário (hora + "até"). */
  function gruposDoDia(dados, dia) {
    var itens = [];
    dados.igrejas.forEach(function (igreja) {
      igreja[tipo].forEach(function (h) {
        if (h.dia === dia) { itens.push({ igreja: igreja, horario: h }); }
      });
    });
    itens.sort(function (a, b) {
      return H.minutos(a.horario.hora) - H.minutos(b.horario.hora) ||
        (a.horario.ate || '').localeCompare(b.horario.ate || '') ||
        a.igreja.nome.localeCompare(b.igreja.nome, 'pt-BR');
    });
    var grupos = [];
    var porChave = {};
    itens.forEach(function (i) {
      var chave = i.horario.hora + '-' + (i.horario.ate || '');
      if (!porChave[chave]) {
        porChave[chave] = { horario: i.horario, itens: [] };
        grupos.push(porChave[chave]);
      }
      porChave[chave].itens.push(i);
    });
    return grupos;
  }

  function blocoDia(dados, dia, diaHoje) {
    var grupos = gruposDoDia(dados, dia);
    var dentro = el('div', { classe: 'bloco-dentro' }, el('h2', { classe: 'titulo-dia', id: 'titulo-' + dia },
      [nomeDia(dia), dia === diaHoje ? marcaHoje() : null]));
    if (!grupos.length) {
      dentro.appendChild(el('p', { classe: 'dia-vazio' }, config.vazio));
    }
    grupos.forEach(function (g) {
      dentro.appendChild(el('h3', { classe: 'hora-dia' }, H.elIntervalo(g.horario)));
      dentro.appendChild(el('ul', { classe: 'igrejas-hora' }, g.itens.map(function (i) {
        return linhaIgreja(i.igreja, i.horario);
      })));
    });
    return el('section', { classe: 'bloco-igreja bloco-dia', id: dia, 'aria-labelledby': 'titulo-' + dia }, dentro);
  }

  function mensagem() {
    caixaDias.textContent = '';
    caixaDias.removeAttribute('aria-busy');
    var coluna = el('div', { classe: 'conteudo' });
    caixaDias.appendChild(coluna);
    return coluna;
  }

  // Os botões aparecem logo, antes de os dados chegarem.
  montarBotoes(null);
  var rolouAntes = false;
  window.addEventListener('scroll', function () { rolouAntes = true; }, { once: true, passive: true });

  var obterHoje = window.DataReal ? window.DataReal.obter().catch(function () { return null; }) : Promise.resolve(null);

  Promise.all([H.carregar(), obterHoje]).then(function (r) {
    var dados = r[0];
    var diaHoje = r[1] ? H.DIAS[r[1].diaSemana] : null;
    montarBotoes(diaHoje);
    caixaDias.textContent = '';
    caixaDias.removeAttribute('aria-busy');
    H.ORDEM.forEach(function (dia) { caixaDias.appendChild(blocoDia(dados, dia, diaHoje)); });

    // Com "#dia" no endereço, vai a esse dia; senão abre no dia de hoje
    // (a não ser que a pessoa já tenha começado a rolar a página).
    var alvo = decodeURIComponent(location.hash.slice(1));
    if (H.ORDEM.indexOf(alvo) === -1) { alvo = rolouAntes ? null : diaHoje; }
    var secao = alvo && document.getElementById(alvo);
    if (secao) { secao.scrollIntoView({ block: 'start', behavior: 'instant' }); }
  }).catch(function (erro) {
    console.error(erro);
    H.mostrarErro(mensagem());
  });
})();
