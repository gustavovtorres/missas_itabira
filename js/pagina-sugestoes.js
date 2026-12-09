/*
 * pagina-sugestoes.js – formulário "Contribua com o nosso site".
 *
 * As respostas vão para um Formulário Google (conta missasitabira@gmail.com).
 * Tudo o que for preciso trocar fica no bloco CONFIGURAÇÃO logo abaixo.
 * Nada é guardado no navegador (sem localStorage, sem cookies) e não há
 * limite de envios.
 */
(function () {
  'use strict';

  /* ===================== CONFIGURAÇÃO =====================
   *
   * 1. FORMULÁRIO GOOGLE (COLE AQUI O LINK DO FORMULÁRIO)
   *    Formulário: "Sugestões - Missas/Confissões Itabira", com três
   *    perguntas, nesta ordem: Nome (obrigatória), E-mail ou telefone
   *    (opcional) e Mensagem (obrigatória).
   *    - "endereco": o link do formulário trocando "viewform" por
   *      "formResponse" (sem o "?" e o que vem depois).
   *    - "campos": o código "entry.NNNN" de cada pergunta. Para descobrir:
   *      no formulário, três pontinhos → "Gerar link pré-preenchido",
   *      escreva algo em cada pergunta e veja os "entry.NNNN" no link gerado.
   *    Se mudar o formulário (ou criar outro), atualize os códigos aqui.
   *
   * 2. E-MAIL DO SITE: aparece só quando o envio falha.
   */
  var FORMULARIO = {
    endereco: 'https://docs.google.com/forms/d/e/1FAIpQLSe4h8teiiRanZ-lRM2G07Sp9lRvOHr7lFXc7MIM0vPRnjlnfA/formResponse',
    campos: {
      nome: 'entry.1682596860',     // "Nome" (obrigatória no Google)
      contato: 'entry.45847458',    // "E-mail ou telefone" (opcional)
      mensagem: 'entry.164029922'   // "Mensagem" (obrigatória no Google)
    }
  };
  var EMAIL = 'missasitabira@gmail.com';
  /* ======================================================== */

  // Campos obrigatórios no Google: se forem enviados vazios, o Google
  // descarta a resposta sem avisar. Por isso o site exige os dois antes.
  var OBRIGATORIOS = [['nome', 'Nome'], ['mensagem', 'Mensagem']];

  var form = document.getElementById('form-contribua');
  if (!form) { return; }
  var aviso = document.getElementById('form-aviso');
  var botao = form.querySelector('button[type="submit"]');
  var depois = null; // caixa "Obrigado pelo envio!" (criada no primeiro envio)

  function valor(nome) { return form.elements[nome].value.trim(); }

  function mostrarAviso(partes) {
    aviso.textContent = '';
    var p = document.createElement('p');
    partes.forEach(function (x) { p.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); });
    aviso.appendChild(p);
  }

  // Link mailto: com o e-mail do site (abre o aplicativo de e-mail).
  function linkEmail() {
    var a = document.createElement('a');
    a.href = 'mailto:' + EMAIL;
    a.textContent = EMAIL;
    return a;
  }

  // Confere os campos obrigatórios. Avisa em texto quais faltam
  // ("Preencha o campo Mensagem.") e leva o foco ao primeiro deles.
  function faltando() {
    var vazios = OBRIGATORIOS.filter(function (c) {
      var campo = form.elements[c[0]];
      var vazio = !campo.value.trim();
      if (vazio) { campo.setAttribute('aria-invalid', 'true'); } else { campo.removeAttribute('aria-invalid'); }
      return vazio;
    });
    if (!vazios.length) { return false; }
    var nomes = vazios.map(function (c) { return c[1]; });
    mostrarAviso([vazios.length === 1 ?
      'Preencha o campo ' + nomes[0] + '.' :
      'Preencha os campos ' + nomes.join(' e ') + '.']);
    form.elements[vazios[0][0]].focus();
    return true;
  }

  // Ao digitar num campo marcado como vazio, tira a marca.
  OBRIGATORIOS.forEach(function (c) {
    form.elements[c[0]].addEventListener('input', function () {
      if (this.value.trim()) { this.removeAttribute('aria-invalid'); }
    });
  });

  // Troca o formulário por "Obrigado pelo envio!" + botão "Enviar outra sugestão".
  function agradecer() {
    if (!depois) {
      depois = document.createElement('div');
      depois.className = 'depois-envio';
      var obrigado = document.createElement('p');
      obrigado.className = 'obrigado';
      obrigado.tabIndex = -1;
      obrigado.textContent = 'Obrigado pelo envio!';
      var outra = document.createElement('button');
      outra.type = 'button';
      outra.className = 'botao';
      outra.textContent = 'Enviar outra sugestão';
      outra.addEventListener('click', novaSugestao);
      var linha = document.createElement('p');
      linha.className = 'depois-envio-acoes';
      linha.appendChild(outra);
      depois.appendChild(obrigado);
      depois.appendChild(linha);
      form.parentNode.insertBefore(depois, form.nextSibling);
    }
    form.hidden = true;
    depois.hidden = false;
    depois.querySelector('.obrigado').focus();
  }

  // Mostra o formulário de novo, vazio, sem recarregar a página.
  function novaSugestao() {
    form.reset();
    aviso.textContent = '';
    botao.disabled = false;
    depois.hidden = true;
    form.hidden = false;
    form.elements.nome.focus();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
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
      .then(function () {
        botao.disabled = false;
        aviso.textContent = '';
        agradecer();
      })
      .catch(function () {
        botao.disabled = false;
        mostrarAviso(['Não foi possível enviar. Confira a internet e tente de novo, ou envie sua sugestão para ', linkEmail(), '.']);
      });
  });
})();
