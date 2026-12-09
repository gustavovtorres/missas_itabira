/*
 * horarios.js – lê dados/horarios.json e monta as listas de horários.
 * Usado pelas páginas Missas, Confissões, Adoração e pela página da igreja.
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
  // Nome curto, sem "-feira" (para "Terça a sexta-feira").
  var NOME_CURTO = {
    domingo: 'domingo', segunda: 'segunda', terca: 'terça', quarta: 'quarta',
    quinta: 'quinta', sexta: 'sexta', sabado: 'sábado'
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

  /* ["a", "b", "c"] → "a, b e c" */
  function juntarComE(partes) {
    if (partes.length <= 1) { return partes[0] || ''; }
    return partes.slice(0, -1).join(', ') + ' e ' + partes[partes.length - 1];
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

  /* "07:00" → "7h"; "17:30" → "17h30" */
  function textoHora(hora) {
    var mm = hora.slice(3, 5);
    return Number(hora.slice(0, 2)) + 'h' + (mm === '00' ? '' : mm);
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

  /* [1] → "1ª"; [1, 3] → "1ª e 3ª" (ou "1º e 3º" para sábado e domingo) */
  function ordinais(dia, semanas) {
    var ord = DIA_MASCULINO[dia] ? 'º' : 'ª';
    return juntarComE(semanas.map(function (n) { return n + ord; }));
  }

  /* Para a página da igreja: [1] em "sexta" → "só na 1ª sexta-feira do mês";
     [1,3] em "sabado" → "só no 1º e no 3º sábado do mês" */
  function textoSemanas(h) {
    if (!h.semanas) { return ''; }
    var masc = DIA_MASCULINO[h.dia];
    var ord = masc ? 'º' : 'ª';
    var art = masc ? 'no ' : 'na ';
    var partes = h.semanas.map(function (n) { return art + n + ord; });
    return 'só ' + juntarComE(partes) + ' ' + NOME_DIA[h.dia] + ' do mês';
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
        endereco: String(bruta.endereco || '').trim(),
        bairro: String(bruta.bairro || '').trim(),
        cep: String(bruta.cep || '').trim(),
        telefone: String(bruta.telefone || '').trim(),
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
    // Ordem alfabética do nome da igreja.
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

  /* ---------- Linhas "Dias - Horários" ---------- */

  /* Lista de dias → texto, seguindo o missadiariabh:
       ['terca','quarta','quinta','sexta'] → "Terça a sexta-feira"
       ['segunda','quarta','sexta']        → "Segunda, quarta e sexta-feira"
       ['sabado','domingo']                → "Sábado e domingo"
       os 7 dias                           → "Todos os dias"
     Regras: 3 ou mais dias seguidos viram intervalo ("X a Y"); os outros viram
     lista ("X, Y e Z"). O "-feira" vai só no último dia de semana citado
     (vale para os anteriores), a não ser que ele abra um intervalo
     ("Quinta a sábado"). */
  function textoDias(dias) {
    if (dias.length === 7) { return 'Todos os dias'; }
    var indices = dias.map(function (d) { return ORDEM.indexOf(d); })
      .sort(function (a, b) { return a - b; });

    // Junta os dias seguidos em trechos.
    var trechos = [];
    indices.forEach(function (i) {
      var ultimo = trechos[trechos.length - 1];
      if (ultimo && i === ultimo.fim + 1) { ultimo.fim = i; } else { trechos.push({ ini: i, fim: i }); }
    });

    // Cada parte: um dia só, ou um intervalo "X a Y".
    var partes = [];
    trechos.forEach(function (t) {
      if (t.fim - t.ini >= 2) {
        partes.push({ dias: [ORDEM[t.ini], ORDEM[t.fim]] });
      } else {
        for (var k = t.ini; k <= t.fim; k++) { partes.push({ dias: [ORDEM[k]] }); }
      }
    });

    // Onde vai o "-feira": no último dia de semana (segunda a sexta) citado.
    var feira = null;
    partes.forEach(function (p, ip) {
      p.dias.forEach(function (d, id) {
        if (!DIA_MASCULINO[d]) { feira = { parte: ip, dia: id }; }
      });
    });
    if (feira && partes[feira.parte].dias.length === 2 && feira.dia === 0) { feira = null; }

    var textos = partes.map(function (p, ip) {
      return p.dias.map(function (d, id) {
        var completo = feira && feira.parte === ip && feira.dia === id;
        return completo ? NOME_DIA[d] : NOME_CURTO[d];
      }).join(' a ');
    });
    return maiuscula(juntarComE(textos));
  }

  /* "1ª sexta-feira do mês", "1º e 3º sábado do mês" */
  function textoMensal(dia, semanas) {
    return ordinais(dia, semanas) + ' ' + NOME_DIA[dia] + ' do mês';
  }

  /* Monta as linhas de uma igreja a partir dos horários de um tipo.
     - Horários sem "semanas": junta os dias que têm exatamente os mesmos
       horários (e as mesmas observações).
     - Horários com "semanas": uma linha por dia e semanas
       ("1ª sexta-feira do mês - 19h").
     Devolve [{ dias: "Terça a sexta-feira", horarios: [...] }, ...] na ordem
     de segunda a domingo. */
  function linhasDeHorarios(horarios) {
    var porDia = {};
    var mensais = {};
    var ordemMensais = [];
    horarios.forEach(function (h) {
      if (h.semanas) {
        var chave = h.dia + '|' + h.semanas.join(',');
        if (!mensais[chave]) {
          mensais[chave] = { dia: h.dia, semanas: h.semanas, horarios: [] };
          ordemMensais.push(mensais[chave]);
        }
        mensais[chave].horarios.push(h);
      } else {
        (porDia[h.dia] = porDia[h.dia] || []).push(h);
      }
    });

    var grupos = {};
    var ordemGrupos = [];
    ORDEM.forEach(function (dia) {
      var doDia = porDia[dia];
      if (!doDia) { return; }
      var assinatura = doDia.map(function (h) {
        return h.hora + '-' + (h.ate || '') + '-' + h.obs;
      }).join('|');
      if (!grupos[assinatura]) {
        grupos[assinatura] = { dias: [], horarios: doDia };
        ordemGrupos.push(grupos[assinatura]);
      }
      grupos[assinatura].dias.push(dia);
    });

    var linhas = ordemGrupos.map(function (g) {
      return { ordem: ORDEM.indexOf(g.dias[0]), mensal: 0, dias: textoDias(g.dias), horarios: g.horarios };
    }).concat(ordemMensais.map(function (m) {
      return { ordem: ORDEM.indexOf(m.dia), mensal: 1, dias: textoMensal(m.dia, m.semanas), horarios: m.horarios };
    }));
    return linhas.sort(function (a, b) { return a.ordem - b.ordem || a.mensal - b.mensal; });
  }

  /* <li>Terça a sexta-feira - 7h <i>(obs)</i> e 19h</li> */
  function elLinha(linha) {
    var li = el('li', {}, linha.dias + ' - ');
    linha.horarios.forEach(function (h, i, todos) {
      if (i > 0) { li.appendChild(document.createTextNode(i === todos.length - 1 ? ' e ' : ', ')); }
      li.appendChild(elIntervalo(h));
      if (h.obs) { li.appendChild(el('span', { classe: 'obs' }, ' (' + h.obs + ')')); }
    });
    return li;
  }

  /* ---------- Peças de tela ---------- */

  function linkIgreja(igreja) {
    return el('a', { href: 'igreja.html?id=' + encodeURIComponent(igreja.id) }, igreja.nome);
  }

  /* "Rua Exemplo, 100 - Centro, Itabira - MG, 35900-000" */
  function textoEndereco(igreja) {
    var rua = [igreja.endereco, igreja.bairro].filter(Boolean).join(' - ');
    return [rua, 'Itabira - MG', igreja.cep].filter(Boolean).join(', ');
  }

  /* "(31) 3333-4444" → link "tel:+553133334444"; null se não houver número. */
  function linkTelefone(telefone) {
    var numeros = String(telefone || '').replace(/\D/g, '');
    if (numeros.length < 8) { return null; }
    if (numeros.indexOf('55') !== 0 || numeros.length <= 11) { numeros = '55' + numeros; }
    return el('a', { classe: 'telefone', href: 'tel:+' + numeros }, [
      el('span', { classe: 'sr' }, 'Ligar para '), telefone
    ]);
  }

  /* Botão "Como chegar?" + painel (vai logo abaixo).
     Devolve { botao, painel } ou null se a igreja não tiver coordenadas.
     mostrarEndereco = false quando o endereço já aparece na tela. */
  function comoChegar(igreja, mostrarEndereco) {
    if (!window.ComoChegar) { return null; }
    return window.ComoChegar.criar(igreja, {
      endereco: mostrarEndereco === false ? '' : textoEndereco(igreja)
    });
  }

  /* Lista de horários de uma igreja, um dia por linha (página da igreja):
     "Segunda-feira: 7h, 19h" ... Devolve null se não houver horários. */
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
        var extra = [textoSemanas(h), h.obs].filter(Boolean).join('; ');
        if (extra) { li.appendChild(el('span', { classe: 'obs' }, ' (' + extra + ')')); }
      });
      ul.appendChild(li);
    });
    return ul;
  }

  /* Bloco de uma igreja nas páginas Missas, Confissões e Adoração (faixa de
     largura total, fundo bege alternado):
       Nome da igreja
       Endereço: Rua ..., nº - Bairro, Itabira - MG, CEP   Como chegar? ▼
       Telefone: (31) ...
       Missas:
       Terça a sexta-feira - 7h
     tipo: "missas", "confissoes" ou "adoracoes"; rotulo: "Missas:" etc. */
  function blocoIgreja(igreja, tipo, rotulo) {
    var dentro = el('div', { classe: 'bloco-dentro' }, [
      el('h2', { classe: 'nome-igreja' }, linkIgreja(igreja))
    ]);

    var endereco = el('p', { classe: 'linha-endereco' }, [
      el('span', { classe: 'rotulo-endereco' }, 'Endereço'), ': ', textoEndereco(igreja)
    ]);
    // O endereço já está na linha: o painel mostra só o mapa e o botão.
    var cc = comoChegar(igreja, false);
    if (cc) {
      endereco.appendChild(document.createTextNode(' '));
      endereco.appendChild(cc.botao);
    }
    dentro.appendChild(endereco);
    if (cc) { dentro.appendChild(cc.painel); }

    var tel = linkTelefone(igreja.telefone);
    if (tel) { dentro.appendChild(el('p', { classe: 'linha-telefone' }, ['Telefone: ', tel])); }

    dentro.appendChild(el('p', { classe: 'tipo-horarios' }, rotulo));
    dentro.appendChild(el('ul', { classe: 'linhas-horario' },
      linhasDeHorarios(igreja[tipo]).map(elLinha)));

    return el('div', { classe: 'bloco-igreja' }, dentro);
  }

  /* Título de seção no estilo solene: "MISSAS" com traço curto embaixo. */
  function tituloSecao(texto, nivel, id) {
    var atributos = { classe: 'titulo-secao', tabindex: '-1' };
    if (id) { atributos.id = id; }
    return el('h' + (nivel || 2), atributos, texto);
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
    carregar: carregar,
    maiuscula: maiuscula,
    el: el,
    textoEndereco: textoEndereco,
    linkTelefone: linkTelefone,
    comoChegar: comoChegar,
    listaPorDia: listaPorDia,
    blocoIgreja: blocoIgreja,
    tituloSecao: tituloSecao,
    mostrarErro: mostrarErro,
    // expostos para testes
    limparDados: limparDados,
    textoDias: textoDias,
    linhasDeHorarios: linhasDeHorarios
  };
})();
