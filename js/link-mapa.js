/*
 * link-mapa.js – transforma o endereço de uma igreja num link que abre o
 * aplicativo de mapas do aparelho (sem mapa embutido na página).
 *
 * Uso:
 *   var a = LinkMapa.criar(igreja, 'Rua X, 10 - Centro, Itabira - MG, 35900-000');
 *   linha.appendChild(a);
 *
 * Para onde o link leva, conforme o aparelho:
 *   - Android: geo:0,0?q=<busca> (abre a lista de aplicativos de mapa
 *     instalados: Google Maps, Waze etc.);
 *   - iPhone/iPad: https://maps.apple.com/?q=<busca>;
 *   - computador: Google Maps numa nova aba.
 * A busca é "Nome da igreja, endereço, Itabira - MG". Se a igreja tiver
 * latitude e longitude no horarios.json, usa as coordenadas (mais preciso).
 */
(function () {
  'use strict';

  // Para escrever "da Igreja..." / "do Santuário..." no nome do link.
  var FEMININO = /^(igreja|capela|par[oó]quia|matriz|catedral|bas[ií]lica|comunidade|casa)\b/i;
  var MASCULINO = /^(santu[aá]rio|mosteiro|convento|semin[aá]rio|orat[oó]rio|centro)\b/i;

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

  /* Coordenadas válidas da igreja, ou null se não estiverem preenchidas. */
  function coordenadas(igreja) {
    if (igreja.latitude === undefined || igreja.latitude === null || igreja.latitude === '' ||
        igreja.longitude === undefined || igreja.longitude === null || igreja.longitude === '') {
      return null;
    }
    var lat = Number(igreja.latitude), lng = Number(igreja.longitude);
    if (!isFinite(lat) || !isFinite(lng) || (lat === 0 && lng === 0)) { return null; }
    return { lat: lat, lng: lng };
  }

  /* { href, novaAba } do link para o aplicativo de mapas. */
  function destino(igreja, endereco) {
    var c = coordenadas(igreja);
    // "busca_mapa" no horarios.json (ex.: um Plus Code "58GR9QGC+MX Itabira")
    // vale no lugar do nome e do endereço.
    var busca = igreja.buscaMapa || [igreja.nome, endereco].filter(Boolean).join(', ');
    if (!/itabira/i.test(busca)) { busca += ', Itabira - MG'; }
    var q = encodeURIComponent(busca);
    var tipo = tipoDeAparelho();

    if (tipo === 'android') {
      if (c) {
        // Parênteses no nome atrapalhariam o rótulo do alfinete.
        var rotulo = encodeURIComponent(igreja.nome.replace(/[()]/g, ''));
        return { href: 'geo:' + c.lat + ',' + c.lng + '?q=' + c.lat + ',' + c.lng + '(' + rotulo + ')', novaAba: false };
      }
      return { href: 'geo:0,0?q=' + q, novaAba: false };
    }
    if (tipo === 'ios') {
      if (c) {
        return { href: 'https://maps.apple.com/?q=' + encodeURIComponent(igreja.nome) +
          '&ll=' + c.lat + ',' + c.lng, novaAba: false };
      }
      return { href: 'https://maps.apple.com/?q=' + q, novaAba: false };
    }
    return {
      href: 'https://www.google.com/maps/search/?api=1&query=' + (c ? c.lat + ',' + c.lng : q),
      novaAba: true
    };
  }

  /* <a> com o texto do endereço inteiro (área de toque grande).
     Sem endereço (só "busca_mapa"), o texto do link é "ver no mapa". */
  function criar(igreja, endereco) {
    var d = destino(igreja, endereco);
    var a = document.createElement('a');
    a.className = 'link-endereco';
    a.href = d.href;
    // O nome acessível começa pela ação e inclui o texto visível do endereço
    // (WCAG 2.5.3: quem usa comando de voz fala o que vê).
    var nome = endereco ?
      'Abrir o endereço ' + de(igreja.nome) + igreja.nome + ' no aplicativo de mapas: ' + endereco :
      'Ver no mapa a localização ' + de(igreja.nome) + igreja.nome;
    if (d.novaAba) {
      a.target = '_blank';
      a.rel = 'noopener';
      nome += ' (abre em outra aba)';
    }
    a.setAttribute('aria-label', nome);
    a.textContent = endereco || 'ver no mapa';
    return a;
  }

  window.LinkMapa = { criar: criar, destino: destino };
})();
