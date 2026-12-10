/*
 * horarios.js – lê dados/horarios.json e monta as listas de horários.
 * Usado pelas páginas Missas, Confissões, Adoração e pela página da igreja
 * (as duas usam as mesmas peças: contatoIgreja e horariosIgreja).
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

  /* [1] → "1ª"; [1, 3] → "1ª e 3ª" (ou "1º e 3º" para sábado e domingo);
     ["ultima"] → "última" ("último" para sábado e domingo). */
  function ordinais(dia, semanas) {
    var masc = DIA_MASCULINO[dia];
    return juntarComE(semanas.map(function (n) {
      if (n === 'ultima') { return masc ? 'último' : 'última'; }
      return n + (masc ? 'º' : 'ª');
    }));
  }

  /* Lista "semanas" dos dados → [1, 3] ou [1, "ultima"]; null = todas as semanas. */
  function limparSemanas(bruta) {
    if (!Array.isArray(bruta)) { return null; }
    var numeros = [];
    var ultima = false;
    bruta.forEach(function (n) {
      if (semAcento(n) === 'ultima') { ultima = true; return; }
      n = Number(n);
      if (n >= 1 && n <= 5 && numeros.indexOf(n) === -1) { numeros.push(n); }
    });
    numeros.sort();
    if (!ultima && (!numeros.length || numeros.length === 5)) { return null; }
    return ultima ? numeros.concat('ultima') : numeros;
  }

  /* ---------- Leitura e limpeza dos dados ---------- */

  /* Um horário dos dados → { dia, hora, ate?, obs, semanas? }, ou
     { diaDoMes, hora, ate?, obs } para os de dia fixo do mês ("dia_do_mes": 28).
     Devolve null (com aviso no console) se não entender. */
  function limparHorario(bruto, igreja, tipo) {
    var hora = normalizarHora(bruto && bruto.hora);
    var diaDoMes = bruto && bruto.dia_do_mes !== undefined && bruto.dia_do_mes !== '' ?
      Number(bruto.dia_do_mes) : null;
    var dia = semAcento(bruto && bruto.dia);
    var valido = diaDoMes !== null ?
      (diaDoMes >= 1 && diaDoMes <= 31 && Math.floor(diaDoMes) === diaDoMes) :
      DIAS.indexOf(dia) !== -1;
    if (!valido || !hora) {
      console.warn('Horário ignorado em "' + igreja + '" (' + tipo + '):', bruto);
      return null;
    }
    var h = diaDoMes !== null ? { diaDoMes: diaDoMes } : { dia: dia };
    h.hora = hora;
    h.obs = String(bruto.obs || '').trim();
    var ate = normalizarHora(bruto.ate);
    if (ate) { h.ate = ate; }
    if (diaDoMes === null) {
      var semanas = limparSemanas(bruto.semanas);
      if (semanas) { h.semanas = semanas; }
    }
    return h;
  }

  /* Posição de um horário na ordem da tela: segunda a domingo e, no fim,
     os de dia fixo do mês (dia 1 ... 31). */
  function posicao(h) {
    return h.diaDoMes ? 10 + h.diaDoMes : ORDEM.indexOf(h.dia);
  }

  function texto(v) { return String(v || '').trim(); }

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
        whatsapp: texto(bruta.whatsapp),       // opcional
        buscaMapa: texto(bruta.busca_mapa),    // opcional: busca do link do mapa
        latitude: bruta.latitude,     // opcional (usado só pelo link do mapa)
        longitude: bruta.longitude,
        semConfissoes: bruta.sem_confissoes === true,  // opcional: não atende confissões
        info: {},    // "confissoes_info": texto no lugar dos horários (ex.: por agendamento)
        aviso: {}    // "confissoes_aviso": aviso em itálico abaixo dos horários
      };
      // Só as confissões têm "_info" (missas sem horário: frase automática).
      if (texto(bruta.confissoes_info)) { igreja.info.confissoes = texto(bruta.confissoes_info); }
      TIPOS.forEach(function (tipo) {
        if (texto(bruta[tipo + '_aviso'])) { igreja.aviso[tipo] = texto(bruta[tipo + '_aviso']); }
        igreja[tipo] = (Array.isArray(bruta[tipo]) ? bruta[tipo] : [])
          .map(function (h) { return limparHorario(h, igreja.nome, tipo); })
          .filter(Boolean)
          .sort(function (a, b) {
            return posicao(a) - posicao(b) || minutos(a.hora) - minutos(b.hora);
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

  /* "1ª sexta-feira do mês", "1º e 3º sábado do mês", "última terça-feira do mês"
     (começa em minúscula: quem usa no começo da linha põe a maiúscula). */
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
    var datasFixas = {};
    var ordemDatas = [];
    horarios.forEach(function (h) {
      if (h.diaDoMes) {
        if (!datasFixas[h.diaDoMes]) {
          datasFixas[h.diaDoMes] = { diaDoMes: h.diaDoMes, horarios: [] };
          ordemDatas.push(datasFixas[h.diaDoMes]);
        }
        datasFixas[h.diaDoMes].horarios.push(h);
      } else if (h.semanas) {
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
      return { ordem: ORDEM.indexOf(m.dia), mensal: 1, dias: maiuscula(textoMensal(m.dia, m.semanas)), horarios: m.horarios };
    }), ordemDatas.map(function (d) {
      return { ordem: 10 + d.diaDoMes, mensal: 2, dias: 'Todo dia ' + d.diaDoMes, horarios: d.horarios };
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

  /* "(31) 3333-4444" → "553133334444" (com o código do Brasil); null se não houver número. */
  function numeroCompleto(telefone) {
    var numeros = String(telefone || '').replace(/\D/g, '');
    if (numeros.length < 8) { return null; }
    if (numeros.indexOf('55') !== 0 || numeros.length <= 11) { numeros = '55' + numeros; }
    return numeros;
  }

  /* "(31) 3333-4444" → link "tel:+553133334444"; null se não houver número. */
  function linkTelefone(telefone) {
    var numeros = numeroCompleto(telefone);
    if (!numeros) { return null; }
    return el('a', { classe: 'telefone', href: 'tel:+' + numeros }, [
      el('span', { classe: 'sr' }, 'Ligar para '), telefone
    ]);
  }

  /* "(31) 97530-0353" → link que abre a conversa no WhatsApp; null se não houver número. */
  function linkWhatsapp(telefone) {
    var numeros = numeroCompleto(telefone);
    if (!numeros) { return null; }
    return el('a', { classe: 'telefone', href: 'https://wa.me/' + numeros }, [
      el('span', { classe: 'sr' }, 'Abrir conversa no WhatsApp com '), telefone
    ]);
  }

  /* Texto do endereço como link para o aplicativo de mapas (js/link-mapa.js).
     Sem o link-mapa.js, fica só o texto. Igreja sem endereço nenhum, mas com
     "busca_mapa": o link "ver no mapa". Sem nada: null (a linha não aparece). */
  function elEndereco(igreja) {
    var temEndereco = igreja.endereco || igreja.bairro || igreja.cep;
    if (!temEndereco && !igreja.buscaMapa) { return null; }
    var texto = temEndereco ? textoEndereco(igreja) : '';
    if (!window.LinkMapa) { return document.createTextNode(texto || 'Itabira - MG'); }
    return window.LinkMapa.criar(igreja, texto);
  }

  /* Rótulos dos tipos de horário, na ordem em que aparecem na página da igreja. */
  var ROTULOS = { missas: 'Missas:', confissoes: 'Confissões:', adoracoes: 'Adoração:' };

  /* Linhas de contato, iguais nas listas e na página da igreja:
       Endereço: Rua ..., nº - Bairro, Itabira - MG, CEP   (link para o mapa)
       Telefone: (31) ...                                  (só se houver)
     Devolve uma lista de elementos. */
  function contatoIgreja(igreja) {
    var partes = [];
    var endereco = elEndereco(igreja);
    if (endereco) {
      partes.push(el('p', { classe: 'linha-endereco' }, [
        el('span', { classe: 'rotulo-endereco' }, 'Endereço'), ': ', endereco
      ]));
    }
    var tel = linkTelefone(igreja.telefone);
    var mesmoNumero = tel && numeroCompleto(igreja.whatsapp) === numeroCompleto(igreja.telefone);
    if (tel) {
      partes.push(el('p', { classe: 'linha-telefone' },
        [mesmoNumero ? 'Telefone e WhatsApp: ' : 'Telefone: ', tel]));
    }
    var zap = !mesmoNumero && linkWhatsapp(igreja.whatsapp);
    if (zap) { partes.push(el('p', { classe: 'linha-telefone' }, ['WhatsApp: ', zap])); }
    return partes;
  }

  /* Grupo de horários de um tipo, igual nas listas e na página da igreja:
       Missas:
       Terça a sexta-feira - 7h
     Devolve uma lista de elementos (vazia se não houver horários). */
  function horariosIgreja(igreja, tipo) {
    if (!atende(igreja, tipo)) { return []; }   // ex.: "sem_confissoes"
    if (!temHorarios(igreja, tipo)) {
      // Missas e confissões: a igreja aparece mesmo sem horários, com a frase
      // automática (some sozinha quando os horários forem cadastrados).
      if (!SEMPRE_APARECE[tipo]) { return []; }
      return [
        el('p', { classe: 'tipo-horarios' }, ROTULOS[tipo]),
        el('p', { classe: 'sem-horarios' }, SEM_HORARIOS)
      ];
    }
    var linhas = linhasDeHorarios(igreja[tipo]).map(elLinha);
    // Sem horário fixo (ex.: confissão por agendamento): o texto no lugar das linhas.
    if (igreja.info[tipo]) { linhas.push(el('li', {}, igreja.info[tipo])); }
    var partes = [
      el('p', { classe: 'tipo-horarios' }, ROTULOS[tipo]),
      el('ul', { classe: 'linhas-horario' }, linhas)
    ];
    if (igreja.aviso[tipo]) { partes.push(el('p', { classe: 'aviso-horarios' }, igreja.aviso[tipo])); }
    return partes;
  }

  /* A igreja tem horários deste tipo? (ou texto como "por agendamento") */
  function temHorarios(igreja, tipo) {
    return igreja[tipo].length > 0 || Boolean(igreja.info[tipo]);
  }

  /* Páginas em que todas as igrejas aparecem, mesmo sem horários. */
  var SEMPRE_APARECE = { missas: true, confissoes: true };
  var SEM_HORARIOS = 'Horários ainda não informados. Ligue para a paróquia.';

  /* A igreja aparece na página deste tipo? Missas e Confissões: todas;
     Adoração: só quem tem horário. */
  function apareceNaPagina(igreja, tipo) {
    if (!atende(igreja, tipo)) { return false; }
    return SEMPRE_APARECE[tipo] || temHorarios(igreja, tipo);
  }

  /* A igreja atende este tipo? "sem_confissoes": true = não atende
     confissões: some das páginas de confissão e da parte de confissões da
     página da igreja (sem frase nenhuma no lugar). */
  function atende(igreja, tipo) {
    return !(tipo === 'confissoes' && igreja.semConfissoes);
  }

  /* Bloco de uma igreja nas páginas Missas, Confissões e Adoração (faixa de
     largura total, fundo bege alternado): nome (link para a página da
     igreja), contato e os horários do tipo da página. */
  function blocoIgreja(igreja, tipo) {
    var dentro = el('div', { classe: 'bloco-dentro' }, [
      el('h2', { classe: 'nome-igreja' }, linkIgreja(igreja))
    ].concat(contatoIgreja(igreja), horariosIgreja(igreja, tipo)));
    return el('div', { classe: 'bloco-igreja' }, dentro);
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
    TIPOS: TIPOS,
    ROTULOS: ROTULOS,
    DIAS: DIAS,
    ORDEM: ORDEM,
    NOME_DIA: NOME_DIA,
    DIA_MASCULINO: DIA_MASCULINO,
    carregar: carregar,
    el: el,
    maiuscula: maiuscula,
    minutos: minutos,
    elIntervalo: elIntervalo,
    linkIgreja: linkIgreja,
    textoMensal: textoMensal,
    contatoIgreja: contatoIgreja,
    horariosIgreja: horariosIgreja,
    temHorarios: temHorarios,
    apareceNaPagina: apareceNaPagina,
    atende: atende,
    linkTelefone: linkTelefone,
    blocoIgreja: blocoIgreja,
    mostrarErro: mostrarErro,
    // expostos para testes
    limparDados: limparDados,
    textoDias: textoDias,
    linhasDeHorarios: linhasDeHorarios
  };
})();
