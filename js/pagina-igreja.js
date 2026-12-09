/*
 * pagina-igreja.js – página de uma igreja: igreja.html?id=<id da igreja>
 * Mesmo estilo do bloco da igreja nas listas de Missas/Confissões/Adoração,
 * num único bloco bege-claro:
 *   « Voltar
 *   Nome da igreja
 *   Endereço: ... (link para o mapa)
 *   Telefone: ...
 *   Missas: / Confissões: / Adoração:  (só os que a igreja tiver)
 *   linhas "Dias - Horários" (mesma função das listas)
 */
(function () {
  'use strict';
  var H = window.Horarios;
  var el = H.el;

  var titulo = document.getElementById('titulo');
  var caixa = document.getElementById('detalhe-igreja');
  var voltar = document.getElementById('voltar');
  var id = new URLSearchParams(location.search).get('id');

  /* "« Voltar": volta para a página anterior do próprio site. Se a pessoa
     chegou direto (link compartilhado, favorito), o link leva para Missas. */
  var veioDoSite = false;
  try {
    veioDoSite = document.referrer && new URL(document.referrer).origin === location.origin &&
      history.length > 1;
  } catch (e) { /* referrer inválido: fica o link para Missas */ }
  if (veioDoSite) {
    voltar.addEventListener('click', function (evento) {
      evento.preventDefault();
      history.back();
    });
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

    H.contatoIgreja(igreja).forEach(function (e) { caixa.appendChild(e); });
    H.TIPOS.forEach(function (tipo) {
      H.horariosIgreja(igreja, tipo).forEach(function (e) { caixa.appendChild(e); });
    });
  }).catch(function (erro) {
    console.error(erro);
    H.mostrarErro(caixa);
  });
})();
