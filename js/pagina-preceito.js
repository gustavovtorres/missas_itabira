/*
 * pagina-preceito.js – página "Dias de preceito" (dias-de-preceito.html).
 *
 * Lê dados/calendario-liturgico.json e monta:
 *   1. a grade "DIAS DE PRECEITO EM 2027" (lista "dias_de_preceito_2027");
 *   2. o "CALENDÁRIO LITÚRGICO 2026/2027 – ANO B" (lista "celebracoes"), com
 *      os tópicos Solenidades, Festas, Memórias e um por mês:
 *      - no computador: tópicos numa coluna estreita à direita (fixa ao rolar)
 *        e o conteúdo do tópico escolhido à esquerda;
 *      - no celular: os mesmos tópicos como itens retráteis (▼/▲), iguais aos
 *        do Exame de Consciência.
 *      Os dois formatos são montados; o CSS mostra só um, conforme a tela.
 *
 * ATENÇÃO: estes dias foram conferidos com o artigo do MBC (Calendário
 * Litúrgico 2027) e com o gcatholic.org, mas devem ser revisados por um
 * sacerdote antes de publicar o site.
 * Todo texto vindo dos dados é colocado com textContent, nunca como HTML.
 */
(function () {
  'use strict';

  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho',
    'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var NOME_DIA = {
    domingo: 'domingo', segunda: 'segunda-feira', terca: 'terça-feira',
    quarta: 'quarta-feira', quinta: 'quinta-feira', sexta: 'sexta-feira', sabado: 'sábado'
  };
  var NOME_TIPO = { solenidade: 'solenidade', festa: 'festa', memoria: 'memória' };

  var grade = document.getElementById('grade-preceitos');
  var calendario = document.getElementById('calendario');

  function maiuscula(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  /* Cria um elemento. filhos: texto, elemento ou lista deles. */
  function el(tag, atributos, filhos) {
    var e = document.createElement(tag);
    Object.keys(atributos || {}).forEach(function (k) {
      if (k === 'classe') { e.className = atributos[k]; } else { e.setAttribute(k, atributos[k]); }
    });
    [].concat(filhos === undefined ? [] : filhos).forEach(function (f) {
      if (f === null || f === undefined || f === false) { return; }
      e.appendChild(typeof f === 'string' ? document.createTextNode(f) : f);
    });
    return e;
  }

  /* "2027-01-01" → { ano: 2027, mes: 1, dia: 1 } */
  function partes(data) {
    var p = data.split('-');
    return { ano: Number(p[0]), mes: Number(p[1]), dia: Number(p[2]) };
  }

  /* "2027-01-01" → "1º de janeiro" (com o ano, se pedido: "8 de dezembro de 2026") */
  function textoData(data, comAno) {
    var p = partes(data);
    return (p.dia === 1 ? '1º' : String(p.dia)) + ' de ' + MESES[p.mes - 1] +
      (comAno ? ' de ' + p.ano : '');
  }

  function selo(texto) { return el('span', { classe: 'selo' }, texto); }

  /* ---------- 1. Grade "Dias de preceito em 2027" ---------- */

  function cartaoPreceito(d) {
    var diaDeSemana = d.dia !== 'domingo';
    return el('li', { classe: 'cartao-preceito' + (diaDeSemana ? ' em-dia-de-semana' : '') }, [
      diaDeSemana ? el('p', { classe: 'cartao-preceito-selo' }, selo('dia de semana')) : null,
      el('p', { classe: 'preceito-data' }, [
        el('time', { datetime: d.data }, textoData(d.data))
      ]),
      el('p', { classe: 'preceito-dia' }, NOME_DIA[d.dia] || ''),
      el('p', { classe: 'preceito-nome' }, d.nome),
      d.obs ? el('p', { classe: 'preceito-obs' }, '(' + d.obs + ')') : null
    ]);
  }

  function montarGrade(dados) {
    grade.textContent = '';
    grade.removeAttribute('aria-busy');
    grade.appendChild(el('ul', { classe: 'grade-preceitos' },
      (dados.dias_de_preceito_2027 || []).map(cartaoPreceito)));
  }

  /* ---------- 2. Calendário litúrgico ---------- */

  /* "19 de março (sexta-feira) – São José… (solenidade) [dia de preceito]" */
  function linhaCelebracao(c, comAno) {
    var extra = NOME_TIPO[c.tipo] + (c.obs ? ' – ' + c.obs : '');
    return el('li', {}, [
      el('time', { classe: 'cal-data', datetime: c.data },
        textoData(c.data, comAno) + ' (' + (NOME_DIA[c.dia] || '') + ')'),
      ' – ' + c.nome + ' ',
      el('span', { classe: 'cal-tipo' }, '(' + extra + ')'),
      c.preceito ? ' ' : null,
      c.preceito ? selo('dia de preceito') : null
    ]);
  }

  /* Tópicos: Solenidades, Festas, Memórias e um por mês
     (novembro e dezembro de 2026 juntos). */
  function topicos(celebracoes) {
    var lista = [
      { id: 'solenidades', titulo: 'Solenidades', tipo: 'solenidade' },
      { id: 'festas', titulo: 'Festas', tipo: 'festa' },
      { id: 'memorias', titulo: 'Memórias', tipo: 'memoria' }
    ].map(function (t) {
      return {
        id: t.id, titulo: t.titulo, comAno: true,
        itens: celebracoes.filter(function (c) { return c.tipo === t.tipo; })
      };
    });

    var meses = {};
    var ordem = [];
    celebracoes.forEach(function (c) {
      var p = partes(c.data);
      var chave = p.ano === 2026 ? '2026' : p.ano + '-' + p.mes;
      if (!meses[chave]) {
        meses[chave] = {
          id: 'mes-' + chave,
          titulo: p.ano === 2026 ? 'Novembro/Dezembro 2026' : maiuscula(MESES[p.mes - 1]) + ' ' + p.ano,
          comAno: false,
          itens: [],
          contem: function (ano, mes) {
            return p.ano === 2026 ? ano === 2026 && (mes === 11 || mes === 12) : ano === p.ano && mes === p.mes;
          }
        };
        ordem.push(meses[chave]);
      }
      meses[chave].itens.push(c);
    });
    return lista.concat(ordem);
  }

  function conteudoTopico(t) {
    return el('ul', { classe: 'cal-lista' }, t.itens.map(function (c) {
      return linhaCelebracao(c, t.comAno);
    }));
  }

  /* O tópico do mês atual fica destacado (com texto, não só por cor). */
  function marcaMesAtual() {
    return el('span', { classe: 'cal-mes-atual' }, ' (mês atual)');
  }

  /* Computador: coluna de tópicos à direita, conteúdo à esquerda. */
  function montarComputador(lista, mesAtual) {
    var painel = el('div', { classe: 'cal-painel', id: 'cal-painel' },
      el('p', { classe: 'cal-dica' }, 'Escolha um tópico na coluna ao lado.'));
    var botoes = [];
    var nav = el('nav', { classe: 'cal-topicos', 'aria-label': 'Tópicos do calendário litúrgico' },
      el('ul', {}, lista.map(function (t) {
        var botao = el('button', {
          type: 'button', classe: 'cal-topico' + (t === mesAtual ? ' atual' : ''),
          'aria-expanded': 'false', 'aria-controls': 'cal-painel'
        }, [t.titulo, t === mesAtual ? marcaMesAtual() : null]);
        botao.addEventListener('click', function () {
          botoes.forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
          botao.setAttribute('aria-expanded', 'true');
          painel.textContent = '';
          painel.appendChild(el('h3', { classe: 'cal-titulo-topico' }, t.titulo));
          painel.appendChild(conteudoTopico(t));
          // O foco continua no botão (o conteúdo aparece ao lado).
        });
        botoes.push(botao);
        return el('li', {}, botao);
      })));
    return el('div', { classe: 'cal-computador' }, [painel, nav]);
  }

  /* Celular: itens retráteis, fechados por padrão (iguais aos do Exame). */
  function montarCelular(lista, mesAtual) {
    return el('div', { classe: 'cal-celular' }, lista.map(function (t) {
      return el('details', { classe: 'retratil' + (t === mesAtual ? ' atual' : '') }, [
        el('summary', {}, [
          el('span', { classe: 'retratil-titulo' }, [t.titulo, t === mesAtual ? marcaMesAtual() : null]),
          el('span', { classe: 'seta', 'aria-hidden': 'true' }, '▼')
        ]),
        el('div', { classe: 'retratil-corpo' }, conteudoTopico(t))
      ]);
    }));
  }

  function montarCalendario(dados) {
    var celebracoes = (dados.celebracoes || []).slice().sort(function (a, b) {
      return a.data < b.data ? -1 : a.data > b.data ? 1 : 0;
    });
    var lista = topicos(celebracoes);
    // Mês atual pela data do aparelho.
    var hoje = new Date();
    var mesAtual = lista.filter(function (t) {
      return t.contem && t.contem(hoje.getFullYear(), hoje.getMonth() + 1);
    })[0] || null;

    calendario.textContent = '';
    calendario.removeAttribute('aria-busy');
    calendario.appendChild(montarComputador(lista, mesAtual));
    calendario.appendChild(montarCelular(lista, mesAtual));
  }

  function mostrarErro(caixa) {
    caixa.textContent = '';
    caixa.removeAttribute('aria-busy');
    caixa.appendChild(el('div', { classe: 'mensagem-erro', role: 'alert' }, [
      el('p', {}, 'Não foi possível carregar o calendário.'),
      el('p', {}, 'Verifique a internet e tente de novo daqui a pouco.')
    ]));
  }

  fetch('dados/calendario-liturgico.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) { throw new Error('HTTP ' + r.status); } return r.json(); })
    .then(function (dados) {
      montarGrade(dados);
      montarCalendario(dados);
    })
    .catch(function (erro) {
      console.error(erro);
      mostrarErro(grade);
      calendario.textContent = '';
      calendario.removeAttribute('aria-busy');
    });
})();
