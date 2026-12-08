/*
 * data-real.js – descobre a data e a hora certas, sem confiar no relógio do celular.
 *
 * Por quê: muitos celulares estão com a data ou a hora erradas. Se o site usasse
 * o relógio do aparelho, "Missas de hoje" mostraria o dia errado.
 *
 * Como funciona:
 * 1. Pedimos ao servidor só o cabeçalho da própria página
 *    (fetch com method 'HEAD' e cache 'no-store', para não vir uma cópia antiga).
 * 2. Toda resposta HTTP traz o cabeçalho "Date", com a hora do servidor em UTC.
 * 3. Convertemos essa hora para o fuso de Itabira (America/Sao_Paulo) com
 *    Intl.DateTimeFormat.
 * 4. Guardamos a diferença entre o servidor e o aparelho. Assim, depois, a hora
 *    certa é "relógio do aparelho + diferença", sem nova consulta.
 * 5. Se a consulta falhar (sem internet, arquivo aberto direto do computador),
 *    usamos o relógio do aparelho como último recurso.
 *
 * Uso nas páginas:
 *   DataReal.obter().then(function (hoje) {
 *     hoje.diaSemana  // 0 = domingo ... 6 = sábado
 *     hoje.dia, hoje.mes, hoje.ano, hoje.hora, hoje.minuto
 *     hoje.fonte      // 'servidor' ou 'aparelho'
 *     hoje.relogioErrado  // true se o aparelho difere mais de 1 hora
 *     hoje.agora()    // recalcula a data/hora certa neste momento
 *   });
 */
(function () {
  'use strict';

  var FUSO = 'America/Sao_Paulo';
  var LIMITE_RELOGIO_ERRADO_MS = 60 * 60 * 1000; // 1 hora
  var TEMPO_MAXIMO_ESPERA_MS = 5000; // internet lenta: desiste após 5 segundos

  var NOMES_DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira',
    'quinta-feira', 'sexta-feira', 'sábado'];
  var NOMES_MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var INDICE_DIA = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  var formatador = new Intl.DateTimeFormat('en-US', {
    timeZone: FUSO,
    year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: 'numeric', weekday: 'short',
    hourCycle: 'h23'
  });

  /* Converte um instante (milissegundos UTC) em data e hora de Itabira. */
  function partesEmItabira(ms) {
    var p = {};
    formatador.formatToParts(new Date(ms)).forEach(function (parte) {
      p[parte.type] = parte.value;
    });
    return {
      ano: Number(p.year),
      mes: Number(p.month), // 1 a 12
      dia: Number(p.day),
      hora: Number(p.hour) % 24, // alguns navegadores antigos escrevem "24"
      minuto: Number(p.minute),
      diaSemana: INDICE_DIA[p.weekday]
    };
  }

  /* Pergunta a hora ao servidor. Devolve a diferença (servidor − aparelho) em ms. */
  function consultarServidor() {
    if (!window.fetch || location.protocol === 'file:') {
      return Promise.reject(new Error('sem servidor'));
    }
    var controle = window.AbortController ? new AbortController() : null;
    var espera = controle ? setTimeout(function () { controle.abort(); }, TEMPO_MAXIMO_ESPERA_MS) : null;
    var antes = Date.now();

    return fetch(location.href, {
      method: 'HEAD',
      cache: 'no-store',
      signal: controle ? controle.signal : undefined
    }).then(function (resposta) {
      clearTimeout(espera);
      var cabecalho = resposta.headers.get('Date');
      var servidorMs = cabecalho ? Date.parse(cabecalho) : NaN;
      if (isNaN(servidorMs)) { throw new Error('sem cabeçalho Date'); }
      // A resposta leva um tempo para chegar: comparamos com o meio do caminho.
      var aparelhoMs = (antes + Date.now()) / 2;
      return servidorMs - aparelhoMs;
    }, function (erro) {
      clearTimeout(espera);
      throw erro;
    });
  }

  function montar(diferencaMs, fonte) {
    function agora() {
      var r = partesEmItabira(Date.now() + diferencaMs);
      r.fonte = fonte;
      r.diferencaMs = diferencaMs;
      r.relogioErrado = Math.abs(diferencaMs) > LIMITE_RELOGIO_ERRADO_MS;
      r.agora = agora;
      return r;
    }
    return agora();
  }

  var promessa = null;

  /* Faz a consulta uma única vez por página; as chamadas seguintes reaproveitam. */
  function obter() {
    if (!promessa) {
      promessa = consultarServidor().then(function (diferenca) {
        return montar(diferenca, 'servidor');
      }, function () {
        return montar(0, 'aparelho'); // último recurso: relógio do aparelho
      });
    }
    return promessa;
  }

  /* "terça-feira, 8 de dezembro" */
  function textoHoje(d) {
    return NOMES_DIAS[d.diaSemana] + ', ' + d.dia + ' de ' + NOMES_MESES[d.mes - 1];
  }

  window.DataReal = {
    obter: obter,
    textoHoje: textoHoje,
    partesEmItabira: partesEmItabira // exposto para testes
  };
})();
