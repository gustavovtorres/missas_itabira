/*
 * pagina-sugestoes.js – formulário "Contribua com o nosso site".
 *
 * As respostas vão para um Formulário Google. Tudo o que precisa ser
 * preenchido fica no bloco CONFIGURAÇÃO logo abaixo.
 */
(function () {
  'use strict';

  /* ===================== CONFIGURAÇÃO =====================
   *
   * 1. FORMULÁRIO GOOGLE (COLE AQUI O LINK DO FORMULÁRIO)
   *    a) Crie um Formulário Google com três perguntas de "Resposta curta" /
   *       "Parágrafo": Nome, E-mail ou telefone, Mensagem.
   *    b) No formulário, clique nos três pontinhos → "Gerar link
   *       pré-preenchido". Escreva algo em cada pergunta (ex.: NOME, CONTATO,
   *       MENSAGEM), clique em "Gerar link" e copie o link.
   *    c) O link tem esta cara:
   *       https://docs.google.com/forms/d/e/1FAIpQL.../viewform?usp=pp_url
   *         &entry.111111=NOME&entry.222222=CONTATO&entry.333333=MENSAGEM
   *    d) Em "endereco", cole o começo do link trocando "viewform" por
   *       "formResponse" (sem o "?" e o que vem depois):
   *       'https://docs.google.com/forms/d/e/1FAIpQL.../formResponse'
   *    e) Em "campos", cole cada código "entry.NNNN" no campo certo.
   *    Enquanto "endereco" estiver vazio, o botão "Enviar" só mostra o aviso
   *    "Formulário em breve" com o link do WhatsApp.
   *
   * 2. WHATSAPP (COLE AQUI O NÚMERO DO WHATSAPP)
   *    Só números: 55 + DDD + número. Exemplo: '5531999998888'.
   */
  var FORMULARIO = {
    endereco: '', // ex.: 'https://docs.google.com/forms/d/e/XXXX/formResponse'
    campos: {
      nome: '',     // ex.: 'entry.111111'
      contato: '',  // ex.: 'entry.222222'
      mensagem: ''  // ex.: 'entry.333333'
    }
  };
  var WHATSAPP = ''; // ex.: '5531999998888'
  /* ======================================================== */

  var form = document.getElementById('form-contribua');
  if (!form) { return; }
  var aviso = document.getElementById('form-aviso');
  var botao = form.querySelector('button[type="submit"]');

  var configurado = /^https:\/\/docs\.google\.com\/forms\/.+\/formResponse$/.test(FORMULARIO.endereco) &&
    FORMULARIO.campos.nome && FORMULARIO.campos.contato && FORMULARIO.campos.mensagem;

  function valor(nome) { return form.elements[nome].value.trim(); }

  function mostrarAviso(partes) {
    aviso.textContent = '';
    var p = document.createElement('p');
    partes.forEach(function (x) { p.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); });
    aviso.appendChild(p);
  }

  function linkWhatsapp(texto) {
    var numero = WHATSAPP.replace(/\D/g, '');
    if (numero.length < 12) { return texto; } // sem número: só o texto
    var msg = 'Olá! Tenho uma sugestão para o site Horários de Missa em Itabira: ' + valor('mensagem');
    var a = document.createElement('a');
    a.href = 'https://wa.me/' + numero + '?text=' + encodeURIComponent(msg);
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = texto;
    var sr = document.createElement('span');
    sr.className = 'sr';
    sr.textContent = ' (abre o WhatsApp)';
    a.appendChild(sr);
    return a;
  }

  // Confere os campos obrigatórios e avisa em texto qual falta.
  function faltando() {
    var campos = [['nome', 'Nome'], ['mensagem', 'Mensagem']];
    for (var i = 0; i < campos.length; i++) {
      var campo = form.elements[campos[i][0]];
      campo.removeAttribute('aria-invalid');
    }
    for (var j = 0; j < campos.length; j++) {
      var c = form.elements[campos[j][0]];
      if (!c.value.trim()) {
        c.setAttribute('aria-invalid', 'true');
        mostrarAviso(['Preencha o campo "' + campos[j][1] + '".']);
        c.focus();
        return true;
      }
    }
    return false;
  }

  function agradecer() {
    var obrigado = document.createElement('p');
    obrigado.className = 'obrigado';
    obrigado.tabIndex = -1;
    obrigado.textContent = 'Obrigado pelo envio!';
    form.parentNode.replaceChild(obrigado, form);
    obrigado.focus();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    if (!configurado) {
      mostrarAviso(['Formulário em breve. Enquanto isso, ', linkWhatsapp('fale conosco pelo WhatsApp'), '.']);
      return;
    }
    if (faltando()) { return; }

    var dados = new URLSearchParams();
    dados.append(FORMULARIO.campos.nome, valor('nome'));
    dados.append(FORMULARIO.campos.contato, valor('contato'));
    dados.append(FORMULARIO.campos.mensagem, valor('mensagem'));

    botao.disabled = true;
    mostrarAviso(['Enviando…']);
    // O Google não deixa ler a resposta (modo "no-cors"): se a internet
    // funcionou, consideramos enviado.
    fetch(FORMULARIO.endereco, { method: 'POST', mode: 'no-cors', body: dados })
      .then(agradecer)
      .catch(function () {
        botao.disabled = false;
        mostrarAviso(['Não foi possível enviar. Confira a internet e tente de novo, ou ', linkWhatsapp('fale conosco pelo WhatsApp'), '.']);
      });
  });
})();
