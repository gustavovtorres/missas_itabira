/*
 * pagina-igreja.js – página de uma igreja: igreja.html?id=<id da igreja>
 * Mostra endereço, telefone, "Como chegar?" e todos os horários.
 */
(function () {
  'use strict';
  var H = window.Horarios;
  var el = H.el;

  var titulo = document.getElementById('titulo');
  var caixa = document.getElementById('detalhe-igreja');
  var id = new URLSearchParams(location.search).get('id');

  function secao(idSecao, texto, horarios, vazio) {
    var h2 = H.tituloSecao(texto, 2, 'sec-' + idSecao);
    return el('section', { 'aria-labelledby': 'sec-' + idSecao }, [
      h2,
      H.listaPorDia(horarios) || el('p', {}, vazio)
    ]);
  }

  function naoEncontrada() {
    titulo.textContent = 'Igreja não encontrada';
    document.title = 'Igreja não encontrada – Horários de Missa em Itabira';
    caixa.appendChild(el('p', {}, 'Não encontramos esta igreja. Veja a lista de todas as igrejas:'));
    caixa.appendChild(el('p', {}, el('a', { classe: 'botao', href: 'missas.html' }, [
      el('span', {}, 'Ver todas as igrejas'),
      el('span', { classe: 'seta-dir', 'aria-hidden': 'true' }, '›')
    ])));
  }

  H.carregar().then(function (dados) {
    caixa.textContent = '';
    caixa.removeAttribute('aria-busy');
    var igreja = id && dados.porId[id];
    if (!igreja) { naoEncontrada(); return; }

    titulo.textContent = igreja.nome;
    document.title = igreja.nome + ' – Horários de Missa em Itabira';

    var contato = el('section', { 'aria-labelledby': 'sec-endereco', classe: 'contato' }, [
      H.tituloSecao('Endereço', 2, 'sec-endereco'),
      el('p', {}, H.textoEndereco(igreja))
    ]);
    var tel = H.linkTelefone(igreja.telefone);
    if (tel) { contato.appendChild(el('p', {}, ['Telefone: ', tel])); }
    // Aqui o endereço já está na página: o painel mostra só o mapa e o botão.
    var cc = H.comoChegar(igreja, false);
    if (cc) {
      contato.appendChild(el('p', { classe: 'linha-como-chegar' }, cc.botao));
      contato.appendChild(cc.painel);
    }
    caixa.appendChild(contato);

    caixa.appendChild(secao('missas', 'Missas', igreja.missas, 'Nenhuma missa cadastrada.'));
    caixa.appendChild(secao('confissoes', 'Confissões', igreja.confissoes, 'Nenhum horário de confissão cadastrado.'));
    caixa.appendChild(secao('adoracao', 'Adoração', igreja.adoracoes, 'Nenhum horário de adoração cadastrado.'));
  }).catch(function (erro) {
    console.error(erro);
    H.mostrarErro(caixa);
  });
})();
