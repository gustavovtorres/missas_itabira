/*
 * horarios.js – lê dados/horarios.json e monta as listas de horários.
 * Usado por todas as páginas que mostram horários.
 *
 * Os dados são editados por pessoas pelo site do GitHub, então este arquivo é
 * tolerante: aceita "terça" ou "terca", "7:00" ou "07:00", e ignora (com um
 * aviso no console) linhas que não conseguir entender.
 * Todo texto vindo dos dados é colocado com textContent, nunca como HTML.
 */
(function () {
  'use strict';

  // Índice igual ao do JavaScript: 0 = domingo ... 6 = sábado.
  var DIAS = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
  // Ordem em que os dias aparecem na tela (como no missadiariabh): segunda a domingo.
  var ORDEM = ['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo'];
  var NOME_DIA = {
    domingo: 'domingo', segunda: 'segunda-feira', terca: 'terça-feira',
    quarta: 'quarta-feira', quinta: 'quinta-feira', sexta: 'sexta-feira', sabado: 'sábado'
  };
  var DIA_MASCULINO = { domingo: true, sabado: true };
  var TIPOS = ['missas', 'confissoes', 'adoracoes'];

  /* ---------- Utilidades ---------- */

  function maiuscula(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  function semAcento(t) {
    return String(t).toLowerCase().trim()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/-feira$/, '');
  }

  /* "7:00" ou "07:00" → "07:00"; inválido → null */
  function normalizarHora(h) {
    var m = /^(\d{1,2})[:h](\d{2})$/.exec(String(h || '').trim());
    if (!m) { return null; }
    var hh = Number(m[1]), mm = Number(m[2]);
    if (hh > 23 || mm > 59) { return null; }
    return (hh < 10 ? '0' : '') + hh + ':' + m[2];
  }

  function minutos(hora) {
    return Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3, 5));
  }

  /* "07:00" → "07h"; "06:30" → "06h30" */
  function textoHora(hora) {
    var mm = hora.slice(3, 5);
    return hora.slice(0, 2) + 'h' + (mm === '00' ? '' : mm);
  }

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

  /* <time datetime="19:00">19h</time> */
  function elHora(hora) {
    return el('time', { datetime: hora }, textoHora(hora));
  }

  /* Fragmento "19h" ou "15h às 17h" */
  function elIntervalo(h) {
    var frag = document.createDocumentFragment();
    frag.appendChild(elHora(h.hora));
    if (h.ate) {
      frag.appendChild(document.createTextNode(' às '));
      frag.appendChild(elHora(h.ate));
    }
    return frag;
  }

  /* ---------- Semanas do mês ---------- */

  /* Semana do mês em que cai um dia: 1 a 7 → 1; 8 a 14 → 2; ... 29 a 31 → 5. */
  function semanaDoMes(diaDoMes) { return Math.ceil(diaDoMes / 7); }

  /* [1] em "sexta" → "só na 1ª sexta-feira do mês"; [1,3] em "sabado" → "só no 1º e no 3º sábado do mês" */
  function textoSemanas(h) {
    if (!h.semanas) { return ''; }
    var masc = DIA_MASCULINO[h.dia];
    var ord = masc ? 'º' : 'ª';
    var art = masc ? 'no ' : 'na ';
    var partes = h.semanas.map(function (n) { return art + n + ord; });
    var lista = partes.length === 1 ? partes[0] :
      partes.slice(0, -1).join(', ') + ' e ' + partes[partes.length - 1];
    return 'só ' + lista + ' ' + NOME_DIA[h.dia] + ' do mês';
  }

  /* O horário acontece nesta data? (data = objeto do DataReal) */
  function aconteceEm(h, data) {
    if (DIAS[data.diaSemana] !== h.dia) { return false; }
    return !h.semanas || h.semanas.indexOf(semanaDoMes(data.dia)) !== -1;
  }

  /* ---------- Leitura e limpeza dos dados ---------- */

  function limparHorario(bruto, igreja, tipo) {
    var dia = semAcento(bruto && bruto.dia);
    var hora = normalizarHora(bruto && bruto.hora);
    if (DIAS.indexOf(dia) === -1 || !hora) {
      console.warn('Horário ignorado em "' + igreja + '" (' + tipo + '):', bruto);
      return null;
    }
    var h = { dia: dia, hora: hora, obs: String(bruto.obs || '').trim() };
    var ate = normalizarHora(bruto.ate);
    if (ate) { h.ate = ate; }
    if (Array.isArray(bruto.semanas)) {
      var s = bruto.semanas.map(Number).filter(function (n) { return n >= 1 && n <= 5; });
      s = s.filter(function (n, i) { return s.indexOf(n) === i; }).sort();
      if (s.length && s.length < 5) { h.semanas = s; }
    }
    return h;
  }

  function limparDados(json) {
    var lista = (json && Array.isArray(json.igrejas)) ? json.igrejas : [];
    var igrejas = [];
    var porId = {};
    lista.forEach(function (bruta) {
      if (!bruta || !bruta.id || !bruta.nome) { return; }
      var igreja = {
        id: String(bruta.id),
        nome: String(bruta.nome),
        endereco: String(bruta.endereco || ''),
        bairro: String(bruta.bairro || ''),
        telefone: String(bruta.telefone || ''),
        latitude: bruta.latitude,
        longitude: bruta.longitude
      };
      TIPOS.forEach(function (tipo) {
        igreja[tipo] = (Array.isArray(bruta[tipo]) ? bruta[tipo] : [])
          .map(function (h) { return limparHorario(h, igreja.nome, tipo); })
          .filter(Boolean)
          .sort(function (a, b) {
            return ORDEM.indexOf(a.dia) - ORDEM.indexOf(b.dia) || minutos(a.hora) - minutos(b.hora);
          });
      });
      igrejas.push(igreja);
      porId[igreja.id] = igreja;
    });
    igrejas.sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); });
    return { igrejas: igrejas, porId: porId };
  }

  var promessa = null;
  function carregar() {
    if (!promessa) {
      promessa = fetch('dados/horarios.json', { cache: 'no-cache' })
        .then(function (r) {
          if (!r.ok) { throw new Error('HTTP ' + r.status); }
          return r.json();
        })
        .then(limparDados);
    }
    return promessa;
  }

  /* Todos os horários de um tipo que satisfazem o filtro, em ordem de hora.
     Cada item: { igreja, horario }. */
  function selecionar(dados, tipo, filtro) {
    var itens = [];
    dados.igrejas.forEach(function (igreja) {
      igreja[tipo].forEach(function (h) {
        if (filtro(h)) { itens.push({ igreja: igreja, horario: h }); }
      });
    });
    return itens.sort(function (a, b) {
      return minutos(a.horario.hora) - minutos(b.horario.hora) ||
        a.igreja.nome.localeCompare(b.igreja.nome, 'pt-BR');
    });
  }

  function doDia(dados, tipo, dia) {
    return selecionar(dados, tipo, function (h) { return h.dia === dia; });
  }

  /* ---------- Peças de tela ---------- */

  function linkIgreja(igreja) {
    return el('a', { href: 'igreja.html?id=' + encodeURIComponent(igreja.id) }, igreja.nome);
  }

  function textoEndereco(igreja) {
    var partes = [igreja.endereco, igreja.bairro].filter(Boolean);
    return partes.join(' – ') + ', Itabira-MG';
  }

  /* " (Centro)" com o bairro em itálico */
  function elBairro(igreja) {
    if (!igreja.bairro) { return null; }
    return el('span', { classe: 'bairro' }, ['(', el('i', {}, igreja.bairro), ')']);
  }

  /* Texto extra de um horário: semanas do mês e observação. */
  function textoExtra(h) {
    return [textoSemanas(h), h.obs].filter(Boolean).join('; ');
  }

  /* Botão "Como chegar?" (vai no fim da linha) + painel (vai logo abaixo).
     Devolve { botao, painel } ou null se a igreja não tiver coordenadas. */
  function comoChegar(igreja, mostrarEndereco) {
    if (!window.ComoChegar) { return null; }
    return window.ComoChegar.criar(igreja, {
      endereco: mostrarEndereco === false ? '' : textoEndereco(igreja)
    });
  }

  /* Uma linha da lista: "Nome da igreja (Bairro) (obs)  Como chegar? ▼" */
  function linhaIgreja(igreja, h) {
    var li = el('li', { classe: 'linha-igreja' }, [linkIgreja(igreja), ' ', elBairro(igreja)]);
    var extra = textoExtra(h);
    if (extra) { li.appendChild(el('span', { classe: 'obs' }, ' (' + extra + ')')); }
    var cc = comoChegar(igreja);
    if (cc) {
      li.appendChild(document.createTextNode(' '));
      li.appendChild(cc.botao);
      li.appendChild(cc.painel);
    }
    return li;
  }

  /* Agrupa os itens pelo horário: cada horário (h3, em negrito) com a lista
     de igrejas embaixo. opcoes.passado: letra cinza e "já aconteceu".
     opcoes.nivel: nível do título do horário (padrão 3; 4 no "HOJE" do Início). */
  function gruposPorHorario(itens, opcoes) {
    var passado = opcoes && opcoes.passado;
    var nivel = (opcoes && opcoes.nivel) || 3;
    var frag = document.createDocumentFragment();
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
    grupos.forEach(function (g) {
      var titulo = el('h' + nivel, { classe: 'hora' }, elIntervalo(g.horario));
      if (passado) { titulo.appendChild(el('span', { classe: 'ja-aconteceu' }, ' – já aconteceu')); }
      frag.appendChild(el('div', { classe: 'grupo-hora' + (passado ? ' passado' : '') }, [
        titulo,
        el('ul', { classe: 'igrejas-hora' }, g.itens.map(function (i) {
          return linhaIgreja(i.igreja, i.horario);
        }))
      ]));
    });
    return frag;
  }

  /* Lista de horários de uma igreja, agrupada por dia:
     "Segunda-feira: 07h, 19h" ... Devolve null se não houver horários. */
  function listaPorDia(horarios) {
    if (!horarios.length) { return null; }
    var ul = el('ul', { classe: 'lista-dias' });
    ORDEM.forEach(function (dia) {
      var doDiaAtual = horarios.filter(function (h) { return h.dia === dia; });
      if (!doDiaAtual.length) { return; }
      var li = el('li', {}, el('strong', {}, maiuscula(NOME_DIA[dia]) + ': '));
      doDiaAtual.forEach(function (h, i) {
        if (i > 0) { li.appendChild(document.createTextNode(', ')); }
        li.appendChild(elIntervalo(h));
        var extra = textoExtra(h);
        if (extra) { li.appendChild(el('span', { classe: 'obs' }, ' (' + extra + ')')); }
      });
      ul.appendChild(li);
    });
    return ul;
  }

  /* Bloco de uma igreja (para "Por igreja" e Adoração): nome, bairro,
     horários por dia e "Como chegar?". */
  function blocoIgreja(igreja, tipo, nivelTitulo, textoVazio) {
    var bloco = el('div', { classe: 'bloco-igreja' }, [
      el('h' + nivelTitulo, { classe: 'nome-igreja' }, [linkIgreja(igreja), ' ', elBairro(igreja)]),
      listaPorDia(igreja[tipo]) || el('p', {}, textoVazio)
    ]);
    var cc = comoChegar(igreja);
    if (cc) {
      bloco.appendChild(el('p', { classe: 'linha-como-chegar' }, cc.botao));
      bloco.appendChild(cc.painel);
    }
    return bloco;
  }

  /* Título de seção no estilo solene: "SEGUNDA-FEIRA" com traço curto embaixo. */
  function tituloSecao(texto, nivel, id) {
    var atributos = { classe: 'titulo-secao', tabindex: '-1' };
    if (id) { atributos.id = id; }
    return el('h' + (nivel || 2), atributos, texto);
  }

  /* Botões da faixa de destaque: Segunda-feira ... Domingo + "Lista completa".
     Liga para pagina + "#dia".
     opcoes.hoje: índice do dia de hoje (0 = domingo), marcado com sublinhado.
     opcoes.atual: visão aberta agora ("segunda", "lista-completa"...).
     opcoes.porIgreja: acrescenta o link discreto "Por igreja" embaixo. */
  function botoesDias(caixa, pagina, opcoes) {
    opcoes = opcoes || {};
    var alvos = ORDEM.map(function (dia) {
      return { id: dia, texto: maiuscula(NOME_DIA[dia]), hoje: DIAS[opcoes.hoje] === dia };
    });
    alvos.push({ id: 'lista-completa', texto: 'Lista completa' });

    caixa.textContent = '';
    var ul = el('ul', { classe: 'botoes-dias' });
    alvos.forEach(function (a) {
      var atributos = { classe: 'botao-dia' + (a.hoje ? ' hoje' : ''), href: pagina + '#' + a.id };
      if (opcoes.atual === a.id) { atributos['aria-current'] = 'true'; }
      ul.appendChild(el('li', {}, el('a', atributos, [
        el('span', { classe: 'botao-texto' }, a.texto),
        a.hoje ? el('span', { classe: 'sr' }, ' (hoje)') : null,
        el('span', { classe: 'seta-dir', 'aria-hidden': 'true' }, '›')
      ])));
    });
    caixa.appendChild(ul);

    if (opcoes.porIgreja) {
      var link = el('a', { classe: 'link-por-igreja', href: pagina + '#por-igreja' }, [
        'Por igreja', el('span', { 'aria-hidden': 'true' }, ' ›')
      ]);
      if (opcoes.atual === 'por-igreja') { link.setAttribute('aria-current', 'true'); }
      caixa.appendChild(el('p', { classe: 'por-igreja' }, link));
    }
  }

  /* Mostra uma mensagem de erro amigável no lugar indicado. */
  function mostrarErro(caixa) {
    caixa.textContent = '';
    caixa.removeAttribute('aria-busy');
    caixa.appendChild(el('div', { classe: 'mensagem-erro', role: 'alert' }, [
      el('p', {}, 'Não foi possível carregar os horários.'),
      el('p', {}, 'Verifique a internet e tente de novo daqui a pouco.')
    ]));
  }

  window.Horarios = {
    DIAS: DIAS,
    ORDEM: ORDEM,
    NOME_DIA: NOME_DIA,
    carregar: carregar,
    selecionar: selecionar,
    doDia: doDia,
    aconteceEm: aconteceEm,
    minutos: minutos,
    textoHora: textoHora,
    textoSemanas: textoSemanas,
    semanaDoMes: semanaDoMes,
    maiuscula: maiuscula,
    el: el,
    textoEndereco: textoEndereco,
    comoChegar: comoChegar,
    gruposPorHorario: gruposPorHorario,
    listaPorDia: listaPorDia,
    blocoIgreja: blocoIgreja,
    tituloSecao: tituloSecao,
    botoesDias: botoesDias,
    mostrarErro: mostrarErro,
    limparDados: limparDados // exposto para testes
  };
})();
