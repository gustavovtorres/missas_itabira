/*
 * datas-especiais.js – confissões em datas especiais (Advento e Natal,
 * Quaresma...), lidas de dados/datas-especiais.json.
 *
 * - Páginas Confissões e Confissões por dia: seção logo abaixo de "Site
 *   atualizado em" (<div id="datas-especiais">): título, frase e blocos de
 *   largura total com fundo lilás alternado, no mesmo formato das listas:
 *   - Confissões: um bloco por paróquia (nome, endereço e telefone de
 *     dados/horarios.json, "Confissão individual (por agendamento):" e/ou
 *     "Confissões comunitárias:" com linhas "Quinta-feira, 10/12 - 14h30 às
 *     17h30" e a observação em itálico, uma vez);
 *   - Confissões por dia: um bloco por data, como os dias da semana
 *     (horário em negrito e, embaixo, "Paróquia São João Batista (Chapada)").
 * - Início: faixa pequena (<p id="chamada-especial">) com link para o bloco
 *   (confissoes.html#<id>).
 *
 * Cada atendimento sai da lista depois do horário de fim ("ate"; sem ele, no
 * fim do dia). A data e a hora vêm do servidor (js/data-real.js); sem ela, do
 * aparelho. Sem nenhuma data futura, o bloco e a faixa do Início não aparecem.
 * Todo texto dos dados é colocado com textContent, nunca como HTML.
 */
(function () {
  'use strict';

  var DIAS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho',
    'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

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

  function dois(n) { return (n < 10 ? '0' : '') + n; }

  /* "7:00" ou "07:00" → "07:00"; inválido → null */
  function normalizarHora(h) {
    var m = /^(\d{1,2})[:h](\d{2})$/.exec(String(h || '').trim());
    if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) { return null; }
    return dois(Number(m[1])) + ':' + m[2];
  }

  /* "07:00" → <time datetime="07:00">7h</time>; "17:30" → 17h30 */
  function elHora(hora) {
    var mm = hora.slice(3, 5);
    return el('time', { datetime: hora }, Number(hora.slice(0, 2)) + 'h' + (mm === '00' ? '' : mm));
  }

  /* "2026-12-10" → "Quinta-feira, 10 de dezembro" */
  function textoData(data) {
    var p = data.split('-').map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    return DIAS[d.getUTCDay()] + ', ' + (p[2] === 1 ? '1º' : p[2]) + ' de ' + MESES[p[1] - 1];
  }

  /* "(31) 3333-4444" → link tel: (mesmo formato de js/horarios.js) */
  function linkTelefone(telefone) {
    var numeros = String(telefone || '').replace(/\D/g, '');
    if (numeros.length < 8) { return null; }
    if (numeros.indexOf('55') !== 0 || numeros.length <= 11) { numeros = '55' + numeros; }
    return el('a', { classe: 'telefone', href: 'tel:+' + numeros }, [
      el('span', { classe: 'sr' }, 'Ligar para '), String(telefone).trim()
    ]);
  }

  function texto(v) { return String(v || '').trim(); }

  /* Um item do JSON → objeto limpo, ou null se faltar data, hora ou local. */
  function limpar(bruto) {
    var data = texto(bruto && bruto.data);
    var hora = normalizarHora(bruto && bruto.hora);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || !hora || !(texto(bruto.paroquia) || texto(bruto.local))) {
      console.warn('Data especial ignorada:', bruto);
      return null;
    }
    var item = {
      data: data,
      hora: hora,
      ate: normalizarHora(bruto.ate),
      // Sem "paroquia", o "local" faz as vezes do nome.
      paroquia: texto(bruto.paroquia) || texto(bruto.local),
      local: texto(bruto.paroquia) ? texto(bruto.local) : '',
      idIgreja: texto(bruto.id_igreja),
      tipo: texto(bruto.tipo),
      obs: texto(bruto.obs),
      telefone: texto(bruto.telefone)
    };
    // Sai da lista depois do horário de fim (sem "ate": no fim do dia).
    item.fim = data + ' ' + (item.ate || '23:59');
    return item;
  }

  /* "AAAA-MM-DD HH:MM" de agora, em Itabira (servidor; se falhar, aparelho). */
  function agora() {
    var obter = window.DataReal ? window.DataReal.obter() : Promise.reject(new Error('sem DataReal'));
    return obter.then(function (h) {
      return h.ano + '-' + dois(h.mes) + '-' + dois(h.dia) + ' ' + dois(h.hora) + ':' + dois(h.minuto);
    }).catch(function () {
      var d = new Date();
      return d.getFullYear() + '-' + dois(d.getMonth() + 1) + '-' + dois(d.getDate()) + ' ' +
        dois(d.getHours()) + ':' + dois(d.getMinutes());
    });
  }

  /* Promessa: { id, titulo, frase, chamada, dias: [{ data, itens }] } só com o
     que ainda não passou (dias vazio se não sobrar nada). */
  function carregar() {
    var dados = fetch('dados/datas-especiais.json', { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) { throw new Error('HTTP ' + r.status); }
      return r.json();
    });
    return Promise.all([dados, agora()]).then(function (r) {
      var json = r[0] || {};
      var momento = r[1];
      var itens = (Array.isArray(json.datas) ? json.datas : []).map(limpar)
        .filter(function (i) { return i && i.fim > momento; })
        .sort(function (a, b) {
          // Mesmo dia e hora: fica a ordem do arquivo (o sort é estável).
          return a.data.localeCompare(b.data) || a.hora.localeCompare(b.hora);
        });
      var dias = [];
      itens.forEach(function (i) {
        var ultimo = dias[dias.length - 1];
        if (!ultimo || ultimo.data !== i.data) { ultimo = { data: i.data, itens: [] }; dias.push(ultimo); }
        ultimo.itens.push(i);
      });
      return {
        id: texto(json.id) || 'datas-especiais',
        titulo: texto(json.titulo) || 'Confissões em datas especiais',
        frase: texto(json.frase),
        chamada: texto(json.chamada) || texto(json.titulo),
        dias: dias
      };
    });
  }

  /* "Paróquia São João Batista (Machado)"; sem local: só a paróquia. */
  function nomeCompleto(i) {
    return i.local ? i.paroquia + ' (' + i.local + ')' : i.paroquia;
  }

  /* "Quinta-feira, 10/12" */
  function textoDataCurta(data) {
    var p = data.split('-').map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    return DIAS[d.getUTCDay()] + ', ' + dois(p[2]) + '/' + dois(p[1]);
  }

  /* "9h às 11h30" */
  function elIntervalo(i) {
    var frag = document.createDocumentFragment();
    frag.appendChild(elHora(i.hora));
    if (i.ate) { frag.appendChild(document.createTextNode(' às ')); frag.appendChild(elHora(i.ate)); }
    return frag;
  }

  /* Observação em itálico: "Confissão individual..., com agendamento pelo
     telefone (31) 3840-2808" (telefone como link para ligar). */
  function elObs(descricao, telefone, classe) {
    var tel = linkTelefone(telefone);
    if (!descricao && !tel) { return null; }
    var p = el('p', { classe: classe }, descricao || 'Telefone:');
    if (tel) {
      p.appendChild(document.createTextNode(' '));
      p.appendChild(el('span', { classe: 'linha-telefone' }, tel));
    }
    return p;
  }

  /* Junta os itens em grupos pela chave, mantendo a ordem de chegada. */
  function agrupar(itens, chave) {
    var grupos = [];
    var porChave = {};
    itens.forEach(function (i) {
      var k = chave(i);
      if (!porChave[k]) { porChave[k] = { chave: k, itens: [] }; grupos.push(porChave[k]); }
      porChave[k].itens.push(i);
    });
    return grupos;
  }

  var ROTULO_TIPO = {
    'individual': 'Confissão individual (por agendamento):',
    'comunitária': 'Confissões comunitárias:'
  };
  var ORDEM_TIPO = { 'individual': 0, 'comunitária': 1 };

  /* Página Confissões: um bloco por paróquia, igual aos blocos da lista.
       Paróquia São João Batista
       Endereço: ... / Telefone: ...            (de dados/horarios.json)
       Confissão individual (por agendamento):
       Quinta-feira, 10/12 - 14h30 às 17h30
       Sexta-feira, 11/12 - 9h às 11h30 e 14h30 às 17h30
       Confissão individual, com agendamento pelo telefone (31) ...   (itálico)
       Confissões comunitárias:
       Segunda-feira, 21/12 - 19h30 (Machado) e 19h30 (Barreiro) */
  function blocoParoquia(grupo, igrejas) {
    var primeiro = grupo.itens[0];
    var igreja = igrejas[primeiro.idIgreja] || null;
    var nome = primeiro.paroquia;
    var dentro = el('div', { classe: 'bloco-dentro' }, el('h3', { classe: 'nome-igreja' },
      primeiro.idIgreja ? el('a', { href: 'igreja.html?id=' + encodeURIComponent(primeiro.idIgreja) }, nome) : nome));
    if (igreja && window.Horarios) {
      window.Horarios.contatoIgreja(igreja).forEach(function (p) { dentro.appendChild(p); });
    }
    var tipos = agrupar(grupo.itens, function (i) { return i.tipo; }).sort(function (a, b) {
      return (a.chave in ORDEM_TIPO ? ORDEM_TIPO[a.chave] : 9) - (b.chave in ORDEM_TIPO ? ORDEM_TIPO[b.chave] : 9);
    });
    tipos.forEach(function (t) {
      dentro.appendChild(el('p', { classe: 'tipo-horarios' }, ROTULO_TIPO[t.chave] || 'Confissões:'));
      // O local só aparece entre parênteses se houver mais de um neste grupo.
      var locais = {};
      t.itens.forEach(function (i) { locais[i.local] = true; });
      var comLocal = Object.keys(locais).length > 1;
      var linhas = agrupar(t.itens, function (i) { return i.data; }).map(function (dia) {
        var li = el('li', {}, [el('time', { datetime: dia.chave }, textoDataCurta(dia.chave)), ' - ']);
        dia.itens.forEach(function (i, n, todos) {
          if (n > 0) { li.appendChild(document.createTextNode(n === todos.length - 1 ? ' e ' : ', ')); }
          li.appendChild(elIntervalo(i));
          if (comLocal && i.local) { li.appendChild(document.createTextNode(' (' + i.local + ')')); }
        });
        return li;
      });
      dentro.appendChild(el('ul', { classe: 'linhas-horario' }, linhas));
      // Cada observação diferente aparece uma vez, embaixo das linhas.
      agrupar(t.itens.filter(function (i) { return i.obs || i.telefone; }), function (i) {
        return i.obs + '|' + i.telefone;
      }).forEach(function (o) {
        dentro.appendChild(elObs(o.itens[0].obs, o.itens[0].telefone, 'aviso-horarios'));
      });
    });
    return el('div', { classe: 'bloco-especial-item' }, dentro);
  }

  /* Página Confissões por dia: um bloco por data, como os dias da semana.
       Quinta-feira, 10 de dezembro
       14h30 às 17h30
         Paróquia São João Batista (Igreja Matriz)
         Confissão individual, com agendamento pelo telefone (31) ...  (itálico) */
  function blocoData(dia) {
    var dentro = el('div', { classe: 'bloco-dentro' },
      el('h3', { classe: 'titulo-dia' }, el('time', { datetime: dia.data }, textoData(dia.data))));
    agrupar(dia.itens, function (i) { return i.hora + '-' + (i.ate || ''); }).forEach(function (g) {
      dentro.appendChild(el('h4', { classe: 'hora-dia' }, elIntervalo(g.itens[0])));
      dentro.appendChild(el('ul', { classe: 'igrejas-hora' }, g.itens.map(function (i) {
        var nome = nomeCompleto(i);
        return el('li', {}, [
          i.idIgreja ? el('a', { href: 'igreja.html?id=' + encodeURIComponent(i.idIgreja) }, nome) : nome,
          elObs(i.obs || (i.tipo ? 'Confissão ' + i.tipo : ''), i.telefone, 'obs especial-obs')
        ]);
      })));
    });
    return el('div', { classe: 'bloco-especial-item' }, dentro);
  }

  /* Bloco das páginas de confissão: título, frase e os blocos lilases
     (por paróquia em Confissões; por data em Confissões por dia). */
  function montarBloco(caixa, info, igrejas) {
    var porDia = document.body.getAttribute('data-pagina') === 'confissoes-por-dia';
    var blocos;
    if (porDia) {
      blocos = info.dias.map(blocoData);
    } else {
      var todos = [];
      info.dias.forEach(function (d) { todos = todos.concat(d.itens); });
      blocos = agrupar(todos, function (i) { return i.idIgreja || i.paroquia; })
        .sort(function (a, b) { return a.itens[0].paroquia.localeCompare(b.itens[0].paroquia, 'pt-BR'); })
        .map(function (g) { return blocoParoquia(g, igrejas); });
    }
    var cabeca = el('div', { classe: 'especial-dentro' }, [
      el('h2', { classe: 'titulo-secao especial-titulo', id: 'titulo-' + info.id }, info.titulo),
      info.frase ? el('p', { classe: 'especial-frase' }, info.frase) : null
    ]);
    // Se a página já foi para outro ponto (ex.: #quarta), volta a ele depois
    // de o bloco entrar em cima, para não deslocar o que a pessoa está vendo.
    var alvo = location.hash.length > 1 && decodeURIComponent(location.hash.slice(1)) !== info.id ?
      document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    caixa.textContent = '';
    caixa.appendChild(el('section', {
      classe: 'bloco-especial', id: info.id, tabindex: '-1', 'aria-labelledby': 'titulo-' + info.id
    }, [cabeca, el('div', { classe: 'especial-blocos' }, blocos)]));
    caixa.hidden = false;
    // Veio pelo link do Início (confissoes.html#advento): o bloco só existe
    // agora, então o navegador não conseguiu ir sozinho até ele.
    if (decodeURIComponent(location.hash.slice(1)) === info.id) {
      document.getElementById(info.id).scrollIntoView({ block: 'start', behavior: 'instant' });
    } else if (alvo) {
      alvo.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }

  /* Faixa do Início: "Confissões especiais no Advento e Natal »" */
  function montarChamada(caixa, info) {
    caixa.textContent = '';
    caixa.appendChild(el('a', { href: 'confissoes.html#' + encodeURIComponent(info.id) }, [
      el('span', {}, info.chamada), el('span', { 'aria-hidden': 'true' }, '\u00a0»')
    ]));
    caixa.hidden = false;
  }

  var bloco = document.getElementById('datas-especiais');
  var chamada = document.getElementById('chamada-especial');
  if (!bloco && !chamada) { return; }

  carregar().then(function (info) {
    if (!info.dias.length) { return; }   // nada pela frente: nada aparece
    if (bloco) {
      // Endereço e telefone de cada paróquia vêm de dados/horarios.json.
      var horarios = window.Horarios ? window.Horarios.carregar().catch(function () { return null; }) : Promise.resolve(null);
      horarios.then(function (dados) {
        var igrejas = {};
        ((dados && dados.igrejas) || []).forEach(function (ig) { igrejas[ig.id] = ig; });
        montarBloco(bloco, info, igrejas);
      });
    }
    if (chamada) { montarChamada(chamada, info); }
  }).catch(function (erro) {
    console.error(erro);   // sem o arquivo: a página segue normal, sem o bloco
  });

  window.DatasEspeciais = { carregar: carregar, textoData: textoData };
})();
