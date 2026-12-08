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
- Cada igreja tem: `id`, `nome`, `endereco`, `bairro`, `telefone`, `latitude`,
  `longitude`, `missas`, `confissoes` e `adoracoes`.
- Dados de exemplo (igrejas fictícias) devem ficar claramente marcados como exemplo.
- Textos do Exame de Consciência ficam em `dados/exame.json`.

### Formato de `dados/horarios.json`

```json
{
  "igrejas": [
    {
      "id": "exemplo-sao-jose",
      "nome": "Igreja de São José (EXEMPLO – FICTÍCIA)",
      "endereco": "Rua Exemplo, 100",
      "bairro": "Centro",
      "telefone": "(31) 0000-0000",
      "latitude": -19.6190,
      "longitude": -43.2270,
      "missas": [
        { "dia": "domingo", "hora": "07:00", "obs": "" },
        { "dia": "domingo", "hora": "19:00", "obs": "" },
        { "dia": "sexta", "hora": "19:00", "semanas": [1], "obs": "1ª sexta-feira do mês" }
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
  - Sem o campo, o horário vale para **todas** as semanas.
  - "Missas de hoje" e as listas de cada dia **devem respeitar** esse campo: um
    horário mensal só aparece em "hoje" quando a data real cai na semana certa.
    Na "Lista completa", no dia da semana e na página da igreja, o horário aparece
    sempre, com a indicação das semanas (ex.: "só na 1ª sexta do mês") e o `obs`,
    em texto (não só por cor).

## Páginas

| Página | Arquivo |
|---|---|
| Início | `index.html` |
| Missas | `missas.html` |
| Confissões | `confissoes.html` |
| Adoração | `adoracao.html` |
| Detalhe da igreja | `igreja.html?id=...` |
| Exame de Consciência | `exame.html` |
| Sugestões | `sugestoes.html` |
| Dias de preceito | `dias-de-preceito.html` (fora do menu; acesso pelo cartão do Início; texto a escrever com um sacerdote) |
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
  - subtítulos (`h3`, ex.: "O preceito da Páscoa", nomes dos Mandamentos,
    "Missas"/"Confissões" do HOJE, nome da igreja nos blocos): Cormorant
    Garamond semibold, **sem** maiúsculas, um pouco maior que o texto;
  - todo texto corrido, perguntas do exame, orações e o texto dos itens
    retráteis: Open Sans normal, mesmo tamanho e mesma cor em todo o site.
    Orações e citações se diferenciam **só** pela linha vertical à esquerda e
    pelo itálico da própria Open Sans (nunca trocar de fonte);
  - rótulos dos itens retráteis: mesmo estilo dos `h3`, sem sublinhado, com a
    seta ▼/▲ à direita;
  - referências como "(cân. 920)" e "(CIC 1385)": Open Sans menor e cinza;
  - exceção: os horários das listas ("07h") ficam em Open Sans negrito.
- **Cabeçalho** branco em todas as páginas:
  - à esquerda, logo na fonte serifada: "HORÁRIOS DE" pequeno em cima e
    "MISSA" grande com "EM ITABIRA" pequeno ao lado, como no print;
  - à direita, o menu: Início, Missas, Confissões, Adoração,
    Exame de Consciência, Sugestões — em MAIÚSCULAS, letra menor e fina, sem
    negrito;
  - a aba da página atual fica sublinhada e com `aria-current="page"`.
- **Sem botões A+ / A−**: o tamanho da letra é controlado pelo zoom do navegador.
- No celular, o menu **nunca** fica escondido num ícone de três tracinhos: as abas
  aparecem como botões visíveis, em duas colunas, logo abaixo do logo.
- **Faixa de destaque** (Missas e Confissões; Sugestões tem uma faixa igual,
  só com título e frase, sem botões):
  - foto de fundo escurecida;
  - título serifado em maiúsculas espaçadas (ex.: "SANTA MISSA TODO DIA");
  - uma frase curta, em letra normal;
  - botões **retangulares** (sem cantos arredondados), azul-escuros, texto pequeno
    e espaçado com a seta "›": Segunda-feira … Domingo + "Lista completa", em
    grade de 4 por linha no computador e 2 por linha no celular;
  - o dia de hoje é marcado de forma sutil (sublinhado no nome + "(hoje)" para
    leitor de tela), sem mudar o tamanho do botão;
  - em Missas e Confissões, "Por igreja" é um link discreto logo abaixo dos botões;
  - "Atualizado em" fica numa faixa fina e semitransparente na parte de baixo.
- **Listas de horários** (estilo do segundo print):
  - título do dia só com o nome do dia, serifado, em maiúsculas espaçadas, com um
    traço curto embaixo ("SEGUNDA-FEIRA", nunca "Missas de segunda-feira");
  - cada horário em negrito no formato "07h", "06h30" (com zero à esquerda);
  - embaixo, uma linha por igreja: nome (link para a página da igreja) + bairro em
    itálico entre parênteses + observação, se houver + link "Como chegar? ▼";
  - várias igrejas no mesmo horário ficam agrupadas sob o mesmo horário;
  - lista **compacta**: horário em negrito com a(s) igreja(s) logo abaixo e só um
    pequeno espaço até o próximo horário (um dia comum cabe em meia tela no
    computador). Vale para "HOJE", Missas e Confissões. O "Como chegar?" da
    linha é baixo, mas a área de toque continua com 48px (camada invisível);
  - o endereço **não** aparece na linha: só no painel "Como chegar?" e na página
    da igreja.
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
  3. "HOJE": embaixo do título, uma linha pequena e discreta só com a data
     ("Terça-feira, 8 de dezembro"); abaixo, duas colunas lado a lado no
     computador (uma embaixo da outra no celular): "Missas" e "Confissões"
     (subtítulos `h3`), em lista compacta com "Como chegar?". Confissões mostram
     o intervalo ("09h às 11h"). Mostra **só o que ainda vai acontecer hoje**
     (não há parte "já aconteceram"). Mesma regra nas duas colunas: o horário
     some quando o seu fim (`ate`, ou a própria `hora` se não houver `ate`) já
     passou. Se tudo do dia já passou: "Não há mais missas hoje." / "Não há
     mais confissões hoje.", com botão para ver as de amanhã. Sem nada no dia:
     "Não há missas cadastradas para hoje." / "Não há confissões cadastradas
     para hoje.", com link para a página correspondente.
  - **Início enxuto**: espaços verticais pequenos entre as seções (faixa de
    fotos → boas-vindas → HOJE → cartões, e entre os cartões). Meta: no
    computador (1920x1080), logo depois da faixa de fotos aparecem juntos as
    boas-vindas e o começo de "HOJE".
  4. Três cartões **compactos** (lado a lado no computador, empilhados no
     celular): foto baixa no topo, fundo bege-claro, título serifado espaçado,
     traço curto dourado, frase em letra um pouco menor e links em maiúsculas
     pequenas ("SAIBA MAIS »", "POR DIA »", "POR PARÓQUIA »"): Adorações,
     Missas por dias de semana, Confissões. Os três cabem inteiros na tela do
     computador, com um pedaço da seção seguinte.
  5. Dois cartões no mesmo estilo compacto, **lado a lado** (metade da largura
     cada; um embaixo do outro no celular): Exame de Consciência e Dias de
     preceito.
  6. Faixa baixa com foto escurecida "AJUDE A MELHORAR NOSSO SITE." e botão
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
  arredondados. Conteúdo numa coluna centralizada de largura moderada (~42rem).
- Cores: azul-escuro #1f3049 nos botões, links e títulos; branco no cabeçalho;
  vermelho-escuro (#7a1414) no "Atualizado em". Contraste sempre respeitado.
- Fotos: por enquanto, imagens de exemplo livres de direitos, marcadas no código
  com o comentário `TROCAR FOTO` para substituição futura por fotos de igrejas de
  Itabira tiradas pela equipe.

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

- Nas páginas com faixa de destaque: faixa fina e semitransparente na parte de
  baixo da faixa, com texto vermelho-escuro ("Atualizado em DD/MM/AAAA"), como o
  "Site atualizado em" do print. Nas páginas sem faixa: linha pequena abaixo do
  título.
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

## Data real (não confiar no relógio do celular)

- Lógica isolada em `js/data-real.js`, com comentários explicando.
- Ao abrir a página: `fetch(location.href, {method: 'HEAD', cache: 'no-store'})` e
  ler o cabeçalho HTTP `Date` da resposta.
- Converter para `America/Sao_Paulo` com `Intl.DateTimeFormat` e usar **essa** data
  e hora para "Hoje" e "Próximas missas".
- Se a requisição falhar, usar a data do aparelho como último recurso.
- Na página Início, embaixo de "HOJE", em letra pequena: "<Dia da semana>, <dia> de <mês>".
- Se o relógio do aparelho diferir do servidor em mais de 1 hora, mostrar um aviso
  discreto: "A data do seu celular parece estar errada".

## Endereços e mapas ("Como chegar?")

- Componente isolado em `js/como-chegar.js`, reutilizado em todas as páginas.
- Nas listas, "Como chegar? ▼" é um link pequeno (um `<button>` com cara de link)
  no fim da linha de cada igreja, com área de toque mínima de 48px.
- Ao tocar, abre logo abaixo um painel com:
  0. o endereço completo (exceto na página da igreja, onde o endereço já aparece);
  1. Mapa pequeno (~250px de altura, largura total), que pode ser movido e
     aproximado ali mesmo.
     - Google Maps Embed API, com chave restrita ao domínio do site. O lugar da
       chave fica marcado no código com `COLE AQUI A CHAVE DO GOOGLE MAPS`.
     - Sem chave: mapa embutido do OpenStreetMap com marcador.
  2. **Um único** botão "Abrir no aplicativo de mapas", que se adapta ao aparelho:
     - Android: `geo:LAT,LNG?q=LAT,LNG(Nome da igreja)` (abre a lista de apps de mapa);
     - iPhone/iPad: `https://maps.apple.com/?q=Nome&ll=LAT,LNG`;
     - computador: `https://www.google.com/maps/search/?api=1&query=LAT,LNG` em nova aba.
- O iframe só é criado na primeira vez que o painel abre, com `loading="lazy"` e
  `title="Mapa da <igreja>"`.
- Seta ▼ fechado / ▲ aberto, com rotação suave, desligada com
  `prefers-reduced-motion`. Texto do botão: "Como chegar?" ↔ "Fechar mapa".
- Acessibilidade: `<button>` com `aria-expanded` e `aria-controls`; seta com
  `aria-hidden="true"`; ao abrir, o foco continua no botão.
- Deixar margem livre ao lado do mapa para rolar a página com o dedo.

## Acessibilidade (WCAG 2.2 AA no mínimo)

- Exceção decidida pelo responsável: o carrossel do Início não tem botão de
  pausar (o critério 2.2.2 da WCAG pede um). Ele respeita "reduzir movimento".

- `lang="pt-BR"`; HTML semântico (`header`, `nav`, `main`, `footer`); um único `h1`
  por página; títulos em ordem; link "Pular para o conteúdo".
- **Nunca** usar `maximum-scale` nem `user-scalable=no` no viewport.
- Fonte base de 20px, tamanhos em `rem`; `line-height: 1.5`.
- Funcionar com zoom de 400% e em telas de 320px sem rolagem horizontal.
- Texto sobre foto sempre com fundo escurecido suficiente para o contraste.
- Botões e links com área de toque mínima de 48x48px; foco sempre visível.
- Contraste mínimo de **7:1** no texto.
- Nunca usar só a cor para transmitir informação.
- Botões com nomes completos (ex.: `aria-label="Como chegar à Igreja de São José"`).
- Horários sempre em `<time datetime="07:00">07h</time>`.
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
    formulário;
  - as respostas vão para um Formulário Google (endereço `.../formResponse` e
    códigos `entry.XXXX`). Isso e o e-mail do site ficam **num único lugar**:
    o bloco CONFIGURAÇÃO no começo de `js/pagina-sugestoes.js` (marcado com
    `COLE AQUI O LINK DO FORMULÁRIO`);
  - e-mail do site: missasitabira@gmail.com. O site **não** tem WhatsApp;
  - enquanto o formulário não estiver configurado, "Enviar" mostra "Formulário
    em breve. Enquanto isso, envie sua sugestão para missasitabira@gmail.com."
    (o e-mail é um link `mailto:`).

## Forma de trabalho

- **Não seguir** `referencias/guia-site-missas-itabira.md`: está desatualizado.
  Os passos são passados um a um pelo responsável; fazer só o que foi pedido em
  cada passo e aguardar o próximo comando.

## Decisões adiadas (não implementar sem pedido)

- Datas avulsas (Natal, Semana Santa, festas de padroeiro): fase futura. Por ora,
  só horários semanais e mensais (campo `semanas`).

- Caixas para marcar pecados no Exame de Consciência: só um `// TODO` no lugar.
- Formulário Google de Sugestões: a preencher no bloco CONFIGURAÇÃO de
  `js/pagina-sugestoes.js`.
- Chave do Google Maps e domínio próprio.
- Fotos reais das igrejas de Itabira: o responsável vai enviar; até lá, as
  fotos atuais continuam.
