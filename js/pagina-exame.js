/*
 * pagina-exame.js – página Exame de Consciência.
 * Todo o texto vem de dados/exame.json (fácil de revisar sem mexer no código).
 *
 * Marcação aceita nos textos:
 *   **texto**  → negrito
 *   *texto*    → itálico
 *   (CIC 1385; cân. 916), (cf. 1Cor ...) → referência em letra menor
 */
(function () {
  'use strict';

  var caixa = document.getElementById('exame');

  function el(tag, atributos, filhos) {
    var e = document.createElement(tag);
    Object.keys(atributos || {}).forEach(function (k) {
      if (k === 'classe') { e.className = atributos[k]; } else { e.setAttribute(k, atributos[k]); }
    });
    [].concat(filhos === undefined ? [] : filhos).forEach(function (f) {
      if (f === null || f === undefined) { return; }
      e.appendChild(typeof f === 'string' ? document.createTextNode(f) : f);
    });
    return e;
  }

  /* Converte a marcação simples em elementos, sem nunca usar innerHTML. */
  var MARCACAO = /(\*\*[^*]+\*\*|\*[^*]+\*|\((?:cf\. |CIC |cân\. )[^)]*\))/g;
  function texto(conteudo) {
    var frag = document.createDocumentFragment();
    String(conteudo || '').split(MARCACAO).forEach(function (parte) {
      if (!parte) { return; }
      if (/^\*\*[^*]+\*\*$/.test(parte)) {
        frag.appendChild(el('strong', {}, parte.slice(2, -2)));
      } else if (/^\*[^*]+\*$/.test(parte)) {
        frag.appendChild(el('em', {}, parte.slice(1, -1)));
      } else if (/^\(/.test(parte)) {
        frag.appendChild(el('small', { classe: 'referencia' }, parte));
      } else {
        frag.appendChild(document.createTextNode(parte));
      }
    });
    return frag;
  }

  function botaoLink(rotulo, href) {
    return el('a', { classe: 'botao', href: href }, [
      el('span', {}, rotulo),
      el('span', { classe: 'seta-dir', 'aria-hidden': 'true' }, '›')
    ]);
  }

  /* Um Mandamento: título serifado e as perguntas já visíveis (sem clicar). */
  function mandamento(item) {
    // TODO: caixas para marcar os pecados (fase futura). Cada pergunta abaixo
    // ganhará um <input type="checkbox"> com <label>, só no navegador (sem
    // salvar nem enviar nada), com botões "Limpar tudo" e "Imprimir".
    var perguntas = el('ul', { classe: 'perguntas' }, (item.perguntas || []).map(function (p) {
      return el('li', {}, texto(p));
    }));
    return el('div', { classe: 'mandamento' }, [
      el('h3', { classe: 'mandamento-titulo' }, item.titulo),
      item.subtitulo ? el('p', { classe: 'mandamento-sub' }, item.subtitulo) : null,
      perguntas
    ]);
  }

  /* Item retrátil discreto (fechado ao abrir a página; não sai na impressão). */
  function retratil(r) {
    var corpo = el('div', { classe: 'retratil-corpo' });
    (r.blocos || []).forEach(function (b) {
      var e = bloco(b);
      if (e) { corpo.appendChild(e); }
    });
    return el('details', { classe: 'retratil', id: r.id }, [
      el('summary', {}, [
        el('span', { classe: 'retratil-titulo' }, r.titulo),
        el('span', { classe: 'seta', 'aria-hidden': 'true' }, '▼')
      ]),
      corpo
    ]);
  }

  function bloco(b) {
    switch (b.tipo) {
      case 'subtitulo':
        return el('h3', {}, b.texto);
      case 'paragrafo':
        return el('p', {}, texto(b.texto));
      case 'lista-numerada':
        return el('ol', {}, (b.itens || []).map(function (i) { return el('li', {}, texto(i)); }));
      case 'citacao':
        return el('blockquote', { classe: 'citacao' }, [
          el('p', {}, texto(b.texto)),
          b.fonte ? el('p', { classe: 'citacao-fonte' }, '(' + b.fonte + ')') : null
        ]);
      case 'oracao':
        return el('div', { classe: 'oracao' }, el('p', {}, texto(b.texto)));
      case 'destaque':
        return el('div', { classe: 'destaque' }, [
          el('p', {}, texto(b.texto)),
          b.botao ? el('p', {}, botaoLink(b.botao, 'confissoes.html')) : null
        ]);
      case 'mandamentos':
        return el('div', { classe: 'mandamentos' }, (b.itens || []).map(mandamento));
      default:
        console.warn('Bloco desconhecido em exame.json:', b);
        return null;
    }
  }

  function montar(dados) {
    caixa.textContent = '';
    caixa.removeAttribute('aria-busy');

    if (dados.introducao) {
      caixa.appendChild(el('p', { classe: 'introducao' }, texto(dados.introducao)));
    }

    var retrateis = (dados.retrateis || []).map(retratil);
    if (retrateis.length) { caixa.appendChild(el('div', { classe: 'retrateis' }, retrateis)); }

    (dados.secoes || []).forEach(function (s) {
      var secao = el('section', { 'aria-labelledby': 'sec-' + s.id, classe: 'secao-exame' }, [
        el('h2', { classe: 'titulo-secao', id: 'sec-' + s.id }, s.titulo)
      ]);
      (s.blocos || []).forEach(function (b) {
        var e = bloco(b);
        if (e) { secao.appendChild(e); }
      });
      caixa.appendChild(secao);
    });

    var imprimir = el('button', { type: 'button', classe: 'botao botao-claro' }, 'Imprimir');
    imprimir.addEventListener('click', function () { window.print(); });
    caixa.appendChild(el('p', { classe: 'acoes-exame' }, [
      botaoLink('Ver horários de confissão', 'confissoes.html'),
      ' ',
      imprimir
    ]));
  }

  fetch('dados/exame.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) { throw new Error('HTTP ' + r.status); } return r.json(); })
    .then(montar)
    .catch(function (erro) {
      console.error(erro);
      caixa.removeAttribute('aria-busy');
      caixa.textContent = '';
      caixa.appendChild(el('div', { classe: 'mensagem-erro', role: 'alert' }, [
        el('p', {}, 'Não foi possível carregar o texto.'),
        el('p', {}, 'Verifique a internet e tente de novo daqui a pouco.')
      ]));
    });
})();
