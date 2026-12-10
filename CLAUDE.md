# CLAUDE.md – Horários de Missa em Itabira

Site com horários de missas, confissões e adorações em Itabira-MG.
Inspirado no visual de missadiariabh.com.

## Público e tecnologia

- Público principal: pessoas idosas, usando celular, pouco acostumadas com internet.
  Toda decisão de layout e texto parte disso.
- Site estático: HTML, CSS e JavaScript puro. **Sem framework, sem build, sem npm
  no site publicado.**
- Publicação no GitHub Pages por um workflow do GitHub Actions
  (`.github/workflows/publicar.yml`).
- Português do Brasil, frases curtas e simples.

## Dados

- Todos os horários ficam num único arquivo: `dados/horarios.json`.
  Ele é editado por não programadores pelo site do GitHub: estrutura simples,
  nomes de campos em português, sem aninhamento desnecessário.
- Cada igreja tem: `id`, `nome`, `endereco`, `bairro`, `cep`, `telefone`,
  `missas`, `confissoes` e `adoracoes`. Campos vazios (endereço, bairro, CEP,
  telefone) simplesmente não aparecem. Opcionais:
  - `latitude` e `longitude`: o link do endereço usa as coordenadas (mais
    preciso);
  - `busca_mapa`: texto que o link do mapa procura no lugar de "nome,
    endereço" (ex.: Plus Code "58GR9QGC+MX Itabira"); coordenadas valem mais.
    Sem endereço, bairro e CEP, mas com `busca_mapa`: "Endereço: ver no mapa"
    (nome acessível "Ver no mapa a localização da …"). Sem nada disso, a
    linha "Endereço" não aparece;
  - `whatsapp`: linha "WhatsApp: (31) …" com link `https://wa.me/55…`; se
    for o mesmo número do `telefone`, uma linha só: "Telefone e WhatsApp:";
  - `confissoes_info`: texto no lugar dos horários de confissão (ex.: "Por
    agendamento. Ligue para a paróquia."), mostrado em "Confissões:" como
    uma linha (conta como horário: `Horarios.temHorarios`). Só existe para
    confissões: **não** há `missas_info` (missas sem horário usam a frase
    automática, ver abaixo);
  - `confissoes_aviso`: aviso em itálico (peso normal) logo abaixo das linhas
    de confissão (classe `aviso-horarios`);
  - `sem_confissoes`: `true` = igreja que não atende confissões; some das
    páginas de confissão (Confissões, Confissões por dia, inclusive
    "Horários ainda não informados" e "Por agendamento") e da parte de
    confissões da página da igreja, **sem** nenhuma frase no lugar
    (`Horarios.atende`). Missas e adoração não mudam. Ex.: Igreja do Rosário.
- Todas as igrejas são reais (as fictícias foram removidas); dados pendentes
  ficam listados no README em "Dados A CONFIRMAR". **Nunca inventar horários.**
- Textos do Exame de Consciência ficam em `dados/exame.json`.
- Dias de preceito e calendário litúrgico (Ano B, 29/11/2026 a 27/11/2027) ficam
  em `dados/calendario-liturgico.json` (gerado a partir do artigo do MBC e do
  gcatholic.org; divergências anotadas no README).

### Formato de `dados/horarios.json`

```json
{
  "igrejas": [
    {
      "id": "exemplo-sao-jose",
      "nome": "Igreja de São José (EXEMPLO – FICTÍCIA)",
      "endereco": "Rua Exemplo, 100",
      "bairro": "Centro",
      "cep": "35900-000",
      "telefone": "(31) 0000-0000",
      "missas": [
        { "dia": "domingo", "hora": "07:00", "obs": "" },
        { "dia": "domingo", "hora": "19:00", "obs": "" },
        { "dia": "sexta", "hora": "19:00", "semanas": [1], "obs": "1ª sexta-feira do mês" },
        { "dia": "terca", "hora": "19:00", "semanas": ["ultima"], "obs": "" },
        { "dia_do_mes": 28, "hora": "19:00", "obs": "em honra a São Judas Tadeu" }
      ],
      "confissoes": [
        { "dia": "sabado", "hora": "09:00", "ate": "11:00", "obs": "" }
      ],
      "adoracoes": [
        { "dia": "quinta", "hora": "15:00", "ate": "17:00", "semanas": [1, 3], "obs": "" }
      ]
    }
  ]
}
```

- Um horário por linha, para facilitar copiar, colar e corrigir pelo site do GitHub.
- `dia`: sempre uma destas palavras: `domingo`, `segunda`, `terca`, `quarta`,
  `quinta`, `sexta`, `sabado`.
- `hora` e `ate`: no formato `HH:MM` (24 horas). `ate` é opcional.
- `obs`: opcional. Nas listas, aparece ao lado do horário.
- `semanas`: **opcional**. Lista das semanas do mês em que o horário acontece.
  - `[1]` = só na 1ª semana do mês; `[1, 3]` = na 1ª e na 3ª.
  - "Semana N" significa a N-ésima vez que aquele dia da semana aparece no mês:
    semana 1 = dias 1 a 7, semana 2 = dias 8 a 14, semana 3 = dias 15 a 21,
    semana 4 = dias 22 a 28, semana 5 = dias 29 a 31.
    Ex.: "1ª sexta-feira do mês" = sexta entre os dias 1 e 7.
  - `"ultima"` = última vez no mês (`["ultima"]` = última terça-feira do
    mês); pode vir junto com números (`[1, "ultima"]` → "1ª e última …").
  - Sem o campo, o horário vale para **todas** as semanas.
- `dia_do_mes`: **opcional**, no lugar de `dia`, para horários num dia fixo do
  mês (1 a 31). Nas listas: "Todo dia 28 - 19h (obs)", depois das linhas de
  segunda a domingo.
  - Nas listas de igrejas e na página da igreja, o horário mensal ganha uma
    linha própria, com as semanas escritas por extenso ("1ª sexta-feira do mês
    - 19h", "1º e 3º sábado do mês - 8h", "Última terça-feira do mês - 19h").
    Sempre em texto (não só por cor).

## Páginas

| Página | Arquivo |
|---|---|
| Início | `index.html` |
| Missas | `missas.html` (por igreja) |
| Missas por dia de semana | `missas-por-dia.html` |
| Confissões | `confissoes.html` (por igreja) |
| Confissões por dia de semana | `confissoes-por-dia.html` (as duas de confissão têm, no alto, o bloco das datas especiais; ver "Datas especiais de confissão") |
| Adoração | `adoracao.html` |
| Detalhe da igreja | `igreja.html?id=...` (ficha enxuta; ver "Página da igreja") |
| Exame de Consciência | `exame.html` |
| Sugestões | `sugestoes.html` |
| Dias de preceito | `dias-de-preceito.html` (fora do menu; acesso pelo cartão do Início; ver "Dias de preceito") |
| Página não encontrada | `404.html` (mensagem simples + botão para o Início) |

## Layout e visual

Referência visual: `referencias/modelo-missadiariabh.png` (Início) e
`referencias/modelo-missadiariabh-dia.png` (lista de um dia). O visual deve ficar o
mais próximo possível deles: limpo e solene, sem "cara de site feito por IA".

- **Fontes** (arquivos locais em `fonts/`, licença OFL, sem depender de sites
  externos): títulos em **Cormorant Garamond**, em MAIÚSCULAS com letras bem
  espaçadas; texto corrido em **Open Sans**.
- **Padrão único de fontes** (todas as páginas, principalmente o Exame):
  - títulos de seção (`h2`): Cormorant Garamond, MAIÚSCULAS espaçadas, com o
    traço curto embaixo (classe `titulo-secao`);
  - subtítulos (`h3`, ex.: "O preceito da Páscoa", nomes dos Mandamentos): Cormorant
    Garamond semibold, **sem** maiúsculas, um pouco maior que o texto;
  - todo texto corrido, perguntas do exame, orações e o texto dos itens
    retráteis: Open Sans normal, mesmo tamanho e mesma cor em todo o site.
    Orações e citações se diferenciam **só** pela linha vertical à esquerda e
    pelo itálico da própria Open Sans (nunca trocar de fonte);
  - rótulos dos itens retráteis: mesmo estilo dos `h3`, sem sublinhado, com a
    seta ▼/▲ à direita;
  - referências como "(cân. 920)" e "(CIC 1385)": Open Sans menor e cinza;
  - exceção: as linhas de horários das listas de igrejas ("Terça a
    sexta-feira - 7h") ficam em Open Sans negrito azul; o nome da igreja fica
    em Cormorant Garamond espaçada, sem maiúsculas forçadas.
- **Cabeçalho** branco em todas as páginas (`js/layout.js`), com fio fino
  embaixo:
  - **fixo no topo e some ao descer** (computador e celular): `position:
    sticky`; ao rolar para baixo, desliza para cima e some (classe
    `.escondido`, `transform`); ao rolar um pouco para cima, em qualquer
    ponto, volta na hora. Nos primeiros ~100px da página fica sempre
    visível. **Não** some com o menu do celular aberto nem com o foco do
    teclado num item do cabeçalho. Animação de 0,25s; com "reduzir
    movimento", sem animação;
  - o JS grava a altura em `--altura-cabecalho` (usada no
    `scroll-margin-top` de todo `[id]`, para os destinos #quarta, #advento,
    #conteudo etc. não ficarem atrás do cabeçalho) e em
    `--cabecalho-visivel` (0 quando escondido; a coluna fixa dos Dias de
    preceito desce para não ficar embaixo dele);
  - à esquerda, logo na fonte serifada: "HORÁRIOS DE" pequeno em cima e
    "MISSA" grande com "EM ITABIRA" pequeno ao lado, como no print;
  - à direita, o menu, nesta ordem: Início · Missas · Missas por dia de
    semana · Confissões · Confissões por dia de semana · Adoração · Exame de
    Consciência · Sugestões — em MAIÚSCULAS, letra pequena (~13px) e fina, sem
    negrito, pouco espaço entre os itens, para caber numa linha em telas de
    1366px; se não couber (telas menores ou zoom), quebra em duas linhas
    centralizadas (nunca esconder itens);
  - a aba da página atual fica sublinhada e com `aria-current="page"`.
  - Em 320px, `.titulo-pagina` (ex.: "EXAME DE CONSCIÊNCIA") fica um pouco
    menor e menos espaçado, para não partir a palavra.
- **Sem botões A+ / A−**: o tamanho da letra é controlado pelo zoom do navegador.
- **No celular (< 56em), menu de três barrinhas** (decisão do responsável,
  no lugar da antiga grade de botões): cabeçalho baixo, logo à esquerda (um
  pouco menor em 320px, para caber na mesma linha) e, à direita, um
  `<button class="menu-botao">` só com o ícone ☰ (SVG, 52x52px),
  `aria-label` "Abrir menu"/"Fechar menu", `aria-expanded` e
  `aria-controls="menu-principal"`.
  - Ao tocar, abre um painel que ocupa **toda a tela abaixo do cabeçalho**
    (`100dvh` menos a altura do cabeçalho), fundo bege-claro dos blocos
    (#f6f1e7), como o do missadiariabh: os 8 itens centralizados, em
    MAIÚSCULAS, Open Sans ~15px com letras espaçadas (0,12em), azul-escuro,
    52px de altura cada, separados por fios finos e **curtos** centralizados;
    a página atual em negrito e sublinhada (sem fundo). Se não couber na
    tela, o painel rola por dentro. Aberto, a página de trás não rola
    (`body.menu-travado`) e volta à mesma posição ao fechar.
  - Animação: abre com fade e deslize de 8px em 0,3s, itens em sequência
    (30ms entre um e outro, `--i` no `<li>`); fecha com fade de 0,2s; o ☰
    gira e vira ✕. Com "reduzir movimento", sem animação.
  - Aberto, o ícone vira ✕. Fecha ao tocar num item, no ✕, fora do painel
    ou com Esc. Ao abrir, o foco vai para o primeiro item; ao fechar (✕, Esc,
    toque fora), volta para o botão; aberto, o Tab circula entre o ✕ e os
    itens. Contorno de foco por dentro dos itens.
  - No computador (≥ 56em), o menu continua com todos os itens visíveis no
    topo (o botão some).
- **Objetivo principal: simplicidade.** As páginas Missas, Confissões e
  Adoração são iguais às "Locais e horários de confissão" do missadiariabh.com:
  **sem** organização por dia da semana (sem botões dos dias nem seções por
  dia). Cada página é só a lista de igrejas, em ordem alfabética. Mesmo código
  para as três: `js/pagina-horarios.js` (tipo em
  `<body data-tipo="missas|confissoes|adoracoes">`). A organização por dia
  fica em páginas separadas (ver "Páginas por dia de semana").
- **Faixa do topo** (Missas, Confissões, Adoração):
  - foto de fundo escurecida, **baixa** (~300px no computador). Pinturas em
    **domínio público** do Wikimedia Commons (créditos em `img/CREDITOS.md`),
    recortadas em faixa larga, WebP de 1600px e ~200 KB:
    - Missas: "A Última Ceia", Juan de Juanes, c. 1562, Museu do Prado
      (`img/faixa-missas.webp`, `background-position: center 25%`: Jesus com
      a hóstia e os rostos dos apóstolos);
    - Confissões: "O Retorno do Filho Pródigo", Bartolomé Esteban Murillo,
      1667-1670, National Gallery of Art (`img/faixa-confissoes.webp`,
      `center 22%`: o rosto do pai e o abraço no filho);
    - Adoração: "A Disputa do Santíssimo Sacramento", Rafael, 1509-1510,
      Museus Vaticanos (`img/faixa-adoracao.webp`, `center 65%`: o altar com
      o ostensório no centro e os santos em volta).
    - Para trocar: só pinturas em domínio público (pintor morto há mais de
      70 anos) ou fotos com licença livre, registradas em `img/CREDITOS.md`.
    `img/exemplo-faixa.svg` fica só como fundo de reserva da classe `.faixa`;
  - título serifado em maiúsculas espaçadas, pequeno (~1,35rem):
    "LOCAIS E HORÁRIOS DE MISSA" / "…DE CONFISSÃO" / "…DE ADORAÇÃO";
  - abaixo, em letra pequena: "Encontre aqui locais e horários de missa."
    ("…que atendem confissões." / "…de Adoração Eucarística.") e, na linha de
    baixo, "**ATENÇÃO:** sugerimos ligar na secretaria paroquial da respectiva
    paróquia para confirmar a informação.";
  - logo abaixo da faixa, uma faixa fina cinza com o texto centralizado em
    vermelho-escuro "Site atualizado em DD/MM/AAAA".
  - Sugestões tem uma faixa no mesmo estilo, só com título e frase, com o
    "Atualizado em" numa faixa fina semitransparente na parte de baixo.
- **Lista de igrejas** (Missas, Confissões, Adoração):
  - cada igreja é um bloco de **largura total**, com fundo alternado entre dois
    tons de bege (um mais escuro, um mais claro); conteúdo numa coluna
    centralizada (~42rem); espaçamento **enxuto**, como no missadiariabh
    (altura de linha 1,25 e pouco preenchimento: o bloco tem ~2/3 da altura
    que tinha antes);
  - **tamanhos**: nome da igreja em destaque (~28px no computador, ~24px no
    celular); todo o resto (Endereço, Telefone, "Missas:"/"Confissões:"/
    "Adoração:" e as linhas de horário) em **~17px** (0,85rem). Endereço e
    telefone em peso normal; títulos e horários em negrito azul; `obs` em
    itálico. O mesmo vale para a página da igreja (nome um pouco maior:
    ~32px/~27px) e para as páginas por dia de semana;
  - dentro do bloco: nome da igreja (Cormorant Garamond, letras espaçadas, sem
    maiúsculas forçadas, azul-escuro, link discreto para a página da igreja);
    "<u>Endereço</u>: Rua …, nº - Bairro, Itabira - MG, CEP", com o texto do
    endereço inteiro como link para o aplicativo de mapas (ver "Endereços e
    mapas"); "Telefone: (31) …" como
    link `tel:` (só se houver telefone); título "Missas:" / "Confissões:" /
    "Adoração:" em Open Sans negrito azul; uma linha por grupo de horários,
    em Open Sans negrito azul, no formato "Dias - Horários", com a `obs` em
    itálico normal entre parênteses ao lado do horário;
  - regras das linhas (em `js/horarios.js`, `linhasDeHorarios` e `textoDias`):
    junta os dias com exatamente os mesmos horários (e observações); 3 ou mais
    dias seguidos viram intervalo ("Terça a sexta-feira"); os demais viram
    lista ("Segunda, quarta e sexta-feira", "Sábado e domingo"); os 7 dias
    viram "Todos os dias"; o "-feira" vai só no último dia de semana citado;
    vários horários separados por vírgula e "e" ("7h, 9h e 19h"); intervalos
    com "às" ("9h30 às 11h30 e 15h às 17h"); horários com `semanas` têm linha
    própria ("1ª sexta-feira do mês - 19h"). Linhas de segunda a domingo;
  - horários no formato "7h", "17h30" (sem zero à esquerda), sempre em
    `<time datetime="07:00">7h</time>`;
  - **igrejas sem horário** (regra automática, `Horarios.apareceNaPagina`
    e `horariosIgreja`): em Missas e Confissões aparecem **todas** as
    igrejas (nas Confissões, menos as com `sem_confissoes`); sem horário
    (e, nas confissões, sem `confissoes_info`), no lugar das linhas vem, em itálico, "Horários ainda não informados. Ligue
    para a paróquia." (classe `sem-horarios`). O mesmo em "Missas:" e
    "Confissões:" na página da igreja. A frase some sozinha quando houver
    horário. Adoração mostra só quem tem horário de adoração (sem a frase);
  - o link do endereço e o telefone não aumentam a altura da linha, mas a área
    de toque continua com ~48px (preenchimento / camada invisível);
  - espaço de ~12px entre os grupos ("Missas:", "Confissões:", "Adoração:").
  - As peças são as mesmas nas listas e na página da igreja
    (`js/horarios.js`): `contatoIgreja` (endereço + telefone) e
    `horariosIgreja` (rótulo + linhas "Dias - Horários").
- **Página da igreja** (`igreja.html?id=...`, `js/pagina-igreja.js`): enxuta,
  no **mesmo estilo** do bloco das listas, tudo num único bloco bege-claro numa
  coluna centralizada:
  - link discreto "« Voltar" acima do nome: volta para a página anterior do
    site; se a pessoa chegou direto (link compartilhado), leva para Missas;
  - nome da igreja como `h1`, em Cormorant Garamond espaçada, sem maiúsculas
    forçadas, um pouco maior que nas listas;
  - logo abaixo, "Endereço: <link>" e "Telefone: <link>" (sem título
    "ENDEREÇO" separado);
  - depois, "Missas:", "Confissões:" e "Adoração:" (só os que a igreja tiver),
    com as mesmas linhas "Dias - Horários" das listas, sem títulos grandes com
    traço;
  - "Atualizado em" em letra pequena no fim do bloco;
  - meta: no computador (1920x1080), todas as informações de uma igreja como a
    Catedral aparecem sem rolar a página.
- **Página Início** (como a do missadiariabh.com, adaptada), nesta ordem:
  1. Faixa grande de fotos (largura total; ~70% da altura da tela no computador e
     60% no celular) com fotos que passam sozinhas a cada 6 s, com esmaecimento
     suave (`js/carrossel.js`). Por cima, em branco e serifado: "HORÁRIOS DE" /
     "MISSA" (grande, mas sem exagero: ~4rem no computador) / "EM ITABIRA"
     (é o `h1`) e o botão "SAIBA MAIS »",
     que rola até as boas-vindas.
     - Lista das fotos num único lugar: `FOTOS` em `js/carrossel.js`; arquivos em
       `img/carrossel/`; créditos em `img/carrossel/CREDITOS.md`.
     - Película escura por cima das fotos (contraste do texto branco).
     - Sem botão de pausar (decisão do responsável). Com "reduzir movimento"
       ligado, mostra só a primeira foto, parada. Fotos decorativas (`alt=""`);
       só a primeira carrega de imediato.
  2. "SEJA BEM-VINDO(A)" (centralizado, título um pouco menor que os outros
     `h2`): os dois parágrafos num só bloco, com quebra de linha simples (`<br>`,
     sem espaço de parágrafo), em 18px; link "aqui" para Sugestões; as notas
     com * e ** em letra bem pequena (~14px), itálico, alinhadas à esquerda do
     bloco, como no modelo; depois "Atualizado em".
  - Entre as boas-vindas e os cartões, só enquanto houver datas especiais
    de confissão pela frente: a faixa pequena lilás "Confissões especiais no
    Advento e Natal »" (ver "Datas especiais de confissão").
  - **Início enxuto**: espaços verticais pequenos entre as seções (faixa de
    fotos → boas-vindas → cartões, e entre os cartões). **Não** há seção
    "HOJE" (removida para simplificar).
  3. Três cartões **compactos** (lado a lado no computador, empilhados no
     celular): foto baixa no topo, fundo bege-claro, título serifado espaçado,
     traço curto dourado, frase em letra um pouco menor e um único link em
     maiúsculas pequenas "SAIBA MAIS »":
     "INFORMAÇÕES SOBRE ADORAÇÕES", "HORÁRIOS DE MISSAS" ("Veja os locais e
     horários de missa em Itabira.") e "INFORMAÇÕES SOBRE CONFISSÕES". Os três
     cabem inteiros na tela do computador, com um pedaço da seção seguinte.
  4. Dois cartões no mesmo estilo compacto, **lado a lado** (metade da largura
     cada; um embaixo do outro no celular): Exame de Consciência e Dias de
     preceito.
  - **Os 5 cartões são clicáveis por inteiro** (foto, título, texto ou
    qualquer parte levam à página do "SAIBA MAIS"), com o padrão de "link
    esticado": um único link por cartão ("SAIBA MAIS »", que continua
    visível como dica) com um `::after` cobrindo o cartão todo. Nada de
    links repetidos ou aninhados: o leitor de tela ouve um link só por cartão.
    - Mouse por cima (cursor de "mãozinha") ou foco pelo teclado: o cartão
      sobe ~4px, ganha uma sombra suave e a foto dá um leve zoom (~3%, sem
      sair do cartão), com transição de ~0,2s. No foco pelo teclado, o
      contorno de foco aparece em volta do cartão inteiro.
    - Com "reduzir movimento": sem subir e sem zoom, só a sombra.
    - No celular: basta tocar em qualquer parte do cartão.
  5. Faixa baixa com foto escurecida "AJUDE A MELHORAR NOSSO SITE." e botão
     "QUERO CONTRIBUIR" (Sugestões).
  - Fotos dos cartões em `img/cartoes/` (a de Confissões em
    `img/cartao-confissoes.webp`: pintura "A Confissão", de Giuseppe Molteni)
    e das faixas em `img/faixa-ajude.webp` e `img/faixa-contribua.webp`; créditos em `img/CREDITOS.md`. Para trocar,
    substituir o arquivo mantendo o nome. Usar só fotos com licença livre (de
    preferência domínio público/CC0) e registrar autor e licença.
- **Fotos em WebP**, leves: no máximo 1600px de largura nas faixas e no
  carrossel e 800px nos cartões, cerca de 150 a 200 KB cada.
- Fundo branco ou quase branco (#fafafa), linhas divisórias finas, bastante
  espaço entre os blocos. **Sem** caixas com bordas grossas, sombras ou cantos
  arredondados (única exceção: a sombra suave dos cartões do Início quando o
  mouse passa por cima ou eles recebem foco). Conteúdo numa coluna centralizada de largura moderada (~42rem).
- Cores: azul-escuro #1f3049 nos botões, links e títulos; branco no cabeçalho;
  vermelho-escuro (#7a1414) no "Atualizado em". Contraste sempre respeitado.
- Fotos: por enquanto, imagens de exemplo livres de direitos, marcadas no código
  com o comentário `TROCAR FOTO` para substituição futura por fotos de igrejas de
  Itabira tiradas pela equipe.

## Páginas por dia de semana (`missas-por-dia.html`, `confissoes-por-dia.html`)

- Código único: `js/pagina-por-dia.js` (tipo em `<body data-tipo="missas|confissoes">`).
  As páginas por igreja continuam como estão.
- Cabeçalho igual ao das páginas por igreja: faixa baixa com a mesma foto da
  página correspondente (`.faixa-missas` / `.faixa-confissoes`), título
  "LOCAIS E HORÁRIOS DE MISSA POR DIA DE SEMANA" / "…DE CONFISSÃO POR DIA DE
  SEMANA", a frase "Clique no dia para ir direto a ele ou role a página para
  ver a semana inteira.", a linha "ATENÇÃO: sugerimos ligar…" e, abaixo da
  faixa, "Site atualizado em".
- Na faixa, 8 botões (4 x 2 no computador, 2 colunas no celular):
  Segunda-feira … Domingo (levam a `#segunda` … `#domingo`, na própria página)
  e "Horários por igreja" (botão claro, leva a `missas.html` /
  `confissoes.html`).
- A semana inteira na página: um bloco por dia (segunda a domingo), de largura
  total, com o mesmo fundo bege alternado das listas; título do dia em
  Cormorant Garamond espaçada ("Segunda-feira"); horários agrupados: o horário
  em negrito azul ("7h"; nas confissões, o intervalo "14h às 16h30") e,
  embaixo, as igrejas daquele horário (link para a página da igreja, bairro em
  itálico entre parênteses e a `obs`). Dia sem horários: "Não há missas
  cadastradas neste dia." Mesmo tamanho de letra enxuto das listas (17px).
- Horários mensais (`semanas`) aparecem no dia com o aviso em texto:
  "(só na 1ª sexta-feira do mês)", "(só no 1º e 3º sábado do mês)", "(só na
  última terça-feira do mês)".
- Depois de domingo, só se houver: bloco "Datas fixas do mês" (`id="datas-fixas"`,
  horários com `dia_do_mes`; o horário vira "Todo dia 28 - 19h" e as igrejas
  embaixo, com a `obs`) e, nas confissões, bloco "Por agendamento"
  (`id="agendamento"`: igrejas com `confissoes_info`, com o texto entre
  parênteses) e, por último, bloco "Horários ainda não informados"
  (`id="sem-horarios"`: igrejas sem nenhum horário daquele tipo, só com o
  nome, link para a página da igreja, e "Telefone: …" se houver). Mesmo
  estilo dos blocos dos dias; cada bloco só aparece se tiver igrejas.
- Dia de hoje: vem de `js/data-real.js` (data do servidor, pelo cabeçalho
  `Date`, no fuso de Itabira; se falhar, usa a do aparelho), usado **só** para
  isso. O dia ganha "(hoje)" em texto no botão (em negrito, borda mais grossa)
  e no título. **Sem** aviso de "data do celular errada".
- A página abre **sempre no topo** (cabeçalho e botões dos dias à vista), pelo
  menu ou por qualquer link: **sem** pulo automático para o dia de hoje. Só
  vai direto a um dia se o endereço já indicar um (ex.: `#quarta`); os
  botões continuam levando ao dia escolhido.

## Dias de preceito (`dias-de-preceito.html`, `js/pagina-preceito.js`)

- Fora do menu do topo (acesso pelo cartão do Início).
- Faixa baixa no estilo das páginas de horários (foto do cartão,
  `img/cartoes/dias-de-preceito.webp`, classe `.faixa-preceito`): título
  "DIAS DE PRECEITO" e três frases curtas (domingos + solenidades; CNBB
  transferiu algumas para o domingo; vale a Missa do dia ou a da véspera à
  tarde), seguida da faixa fina "Site atualizado em".
- **Computador (≥ 56em)**: logo abaixo do cabeçalho, duas colunas: à
  esquerda o conteúdo (cartões e, mais abaixo, o calendário); à **direita**
  a coluna de tópicos, com o título pequeno "CALENDÁRIO LITÚRGICO – ANO B",
  visível já ao lado dos cartões e fixa ao rolar (`position: sticky`); se for
  mais alta que a tela, rola por dentro.
- **Celular**: logo abaixo do cabeçalho, uma caixa discreta "Calendário
  litúrgico:" com os mesmos tópicos como botões pequenos (48px de altura) que
  quebram linha.
- "PRÓXIMOS DIAS DE PRECEITO": cartões bege-claros (**2 por linha** no
  computador, 1 no celular), de 25/12/2026 (Natal) a 25/12/2027: data grande
  em Cormorant Garamond ("1º de janeiro"), dia da semana e ano pequenos
  ("sexta-feira, 2026"), nome em Open Sans negrito, observação em itálico
  pequeno. Os que **não** caem no domingo levam o selo "DIA DE SEMANA"
  (texto) e um fio dourado no alto. Os cartões de datas que **já passaram
  somem sozinhos** (data do servidor, `js/data-real.js`; sem ela, a do
  aparelho). Abaixo: "E todos os domingos do ano."
- "CALENDÁRIO LITÚRGICO 2026/2027 – ANO B": tópicos Solenidades, Festas,
  Memórias, Novembro/Dezembro 2026, Janeiro 2027 … Novembro 2027 (botões
  com `aria-expanded`).
  - Ao abrir a página, o tópico do **mês atual** já vem aberto (sem rolar),
    em negrito com "(mês atual)".
  - Ao tocar num tópico: o conteúdo abre na área do calendário (abaixo dos
    cartões), a página rola suavemente até lá (sem animação com "reduzir
    movimento"), o tópico fica destacado (fio + fundo bege no computador,
    fundo azul no celular) e o foco vai para o título do conteúdo aberto.
  - Linhas: "19 de março (sexta-feira) – São José… (solenidade)"; nos meses,
    todos os tipos juntos por data, com o selo "DIA DE PRECEITO".
  - Tipo `dia_especial` (Cinzas, Ramos, Quinta-feira Santa, Sexta-feira da
    Paixão, Sábado Santo, Finados): só nos meses, "(dia especial – dia de
    jejum e abstinência)" quando houver `obs`.
  - Períodos (`ate`): a Oitava da Páscoa é uma linha só, "29 de março a 3 de
    abril – Oitava da Páscoa", em Solenidades e nos meses de março e abril.
- No fim: link para o Calendário Litúrgico 2027 da Biblioteca Católica (MBC),
  em nova aba, sem parâmetros de rastreamento.
- **Revisão pendente**: os dias foram conferidos com o MBC e o gcatholic.org,
  mas devem ser revisados por um sacerdote antes de publicar o site.

## Datas especiais de confissão (`dados/datas-especiais.json`, `js/datas-especiais.js`)

- Horários com data marcada, não semanais (Advento e Natal, Quaresma...).
  **Não inventar datas**: só as passadas pelo responsável.
- Arquivo: `id` (âncora do bloco, ex.: `advento`), `titulo`, `frase`,
  `chamada` (texto da faixa do Início) e `datas`: lista de
  `{ data "AAAA-MM-DD", hora, ate?, paroquia, local?, id_igreja?, tipo
  ("individual" | "comunitária"), obs?, telefone? }`. Dois horários no mesmo
  dia = dois itens. Como cadastrar: README, "Datas especiais de confissão".
- **Nomes**: a paróquia vem primeiro e o local entre parênteses:
  "Paróquia São João Batista (Machado)", "… (Igreja Matriz)"; sem `local`,
  só "Paróquia Nossa Senhora da Piedade". `id_igreja` (id da paróquia em
  `horarios.json`) em todos os itens, inclusive nas comunidades.
- Confissões e Confissões por dia: `<div id="datas-especiais" hidden>` logo
  abaixo de "Site atualizado em", antes da lista normal. Seção
  `.bloco-especial` com fio roxo (`--roxo`) em cima e embaixo; no alto, na
  coluna de 42rem, o `h2` "CONFISSÕES NO ADVENTO E NATAL" (`titulo-secao`) e
  a frase em itálico. Embaixo, blocos de largura total (`.bloco-especial-item`,
  dentro de `.especial-blocos`) no **mesmo formato dos blocos de igreja**
  (`.bloco-dentro`, 17px, line-height 1,25), com fundo alternado entre dois
  lilases bem claros (`--lilas` #f3eef8 e #e8def2; azul ≥ 10:1, texto ≥ 12:1),
  para diferenciar dos blocos bege:
  - **Confissões** (um bloco por paróquia, em ordem alfabética): nome da
    paróquia (`h3.nome-igreja`, link para a página dela); "Endereço:" e
    "Telefone:"/"WhatsApp:" de `horarios.json` (`Horarios.contatoIgreja`);
    rótulos em negrito azul "Confissão individual (por agendamento):" e/ou
    "Confissões comunitárias:"; embaixo, uma linha por data, em negrito azul:
    "Quinta-feira, 10/12 - 14h30 às 17h30", "Sexta-feira, 11/12 - 9h às
    11h30 e 14h30 às 17h30", "Segunda-feira, 21/12 - 19h30 (Machado) e 19h30
    (Barreiro)" (o local entre parênteses só se o grupo tiver mais de um
    local; mesma hora: ordem do arquivo). Cada `obs` diferente aparece uma
    vez, em itálico, embaixo das linhas: `obs` + " " + telefone (link
    `tel:`), ex.: "…com agendamento pelo telefone/WhatsApp (31) 3831-6687".
  - **Confissões por dia** (um bloco por data, como os dias da semana):
    `h3.titulo-dia` "Quinta-feira, 10 de dezembro"; `h4.hora-dia` com o
    horário em negrito; embaixo, "Paróquia São João Batista (Chapada)" (link
    para a página da paróquia) e, na linha de baixo, em itálico, a `obs` (ou
    "Confissão individual/comunitária") + telefone.
- Início: `<p id="chamada-especial" class="chamada-especial" hidden>` logo
  abaixo das boas-vindas: faixa pequena lilás com o link "Confissões
  especiais no Advento e Natal »" para `confissoes.html#<id>`. Chegando por
  esse link, a página rola até o bloco (que só existe depois de carregado).
- Data e hora do servidor (`js/data-real.js`; sem ela, do aparelho): cada
  atendimento sai depois do `ate` (sem `ate`, às 23h59 do dia). Sem nenhum
  pela frente, o bloco e a faixa do Início não aparecem. Sem o arquivo, a
  página segue normal.

## Cabeçalho e rodapé compartilhados

- Cabeçalho, menu, linha "Atualizado em" e rodapé vêm de um único arquivo:
  `js/layout.js`. Mudança no menu vale para todas as páginas.
- Rodapé escuro (cinza-carvão) em todas as páginas: título "ATENÇÃO:" serifado
  e espaçado e "Este site não tem nenhuma relação com a Diocese de
  Itabira-Coronel Fabriciano ou com nenhuma paróquia da região." (sem link
  para Sugestões).
  - Pequeno e discreto, como no modelo: título "ATENÇÃO:" pequeno, texto em
    ~14px, cinza-claro (contraste 7:1), numa linha só no computador, com pouco
    espaço em cima e embaixo.

## "Atualizado em" (todas as páginas)

- Missas, Confissões e Adoração: faixa fina cinza logo **abaixo** da faixa de
  foto, com o texto centralizado em vermelho-escuro "Site atualizado em
  DD/MM/AAAA" (`<p id="atualizado" data-texto="Site atualizado em">`).
- Sugestões: faixa fina e semitransparente na parte de baixo da faixa de foto
  ("Atualizado em DD/MM/AAAA"). Início: linha pequena no fim das boas-vindas.
  Página da igreja: linha pequena no fim do bloco. Outras páginas sem faixa:
  linha pequena abaixo do título.
- Essa data **não** é a data de hoje: é a data da última alteração na pasta `dados/`.
- O workflow de publicação roda o equivalente a `git log -1 --format=%cs -- dados/`
  e grava o resultado em `dados/atualizado.json` (`{"data": "AAAA-MM-DD"}`) no
  momento de publicar. Ninguém atualiza a data à mão.
  - O comando usado converte a data para o horário de Brasília
    (`TZ=America/Sao_Paulo git log -1 --date=format-local:%Y-%m-%d --format=%cd -- dados/`),
    porque edições pelo site do GitHub são gravadas em UTC.
  - Atenção: o `actions/checkout` precisa de `fetch-depth: 0`, senão o histórico vem
    raso e a data sai errada.
  - `dados/atualizado.json` não é versionado (é gerado na publicação).
- Se o arquivo não existir (ex.: testando no computador), a linha não aparece.

## Endereços e mapas (link no endereço)

- Simples, como no missadiariabh.com: **sem** mapa embutido, **sem** botão
  "Como chegar?" e sem chave do Google Maps.
- Lógica isolada em `js/link-mapa.js` (pequeno), usada nas listas de igrejas e
  na página da igreja.
- O **texto do endereço inteiro** ("Rua …, nº - Bairro, Itabira - MG, CEP") é
  um link com sublinhado discreto (área de toque grande). Ele abre a busca
  "Nome da igreja, endereço, Itabira - MG" no aplicativo de mapas, conforme o
  aparelho:
  - Android: `geo:0,0?q=<busca>` (abre a lista de apps de mapa instalados:
    Google Maps, Waze etc.);
  - iPhone/iPad: `https://maps.apple.com/?q=<busca>`;
  - computador: `https://www.google.com/maps/search/?api=1&query=<busca>` em
    nova aba.
  - Se a igreja tiver `latitude` e `longitude`, usa as coordenadas no lugar do
    texto (Android `geo:LAT,LNG?q=LAT,LNG(Nome)`, iPhone `?q=Nome&ll=LAT,LNG`,
    computador `query=LAT,LNG`).
- `aria-label`: "Abrir o endereço da <igreja> no aplicativo de mapas: <endereço>"
  (+ " (abre em outra aba)" no computador). O endereço visível vai junto no
  nome do link para atender o critério 2.5.3 da WCAG (rótulo no nome).

## Acessibilidade (WCAG 2.2 AA no mínimo)

- Exceção decidida pelo responsável: o carrossel do Início não tem botão de
  pausar (o critério 2.2.2 da WCAG pede um). Ele respeita "reduzir movimento".

- `lang="pt-BR"`; HTML semântico (`header`, `nav`, `main`, `footer`); um único `h1`
  por página; títulos em ordem; link "Pular para o conteúdo".
- **Nunca** usar `maximum-scale` nem `user-scalable=no` no viewport.
- Fonte base de 20px, tamanhos em `rem`; `line-height: 1.5`.
  - Exceção decidida pelo responsável: nas listas de horários (páginas por
    igreja, por dia de semana e página da igreja) o texto é de **17px**, com
    `line-height` 1,25, para ficarem enxutas como no missadiariabh. O zoom do
    navegador continua liberado (nada de `maximum-scale`).
- Funcionar com zoom de 400% e em telas de 320px sem rolagem horizontal.
- Texto sobre foto sempre com fundo escurecido suficiente para o contraste.
- Botões e links com área de toque mínima de 48x48px; foco sempre visível.
- Contraste mínimo de **7:1** no texto.
- Nunca usar só a cor para transmitir informação.
- Botões e links com nomes completos (ex.: `aria-label="Abrir o endereço da Igreja de São José no aplicativo de mapas: …"`).
- Horários sempre em `<time datetime="07:00">7h</time>`.
- Acordeões com `<details>/<summary>` ou com `aria-expanded`.
- Toda imagem de conteúdo com `alt` descritivo; fotos de fundo puramente
  decorativas ficam no CSS.

## Direitos autorais

- `referencias/Exame-de-Consciencia.pdf` e os prints `referencias/modelo-*.png`
  são materiais de terceiros: **nunca** publicar no repositório (estão no
  `.gitignore`). Não copiar o print nem imagens/textos do missadiariabh.com.
- `referencias/guia-site-missas-itabira.md` e `referencias/textos-confissao.md`
  também ficam fora do repositório (anotações e rascunho em revisão).
- Fontes em `fonts/`: licença SIL Open Font License (arquivos `OFL-*.txt` juntos).
- Licença MIT vale só para o código. Os textos do Exame de Consciência estão em
  revisão por sacerdotes, com autoria e licença a definir (explicar no README).
- Textos de `referencias/textos-confissao.md`: usar como estão, sem reescrever o
  conteúdo (só serão alterados após revisão). Do PDF, adaptar apenas o português
  de Portugal para o do Brasil, sem mudar o sentido.

## Exame de Consciência e Sugestões

- Exame de Consciência: todo o texto em `dados/exame.json` (marcação simples:
  `**negrito**`, `*itálico*`; referências como "(CIC 1385)" saem em letra menor).
  Ordem (a pessoa cai direto no exame): título "EXAME DE CONSCIÊNCIA" → frase
  curta de introdução → dois itens retráteis discretos, fechados por padrão
  (`<details>`, uma linha cada, seta ▼/▲): "Por que preciso me confessar antes
  de comungar?" e "O que é necessário para uma boa confissão?" → oração antes do
  exame → só a citação "Se queres entrar para a vida eterna, guarda os
  Mandamentos." (Mt 19,16-17) e a frase "Examinemos cuidadosamente a nossa
  consciência…" (sem os parágrafos "Será difícil, se não impossível…") →
  perguntas de cada Mandamento já abertas (título do Mandamento
  serifado) → Ato de Contrição → botão "Ver horários de confissão" (**sem**
  botão "Imprimir").
  - **Não** usar o texto da Contrição Perfeita do PDF (nem a nota que apontava
    para ele) e **não** mostrar aviso "Texto em revisão".
  - Se a pessoa imprimir pelo navegador: esconder menu, botões, rodapé e os dois
    itens retráteis.
- Sugestões (como a página "Contribua" do missadiariabh.com, adaptada):
  - faixa no topo com foto escurecida de vitral, título "CONTRIBUA COM O NOSSO
    SITE" e a frase "Para contribuir com informações para o nosso site é
    simples: …";
  - formulário simples e centralizado, campos de borda fina e cantos retos:
    "Nome", "E-mail ou telefone (opcional)" e "Mensagem" (caixa grande), com o
    nome de cada campo **visível acima** dele; botão azul-escuro retangular
    "Enviar" à direita.
  - Enxuto, como no modelo: formulário com ~600px de largura; nomes dos
    campos pequenos (~15px, normal, cinza-escuro) e colados ao campo (~4px);
    texto dos campos em ~16px; ~12px entre os campos; "Mensagem" com ~150px;
    botão "Enviar" com ~130px de largura. Campos e botão ficam com 48px de
    altura (área de toque mínima), não 44px. Faixa do topo e espaço até o
    formulário mais baixos, para o formulário inteiro caber na tela do
    computador logo abaixo da faixa. Depois de enviar: "Obrigado pelo envio!" no lugar do
    formulário, com o botão "Enviar outra sugestão", que mostra o formulário
    de novo, vazio, sem recarregar a página. Sem limite de envios e **nada**
    guardado no navegador (sem localStorage nem cookies);
  - as respostas vão para o Formulário Google "Sugestões - Missas/Confissões
    Itabira" (conta missasitabira@gmail.com), já configurado: endereço
    `.../formResponse` e códigos `entry.XXXX` (Nome `entry.1682596860`,
    E-mail ou telefone `entry.45847458`, Mensagem `entry.164029922`). Isso e o
    e-mail do site ficam **num único lugar**: o bloco CONFIGURAÇÃO no começo de
    `js/pagina-sugestoes.js` (marcado com `COLE AQUI O LINK DO FORMULÁRIO`).
    Se o formulário do Google mudar, atualizar os códigos ali;
  - "Nome" e "Mensagem" são obrigatórios no Google (enviados vazios, a resposta
    é descartada sem aviso), então o site exige os dois antes de enviar, com
    aviso em texto ("Preencha o campo Mensagem.") e o campo marcado com
    `aria-invalid`;
  - e-mail do site: missasitabira@gmail.com. O site **não** tem WhatsApp. O
    e-mail aparece só na mensagem de erro, se o envio falhar (link `mailto:`).

## Testar no computador

- Comando: `py servidor.py` (Windows) ou `python3 servidor.py` (Mac/Linux), na
  pasta do projeto; abrir http://localhost:8000. **Não** usar
  `py -m http.server` (o navegador mistura arquivos antigos do cache).
- `servidor.py` (raiz): baseado em `http.server`, porta 8000 (outra porta:
  `py servidor.py 8001`), envia `Cache-Control: no-store` em todas as
  respostas, atende IPv4 e IPv6, mostra o endereço para abrir no celular e
  avisa se a porta já estiver em uso (no Windows usa a porta com exclusividade,
  para não dividi-la com um servidor antigo).
- É só para testes: o workflow de publicação não o copia para o site.

## Forma de trabalho

- **Não seguir** `referencias/guia-site-missas-itabira.md`: está desatualizado.
  Os passos são passados um a um pelo responsável; fazer só o que foi pedido em
  cada passo e aguardar o próximo comando.

## Decisões adiadas (não implementar sem pedido)

- Datas avulsas de **missa** (Natal, Semana Santa, festas de padroeiro): fase
  futura. Por ora, missas só semanais e mensais (`semanas`, `dia_do_mes`).
  Confissões em datas avulsas já existem (ver "Datas especiais de confissão").

- Caixas para marcar pecados no Exame de Consciência: só um `// TODO` no lugar.
- Domínio próprio.
- Fotos reais das igrejas de Itabira: o responsável vai enviar; até lá, as
  fotos atuais continuam.
