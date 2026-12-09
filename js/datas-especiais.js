/*
 * datas-especiais.js – confissões em datas especiais (Advento e Natal,
 * Quaresma...), lidas de dados/datas-especiais.json.
 *
 * - Páginas Confissões e Confissões por dia: bloco de destaque logo abaixo
 *   de "Site atualizado em" (<div id="datas-especiais">), agrupado por dia:
 *     Quinta-feira, 10 de dezembro
 *     14h30 às 17h30 – Igreja Matriz São João Batista (Paróquia São João Batista)
 *     Confissão individual, por agendamento: (31) 3840-2808   (itálico)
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
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || !hora || !texto(bruto.local)) {
      console.warn('Data especial ignorada:', bruto);
      return null;
    }
    var item = {
      data: data,
      hora: hora,
      ate: normalizarHora(bruto.ate),
      local: texto(bruto.local),
      paroquia: texto(bruto.paroquia),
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
          return a.data.localeCompare(b.data) || a.hora.localeCompare(b.hora) ||
            a.local.localeCompare(b.local, 'pt-BR');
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

  /* <li> de um atendimento:
       14h30 às 17h30 – Igreja Matriz São João Batista (Paróquia São João Batista)
       Confissão individual, por agendamento: (31) 3840-2808 */
  function elItem(i) {
    var linha = el('p', { classe: 'especial-linha' }, elHora(i.hora));
    if (i.ate) { linha.appendChild(document.createTextNode(' às ')); linha.appendChild(elHora(i.ate)); }
    linha.appendChild(document.createTextNode(' – '));
    linha.appendChild(i.idIgreja ?
      el('a', { href: 'igreja.html?id=' + encodeURIComponent(i.idIgreja) }, i.local) :
      document.createTextNode(i.local));
    if (i.paroquia && i.paroquia !== i.local) {
      linha.appendChild(document.createTextNode(' (' + i.paroquia + ')'));
    }
    var descricao = i.obs || (i.tipo ? 'Confissão ' + i.tipo : '');
    var tel = linkTelefone(i.telefone);
    var detalhe = null;
    if (descricao || tel) {
      detalhe = el('p', { classe: 'especial-detalhe' }, descricao);
      if (tel) {
        detalhe.appendChild(document.createTextNode(descricao ? ': ' : 'Telefone: '));
        detalhe.appendChild(el('span', { classe: 'linha-telefone' }, tel));
      }
    }
    return el('li', {}, [linha, detalhe]);
  }

  /* Bloco de destaque das páginas de confissão. */
  function montarBloco(caixa, info) {
    var dentro = el('div', { classe: 'especial-dentro' }, [
      el('h2', { classe: 'titulo-secao especial-titulo', id: 'titulo-' + info.id }, info.titulo),
      info.frase ? el('p', { classe: 'especial-frase' }, info.frase) : null
    ]);
    info.dias.forEach(function (dia) {
      dentro.appendChild(el('h3', { classe: 'especial-dia' }, el('time', { datetime: dia.data }, textoData(dia.data))));
      dentro.appendChild(el('ul', { classe: 'especial-lista' }, dia.itens.map(elItem)));
    });
    // Se a página já foi para outro ponto (ex.: #quarta), volta a ele depois
    // de o bloco entrar em cima, para não deslocar o que a pessoa está vendo.
    var alvo = location.hash.length > 1 && decodeURIComponent(location.hash.slice(1)) !== info.id ?
      document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    caixa.textContent = '';
    caixa.appendChild(el('section', {
      classe: 'bloco-especial', id: info.id, tabindex: '-1', 'aria-labelledby': 'titulo-' + info.id
    }, dentro));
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
    if (bloco) { montarBloco(bloco, info); }
    if (chamada) { montarChamada(chamada, info); }
  }).catch(function (erro) {
    console.error(erro);   // sem o arquivo: a página segue normal, sem o bloco
  });

  window.DatasEspeciais = { carregar: carregar, textoData: textoData };
})();
