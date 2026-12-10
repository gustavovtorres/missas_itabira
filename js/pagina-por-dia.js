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
 * celular): ganha "(hoje)" no botão e no título. A página abre sempre no
 * topo; só vai direto a um dia se o endereço já indicar um (ex.: #quarta).
 *
 * Depois de domingo, se houver: o bloco "Datas fixas do mês" (horários com
 * "dia_do_mes", ex.: "Todo dia 28 - 19h") e, nas confissões, o bloco "Por
 * agendamento" (igrejas com "confissoes_info", sem horário fixo) e, por
 * último, "Horários ainda não informados" (nome e telefone das igrejas sem
 * nenhum horário deste tipo).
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

  /* Horários que passam no teste, agrupados por horário (hora + "até");
     os de dia fixo do mês também pelo dia (28 antes de 30). */
  function agrupar(dados, teste) {
    var itens = [];
    dados.igrejas.forEach(function (igreja) {
      if (!H.atende(igreja, tipo)) { return; }   // ex.: "sem_confissoes"
      igreja[tipo].forEach(function (h) {
        if (teste(h)) { itens.push({ igreja: igreja, horario: h }); }
      });
    });
    itens.sort(function (a, b) {
      return (a.horario.diaDoMes || 0) - (b.horario.diaDoMes || 0) ||
        H.minutos(a.horario.hora) - H.minutos(b.horario.hora) ||
        (a.horario.ate || '').localeCompare(b.horario.ate || '') ||
        a.igreja.nome.localeCompare(b.igreja.nome, 'pt-BR');
    });
    var grupos = [];
    var porChave = {};
    itens.forEach(function (i) {
      var chave = (i.horario.diaDoMes || '') + '-' + i.horario.hora + '-' + (i.horario.ate || '');
      if (!porChave[chave]) {
        porChave[chave] = { horario: i.horario, itens: [] };
        grupos.push(porChave[chave]);
      }
      porChave[chave].itens.push(i);
    });
    return grupos;
  }

  /* Bloco de largura total com título (h2) e os grupos de horários. */
  function bloco(id, titulo, grupos) {
    var dentro = el('div', { classe: 'bloco-dentro' }, el('h2', { classe: 'titulo-dia', id: 'titulo-' + id }, titulo));
    if (!grupos.length) {
      dentro.appendChild(el('p', { classe: 'dia-vazio' }, config.vazio));
    }
    grupos.forEach(function (g) {
      var hora = el('h3', { classe: 'hora-dia' });
      if (g.horario.diaDoMes) { hora.appendChild(document.createTextNode('Todo dia ' + g.horario.diaDoMes + ' - ')); }
      hora.appendChild(H.elIntervalo(g.horario));
      dentro.appendChild(hora);
      dentro.appendChild(el('ul', { classe: 'igrejas-hora' }, g.itens.map(function (i) {
        return linhaIgreja(i.igreja, i.horario);
      })));
    });
    return el('section', { classe: 'bloco-igreja bloco-dia', id: id, 'aria-labelledby': 'titulo-' + id }, dentro);
  }

  function blocoDia(dados, dia, diaHoje) {
    return bloco(dia, [nomeDia(dia), dia === diaHoje ? marcaHoje() : null],
      agrupar(dados, function (h) { return h.dia === dia; }));
  }

  /* "Datas fixas do mês": horários com "dia_do_mes" (ex.: todo dia 28). */
  function blocoDatasFixas(dados) {
    var grupos = agrupar(dados, function (h) { return Boolean(h.diaDoMes); });
    return grupos.length ? bloco('datas-fixas', 'Datas fixas do mês', grupos) : null;
  }

  /* "Por agendamento": igrejas sem horário fixo, com texto como
     "Por agendamento. Ligue para a paróquia." ("confissoes_info"). */
  function blocoAgendamento(dados) {
    var igrejas = dados.igrejas.filter(function (igreja) {
      return H.atende(igreja, tipo) && igreja.info[tipo];
    });
    if (!igrejas.length) { return null; }
    var lista = el('ul', { classe: 'igrejas-hora igrejas-agendamento' }, igrejas.map(function (igreja) {
      return linhaIgreja(igreja, { obs: igreja.info[tipo] });
    }));
    return el('section', { classe: 'bloco-igreja bloco-dia', id: 'agendamento', 'aria-labelledby': 'titulo-agendamento' },
      el('div', { classe: 'bloco-dentro' }, [
        el('h2', { classe: 'titulo-dia', id: 'titulo-agendamento' }, 'Por agendamento'),
        lista
      ]));
  }

  /* "Horários ainda não informados": igrejas sem nenhum horário deste tipo,
     só com o nome (link) e o telefone. Some quando todas tiverem horários. */
  function blocoSemHorarios(dados) {
    var igrejas = dados.igrejas.filter(function (igreja) {
      return H.atende(igreja, tipo) && !H.temHorarios(igreja, tipo);
    });
    if (!igrejas.length) { return null; }
    var lista = el('ul', { classe: 'igrejas-hora igrejas-agendamento' }, igrejas.map(function (igreja) {
      var li = el('li', {}, H.linkIgreja(igreja));
      var tel = H.linkTelefone(igreja.telefone);
      if (tel) {
        li.appendChild(document.createTextNode(' - '));
        li.appendChild(el('span', { classe: 'linha-telefone' }, ['Telefone: ', tel]));
      }
      return li;
    }));
    return el('section', { classe: 'bloco-igreja bloco-dia', id: 'sem-horarios', 'aria-labelledby': 'titulo-sem-horarios' },
      el('div', { classe: 'bloco-dentro' }, [
        el('h2', { classe: 'titulo-dia', id: 'titulo-sem-horarios' }, 'Horários ainda não informados'),
        lista
      ]));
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

  var obterHoje = window.DataReal ? window.DataReal.obter().catch(function () { return null; }) : Promise.resolve(null);

  Promise.all([H.carregar(), obterHoje]).then(function (r) {
    var dados = r[0];
    var diaHoje = r[1] ? H.DIAS[r[1].diaSemana] : null;
    montarBotoes(diaHoje);
    caixaDias.textContent = '';
    caixaDias.removeAttribute('aria-busy');
    H.ORDEM.forEach(function (dia) { caixaDias.appendChild(blocoDia(dados, dia, diaHoje)); });
    [blocoDatasFixas(dados), blocoAgendamento(dados), blocoSemHorarios(dados)].forEach(function (b) {
      if (b) { caixaDias.appendChild(b); }
    });

    // A página fica no topo. Só com "#dia" no endereço (ex.: #quarta) vai
    // direto a esse dia (os blocos só existem agora, então o navegador não
    // conseguiu ir sozinho).
    var alvo = decodeURIComponent(location.hash.slice(1));
    var secao = H.ORDEM.indexOf(alvo) !== -1 && document.getElementById(alvo);
    if (secao) { secao.scrollIntoView({ block: 'start', behavior: 'instant' }); }
  }).catch(function (erro) {
    console.error(erro);
    H.mostrarErro(mensagem());
  });
})();
