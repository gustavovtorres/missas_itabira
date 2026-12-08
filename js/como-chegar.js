/*
 * como-chegar.js – link "Como chegar? ▼" com painel de mapa.
 * Usado em todas as páginas que mostram uma igreja.
 *
 * Uso:
 *   var cc = ComoChegar.criar(igreja, { endereco: 'Rua X, 10 – Centro, Itabira-MG' });
 *   if (cc) {
 *     linha.appendChild(cc.botao);   // no fim da linha da igreja
 *     linha.appendChild(cc.painel);  // logo abaixo (fica escondido até o toque)
 *   }
 * O painel mostra: endereço completo (se informado), mapa pequeno e o botão
 * "Abrir no aplicativo de mapas". Devolve null se a igreja não tiver latitude
 * e longitude.
 */
(function () {
  'use strict';

  /* ===== COLE AQUI A CHAVE DO GOOGLE MAPS =====
   * Use uma chave da "Maps Embed API" (gratuita), restrita ao domínio do site.
   * Enquanto estiver vazia (''), o mapa usado é o do OpenStreetMap. */
  var CHAVE_GOOGLE_MAPS = '';

  var contador = 0;

  // Para escrever "Como chegar à Igreja..." / "ao Santuário..." / "Mapa da Capela...".
  var FEMININO = /^(igreja|capela|par[oó]quia|matriz|catedral|bas[ií]lica|comunidade|casa)\b/i;
  var MASCULINO = /^(santu[aá]rio|mosteiro|convento|semin[aá]rio|orat[oó]rio|centro)\b/i;

  function para(nome) {
    return FEMININO.test(nome) ? 'à ' : MASCULINO.test(nome) ? 'ao ' : 'até ';
  }
  function de(nome) {
    return FEMININO.test(nome) ? 'da ' : MASCULINO.test(nome) ? 'do ' : 'de ';
  }

  function tipoDeAparelho() {
    var ua = navigator.userAgent || '';
    if (/android/i.test(ua)) { return 'android'; }
    // iPad novo se apresenta como "MacIntel", mas tem tela de toque.
    if (/iPad|iPhone|iPod/.test(ua) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
      return 'ios';
    }
    return 'computador';
  }

  function linkDoAplicativo(igreja) {
    var lat = igreja.latitude, lng = igreja.longitude;
    var tipo = tipoDeAparelho();
    if (tipo === 'android') {
      // Abre a lista de aplicativos de mapa instalados. Parênteses no nome
      // atrapalhariam o rótulo, por isso são retirados.
      var rotulo = igreja.nome.replace(/[()]/g, '');
      return { href: 'geo:' + lat + ',' + lng + '?q=' + lat + ',' + lng +
        '(' + encodeURIComponent(rotulo) + ')', novaAba: false };
    }
    if (tipo === 'ios') {
      return { href: 'https://maps.apple.com/?q=' + encodeURIComponent(igreja.nome) +
        '&ll=' + lat + ',' + lng, novaAba: false };
    }
    return { href: 'https://www.google.com/maps/search/?api=1&query=' + lat + ',' + lng,
      novaAba: true };
  }

  function enderecoDoMapa(igreja) {
    var lat = igreja.latitude, lng = igreja.longitude;
    if (CHAVE_GOOGLE_MAPS) {
      return 'https://www.google.com/maps/embed/v1/place?key=' +
        encodeURIComponent(CHAVE_GOOGLE_MAPS) + '&q=' + lat + ',' + lng +
        '&zoom=16&language=pt-BR';
    }
    var d = 0.004; // tamanho da área mostrada em volta da igreja
    return 'https://www.openstreetmap.org/export/embed.html?bbox=' +
      (lng - d) + ',' + (lat - d * 0.75) + ',' + (lng + d) + ',' + (lat + d * 0.75) +
      '&layer=mapnik&marker=' + lat + ',' + lng;
  }

  function criar(igrejaOriginal, opcoes) {
    opcoes = opcoes || {};
    var lat = Number(igrejaOriginal && igrejaOriginal.latitude);
    var lng = Number(igrejaOriginal && igrejaOriginal.longitude);
    if (!isFinite(lat) || !isFinite(lng) || (lat === 0 && lng === 0)) { return null; }
    var igreja = { nome: igrejaOriginal.nome, latitude: lat, longitude: lng };

    contador += 1;
    var idPainel = 'mapa-painel-' + contador;
    var nomeAbrir = 'Como chegar ' + para(igreja.nome) + igreja.nome;
    var nomeFechar = 'Fechar mapa ' + de(igreja.nome) + igreja.nome;

    var botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'como-chegar';
    botao.setAttribute('aria-expanded', 'false');
    botao.setAttribute('aria-controls', idPainel);
    botao.setAttribute('aria-label', nomeAbrir);
    var texto = document.createElement('span');
    texto.className = 'como-chegar-texto';
    texto.textContent = 'Como chegar?';
    var seta = document.createElement('span');
    seta.className = 'seta';
    seta.setAttribute('aria-hidden', 'true');
    seta.textContent = '▼';
    botao.appendChild(texto);
    botao.appendChild(seta);

    var painel = document.createElement('div');
    painel.className = 'como-chegar-painel';
    painel.id = idPainel;
    painel.hidden = true;

    var montado = false;

    // O mapa só é criado na primeira vez que o painel abre (economiza internet).
    function montarPainel() {
      if (opcoes.endereco) {
        var end = document.createElement('p');
        end.className = 'endereco-completo';
        end.textContent = opcoes.endereco;
        painel.appendChild(end);
      }

      var mapa = document.createElement('iframe');
      mapa.className = 'mapa';
      mapa.src = enderecoDoMapa(igreja);
      mapa.title = 'Mapa ' + de(igreja.nome) + igreja.nome;
      mapa.setAttribute('loading', 'lazy');
      mapa.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
      painel.appendChild(mapa);

      var destino = linkDoAplicativo(igreja);
      var app = document.createElement('a');
      app.className = 'botao';
      app.href = destino.href;
      var rotulo = document.createElement('span');
      rotulo.textContent = 'Abrir no aplicativo de mapas';
      app.appendChild(rotulo);
      if (destino.novaAba) {
        app.target = '_blank';
        app.rel = 'noopener';
        var aviso = document.createElement('span');
        aviso.className = 'nova-aba';
        aviso.textContent = ' (abre em outra aba)';
        rotulo.appendChild(aviso);
      }
      var linha = document.createElement('p');
      linha.className = 'como-chegar-app';
      linha.appendChild(app);
      painel.appendChild(linha);
    }

    botao.addEventListener('click', function () {
      var abrir = botao.getAttribute('aria-expanded') !== 'true';
      if (abrir && !montado) { montarPainel(); montado = true; }
      painel.hidden = !abrir;
      botao.setAttribute('aria-expanded', abrir ? 'true' : 'false');
      botao.setAttribute('aria-label', abrir ? nomeFechar : nomeAbrir);
      texto.textContent = abrir ? 'Fechar mapa' : 'Como chegar?';
      // O foco continua no botão (não movemos o foco de propósito).
    });

    return { botao: botao, painel: painel };
  }

  window.ComoChegar = { criar: criar };
})();
