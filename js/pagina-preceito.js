/*
 * pagina-preceito.js – página "Dias de preceito" (dias-de-preceito.html).
 *
 * Lê dados/calendario-liturgico.json e monta:
 *   1. "PRÓXIMOS DIAS DE PRECEITO": cartões da lista "dias_de_preceito".
 *      Os cartões de datas que já passaram somem sozinhos (data do servidor,
 *      de js/data-real.js), para a página nunca mostrar datas vencidas.
 *   2. "CALENDÁRIO LITÚRGICO 2026/2027 – ANO B" (lista "celebracoes"):
 *      tópicos Solenidades, Festas, Memórias e um por mês, como botões
 *      (computador: coluna fixa à direita; celular: caixa logo abaixo do
 *      cabeçalho). Tocar num tópico abre o conteúdo na área do calendário,
 *      rola até lá (sem animação com "reduzir movimento") e leva o foco ao
 *      título do conteúdo. Ao abrir a página, já vem aberto o mês atual.
 *      - "dia_especial" (Cinzas, Semana Santa, Finados): só nos meses.
 *      - Itens com "ate" (Oitava da Páscoa) viram uma linha única
 *        ("29 de março a 3 de abril") e aparecem em cada mês que tocam.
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
  var NOME_TIPO = { solenidade: 'solenidade', festa: 'festa', memoria: 'memória', dia_especial: 'dia especial' };

  var grade = document.getElementById('grade-preceitos');
  var calendario = document.getElementById('calendario');
  var navTopicos = document.querySelector('.cal-topicos');
  var listaTopicos = document.getElementById('lista-topicos');

  function maiuscula(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function doisDigitos(n) { return (n < 10 ? '0' : '') + n; }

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

  /* "2027-01-01" → "1º de janeiro" (com o ano, se pedido) */
  function textoData(data, comAno) {
    var p = partes(data);
    return (p.dia === 1 ? '1º' : String(p.dia)) + ' de ' + MESES[p.mes - 1] +
      (comAno ? ' de ' + p.ano : '');
  }

  function selo(texto) { return el('span', { classe: 'selo' }, texto); }

  /* "Reduzir movimento" ligado no aparelho? */
  function semMovimento() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* ---------- 1. Próximos dias de preceito ---------- */

  function cartaoPreceito(d) {
    var diaDeSemana = d.dia !== 'domingo';
    return el('li', { classe: 'cartao-preceito' + (diaDeSemana ? ' em-dia-de-semana' : '') }, [
      diaDeSemana ? el('p', { classe: 'cartao-preceito-selo' }, selo('dia de semana')) : null,
      el('p', { classe: 'preceito-data' }, [
        el('time', { datetime: d.data }, textoData(d.data))
      ]),
      el('p', { classe: 'preceito-dia' }, (NOME_DIA[d.dia] || '') + ', ' + partes(d.data).ano),
      el('p', { classe: 'preceito-nome' }, d.nome),
      d.obs ? el('p', { classe: 'preceito-obs' }, '(' + d.obs + ')') : null
    ]);
  }

  /* hoje: "AAAA-MM-DD" (data do servidor). Datas anteriores a hoje somem. */
  function montarGrade(dados, hoje) {
    var proximos = (dados.dias_de_preceito || []).filter(function (d) { return d.data >= hoje; });
    grade.textContent = '';
    grade.removeAttribute('aria-busy');
    if (!proximos.length) {
      grade.appendChild(el('p', {}, 'Os próximos dias de preceito serão publicados em breve.'));
      return;
    }
    grade.appendChild(el('ul', { classe: 'grade-preceitos' }, proximos.map(cartaoPreceito)));
  }

  /* ---------- 2. Calendário litúrgico ---------- */

  /* "19 de março (sexta-feira) – São José… (solenidade) [DIA DE PRECEITO]"
     "29 de março a 3 de abril – Oitava da Páscoa (solenidade)" */
  function linhaCelebracao(c, comAno) {
    var extra = NOME_TIPO[c.tipo] + (c.obs ? ' – ' + c.obs : '');
    var data = c.ate ?
      el('span', { classe: 'cal-data' }, [
        el('time', { datetime: c.data }, textoData(c.data)), ' a ',
        el('time', { datetime: c.ate }, textoData(c.ate, comAno))
      ]) :
      el('time', { classe: 'cal-data', datetime: c.data },
        textoData(c.data, comAno) + ' (' + (NOME_DIA[c.dia] || '') + ')');
    return el('li', {}, [
      data,
      ' – ' + c.nome + ' ',
      el('span', { classe: 'cal-tipo' }, '(' + extra + ')'),
      c.preceito ? ' ' : null,
      c.preceito ? selo('dia de preceito') : null
    ]);
  }

  /* Chave do mês: "2026" junta novembro e dezembro de 2026; senão "2027-3". */
  function chaveMes(ano, mes) { return ano === 2026 ? '2026' : ano + '-' + mes; }

  /* Meses que um item toca (dois, se for um período como a Oitava). */
  function mesesDoItem(c) {
    var chaves = [];
    [c.data, c.ate].forEach(function (d) {
      if (!d) { return; }
      var p = partes(d);
      var k = chaveMes(p.ano, p.mes);
      if (chaves.indexOf(k) === -1) { chaves.push(k); }
    });
    return chaves;
  }

  /* Tópicos: Solenidades, Festas, Memórias (sem os "dias especiais") e um por mês. */
  function topicos(celebracoes) {
    var lista = [
      { titulo: 'Solenidades', tipo: 'solenidade' },
      { titulo: 'Festas', tipo: 'festa' },
      { titulo: 'Memórias', tipo: 'memoria' }
    ].map(function (t) {
      return {
        titulo: t.titulo, comAno: true,
        itens: celebracoes.filter(function (c) { return c.tipo === t.tipo; })
      };
    });

    var meses = {};
    var ordem = [];
    celebracoes.forEach(function (c) {
      mesesDoItem(c).forEach(function (chave) {
        if (!meses[chave]) {
          var ano = Number(chave.split('-')[0]);
          var mes = Number(chave.split('-')[1]);
          meses[chave] = {
            chave: chave, comAno: false, itens: [],
            titulo: chave === '2026' ? 'Novembro/Dezembro 2026' : maiuscula(MESES[mes - 1]) + ' ' + ano
          };
          ordem.push(meses[chave]);
        }
        meses[chave].itens.push(c);
      });
    });
    return lista.concat(ordem);
  }

  function conteudoTopico(t) {
    return el('ul', { classe: 'cal-lista' }, t.itens.map(function (c) {
      return linhaCelebracao(c, t.comAno);
    }));
  }

  function montarCalendario(dados, hoje) {
    var celebracoes = (dados.celebracoes || []).slice().sort(function (a, b) {
      return a.data < b.data ? -1 : a.data > b.data ? 1 : 0;
    });
    var lista = topicos(celebracoes);
    var p = partes(hoje);
    var chaveHoje = chaveMes(p.ano, p.mes);
    var mesAtual = lista.filter(function (t) { return t.chave === chaveHoje; })[0] || null;

    // Área do conteúdo (abaixo dos cartões).
    calendario.textContent = '';
    calendario.removeAttribute('aria-busy');
    var painel = el('div', { classe: 'cal-painel', id: 'cal-painel' });
    calendario.appendChild(painel);

    var botoes = [];
    function abrir(t, botao, levarAte) {
      botoes.forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
      botao.setAttribute('aria-expanded', 'true');
      painel.textContent = '';
      var titulo = el('h3', { classe: 'cal-titulo-topico', tabindex: '-1' },
        [t.titulo, t === mesAtual ? el('span', { classe: 'cal-mes-atual' }, ' (mês atual)') : null]);
      painel.appendChild(titulo);
      painel.appendChild(conteudoTopico(t));
      if (levarAte) {
        // Primeiro o foco (sem rolar), depois a rolagem suave até o título.
        titulo.focus({ preventScroll: true });
        titulo.scrollIntoView({ block: 'start', behavior: semMovimento() ? 'auto' : 'smooth' });
      }
    }

    // Botões dos tópicos (coluna da direita no computador, caixa no celular).
    listaTopicos.textContent = '';
    lista.forEach(function (t) {
      var botao = el('button', {
        type: 'button', classe: 'cal-topico' + (t === mesAtual ? ' atual' : ''),
        'aria-expanded': 'false', 'aria-controls': 'cal-painel'
      }, [t.titulo, t === mesAtual ? el('span', { classe: 'cal-mes-atual' }, ' (mês atual)') : null]);
      botao.addEventListener('click', function () { abrir(t, botao, true); });
      botoes.push(botao);
      listaTopicos.appendChild(el('li', {}, botao));
    });
    navTopicos.hidden = false;

    // Ao abrir a página: o mês atual já vem aberto (sem rolar nem mover o foco).
    var inicial = mesAtual || lista[0];
    abrir(inicial, botoes[lista.indexOf(inicial)], false);
  }

  function mostrarErro(caixa) {
    caixa.textContent = '';
    caixa.removeAttribute('aria-busy');
    caixa.appendChild(el('div', { classe: 'mensagem-erro', role: 'alert' }, [
      el('p', {}, 'Não foi possível carregar o calendário.'),
      el('p', {}, 'Verifique a internet e tente de novo daqui a pouco.')
    ]));
  }

  /* Data de hoje "AAAA-MM-DD": do servidor (js/data-real.js); sem ele, do aparelho. */
  function obterHoje() {
    function doAparelho() {
      var d = new Date();
      return { ano: d.getFullYear(), mes: d.getMonth() + 1, dia: d.getDate() };
    }
    var promessa = window.DataReal ? window.DataReal.obter() : Promise.resolve(doAparelho());
    return promessa.catch(doAparelho).then(function (h) {
      return h.ano + '-' + doisDigitos(h.mes) + '-' + doisDigitos(h.dia);
    });
  }

  Promise.all([
    fetch('dados/calendario-liturgico.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) { throw new Error('HTTP ' + r.status); } return r.json(); }),
    obterHoje()
  ]).then(function (r) {
    montarGrade(r[0], r[1]);
    montarCalendario(r[0], r[1]);
  }).catch(function (erro) {
    console.error(erro);
    mostrarErro(grade);
    calendario.textContent = '';
    calendario.removeAttribute('aria-busy');
  });
})();
