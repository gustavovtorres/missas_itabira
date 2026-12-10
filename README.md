# missas_itabira

Horários de missas, confissões e adorações em Itabira-MG.

Site estático (HTML, CSS e JavaScript puro), publicado no GitHub Pages.
Este site **não é oficial** da Diocese de Itabira-Coronel Fabriciano nem das paróquias.

## Onde ficam os horários

Todos os horários estão em [`dados/horarios.json`](dados/horarios.json).
A data "Site atualizado em" que aparece no site é gerada sozinha na publicação,
a partir da última alteração na pasta `dados/`.

## Como as páginas mostram os horários

As páginas Missas, Confissões e Adoração são simples: só a lista de igrejas,
em ordem alfabética. Cada igreja aparece com endereço (tocando nele, abre o
aplicativo de mapas do celular), telefone e os horários agrupados assim:

- dias com os mesmos horários ficam juntos: "Terça a sexta-feira - 7h";
- dias não seguidos viram lista: "Segunda, quarta e sexta-feira - 7h";
- vários horários no mesmo dia: "Sábado e domingo - 7h, 9h e 19h";
- horários só em algumas semanas do mês (campo `semanas`):
  "1ª sexta-feira do mês - 19h"; `["ultima"]` vale para a última semana:
  "Última terça-feira do mês - 19h";
- horários num dia fixo do mês (campo `dia_do_mes`, no lugar de `dia`):
  "Todo dia 28 - 19h (em honra a São Judas Tadeu)".

Nas páginas Missas e Confissões aparecem **todas** as igrejas. A que não
tiver horário cadastrado mostra, em itálico, "Horários ainda não informados.
Ligue para a paróquia." (a frase some sozinha quando os horários forem
cadastrados; o mesmo vale na página de cada igreja). A página Adoração mostra
só as igrejas com horário de adoração.

Campos opcionais de cada igreja (vazios, simplesmente não aparecem):

- `endereco`, `bairro`, `cep`, `telefone`;
- `whatsapp`: aparece como "WhatsApp: (31) …" (o link abre a conversa no
  WhatsApp). Se for o mesmo número do telefone, fica "Telefone e WhatsApp";
- `busca_mapa`: texto que o link do mapa procura no lugar do nome e do
  endereço (ex.: um Plus Code do Google, "58GR9QGC+MX Itabira"). Igreja sem
  endereço nenhum, mas com `busca_mapa`, mostra "Endereço: ver no mapa";
- `latitude` e `longitude`: localização exata (vale mais que `busca_mapa`);
- `confissoes_info`: texto no lugar dos horários de confissão, para igrejas
  sem horário fixo ("Por agendamento. Ligue para a paróquia."). A igreja
  aparece na página Confissões mesmo sem horários;
- `confissoes_aviso`: aviso em itálico logo abaixo dos horários de confissão.
- `sem_confissoes`: `true` para igreja que não atende confissões; some das
  páginas de confissão e da parte de confissões da página da igreja (sem
  nenhuma frase no lugar). Ex.: Igreja do Rosário.

Exemplo de horários:

```json
{ "dia": "sabado", "hora": "16:00", "semanas": [1], "obs": "Cenáculo com Nossa Senhora" },
{ "dia": "terca", "hora": "19:00", "semanas": ["ultima"], "obs": "" },
{ "dia_do_mes": 28, "hora": "19:00", "obs": "em honra a São Judas Tadeu" }
```

As listas são enxutas, como no missadiariabh: o nome da igreja em destaque e
o resto em letra de 17px. Quem precisar de letra maior pode usar o zoom do
navegador (ou "aumentar" com dois dedos no celular).

### Por dia de semana

Missas e confissões também têm uma versão por dia da semana
(`missas-por-dia.html` e `confissoes-por-dia.html`): botões de segunda a
domingo, a semana inteira na página, um bloco por dia, com os horários em
ordem e as igrejas de cada horário. A página abre sempre no topo; o dia de
hoje aparece com "(hoje)". Esse "hoje" usa a data do servidor
(`js/data-real.js`), não a do celular, que muitas vezes está errada. Missas
mensais aparecem só com o aviso "(só na 1ª sexta-feira do mês)" / "(só na
última terça-feira do mês)". Depois de domingo vêm, se houver, o bloco
"Datas fixas do mês" (horários com `dia_do_mes`) e, nas confissões, o bloco
"Por agendamento" (igrejas com `confissoes_info`). Por último, o bloco
"Horários ainda não informados", com o nome e o telefone das igrejas sem
nenhum horário daquele tipo.

### Igrejas cadastradas e dados A CONFIRMAR

Todas as igrejas do arquivo são reais (as 3 fictícias de teste foram
removidas). Estes dados ainda precisam ser confirmados:

- **Matriz Nossa Senhora da Penha**: A CONFIRMAR os horários de missa (nenhum
  cadastrado por enquanto).
- **Paróquia Nossa Senhora da Piedade**: A CONFIRMAR o CEP (35900-073).

Notas: o endereço da Igreja Matriz de Nossa Senhora da Saúde é só "Centro,
CEP 35900-011" (definitivo; o mapa usa `busca_mapa`), e o telefone/WhatsApp
dela é o da secretaria paroquial. A Igreja do Rosário (atendida pela
Catedral) não tem telefone próprio cadastrado. A Paróquia Sagrado Coração de
Jesus ainda não tem horários: aparece com "Horários ainda não informados".

## Datas especiais de confissão (Advento e Natal, Quaresma...)

Horários que **não** se repetem toda semana (ex.: mutirões de confissão antes
do Natal ou da Páscoa) ficam em [`dados/datas-especiais.json`](dados/datas-especiais.json).
Eles aparecem num bloco lilás, "CONFISSÕES NO ADVENTO E NATAL", no alto das
páginas Confissões (um bloco por paróquia) e Confissões por dia (um bloco
por data, "Quinta-feira, 10 de dezembro"). O Início ganha uma faixa pequena com o link para esse
bloco (`confissoes.html#advento`).

Cada atendimento **some sozinho** depois do horário de fim (sem hora de
fim, no fim do dia), pela data do servidor (`js/data-real.js`). Quando não
sobrar nenhum, o bloco e a faixa do Início também somem. Não é preciso
apagar nada à mão.

### Como cadastrar novas datas (ex.: Quaresma)

No arquivo `dados/datas-especiais.json`:

1. troque o cabeçalho do período:
   - `id`: o endereço do bloco, sem espaços nem acentos (ex.: `"quaresma"`;
     o link do Início vira `confissoes.html#quaresma`);
   - `titulo`: título do bloco (ex.: `"Confissões na Quaresma"`);
   - `frase`: a frase abaixo do título;
   - `chamada`: o texto da faixa do Início (ex.: `"Confissões especiais na
     Quaresma"`);
2. troque a lista `datas` (as antigas podem ser apagadas ou ficar: as que
   já passaram não aparecem). Um item por horário:

```json
{ "data": "2027-03-20", "hora": "14:30", "ate": "17:30",
  "paroquia": "Paróquia São João Batista", "local": "Igreja Matriz",
  "id_igreja": "paroquia-sao-joao-batista", "tipo": "individual",
  "obs": "Confissão individual, com agendamento pelo telefone", "telefone": "(31) 3840-2808" }
```

- `data` (AAAA-MM-DD), `hora` e `paroquia` são obrigatórios;
- `local` (opcional): aparece entre parênteses depois da paróquia, ex.:
  `"paroquia": "Paróquia São João Batista", "local": "Machado"` →
  "Paróquia São João Batista (Machado)". Sem `local`, só a paróquia;
- `ate` (hora de fim), `obs`, `telefone` e `id_igreja` são opcionais;
- `tipo`: `"individual"` ou `"comunitária"`. Na página Confissões, cada
  paróquia ganha um bloco com "Confissão individual (por agendamento):" e/ou
  "Confissões comunitárias:" e uma linha por data ("Quinta-feira, 10/12 -
  14h30 às 17h30"). A `obs` aparece uma vez, em itálico, embaixo das linhas;
  com `telefone`, ele vem logo depois, como link para ligar (escreva a `obs`
  terminando em "pelo telefone", por exemplo). Em Confissões por dia, sem
  `obs`, aparece "Confissão individual" / "Confissão comunitária";
- `id_igreja`: o `id` da paróquia em `dados/horarios.json`; com ele, o nome
  vira link para a página da paróquia, e o bloco mostra o endereço e o
  telefone cadastrados lá;
- dois horários no mesmo dia (ex.: 9h às 11h30 e 14h30 às 17h30) são dois
  itens: cada um sai da lista depois do seu fim.

Só um período por vez (um bloco). Para não mostrar nada, deixe `"datas": []`.

## Ver o site no computador

Na pasta do projeto, rode:

```
py servidor.py          (Windows)
python3 servidor.py     (Mac/Linux)
```

e abra http://localhost:8000 no navegador. Para parar, aperte Ctrl+C.

- O `servidor.py` manda o navegador **não guardar cache** (`Cache-Control:
  no-store`), então você sempre vê a versão mais nova dos arquivos depois de
  uma mudança. Não use mais `py -m http.server`: ele deixa o navegador
  misturar arquivos antigos com novos.
- Se aparecer "A porta 8000 já está em uso", há outro servidor aberto (por
  exemplo, um `py -m http.server` antigo): feche-o e rode o comando de novo.
- Abrir o `index.html` com dois cliques não funciona, porque o navegador
  bloqueia a leitura dos horários.
- O `servidor.py` é só para testes: ele não vai para o site publicado.

### Ver no celular (mesma rede Wi-Fi)

1. Com o `servidor.py` rodando, veja o endereço que ele mostra em "No celular
   (mesmo Wi-Fi)" (ex.: `http://192.168.0.10:8000`). Outra forma de descobrir
   o IP: no PowerShell, `ipconfig`, e procure "Endereço IPv4" da placa Wi-Fi.
2. No celular, ligado no mesmo Wi-Fi, abra esse endereço.
3. Se não abrir, o Firewall do Windows está bloqueando. No PowerShell **como
   administrador**, libere a porta 8000 só para a rede local:

   ```
   New-NetFirewallRule -DisplayName "Site missas (teste)" -Direction Inbound -Protocol TCP -LocalPort 8000 -Action Allow -Profile Private,Public -RemoteAddress LocalSubnet
   ```

   Para tirar a liberação depois:
   `Remove-NetFirewallRule -DisplayName "Site missas (teste)"`.

O botão de endereço abre o aplicativo de mapas de verdade só no celular; no
computador abre o Google Maps numa nova aba.

## Dias de preceito e calendário litúrgico

A página `dias-de-preceito.html` (fora do menu; acesso pelo cartão do Início)
mostra os próximos dias de preceito e o calendário litúrgico do Brasil do
Ano B (29/11/2026 a 27/11/2027). Tudo vem de
[`dados/calendario-liturgico.json`](dados/calendario-liturgico.json):

- `dias_de_preceito`: os cartões da grade (data, dia, nome, `obs` opcional),
  de 25/12/2026 a 25/12/2027. Os cartões de datas que já passaram somem
  sozinhos (pela data do servidor, `js/data-real.js`);
- `celebracoes`: solenidades, festas e memórias obrigatórias (sem as
  facultativas) e alguns "dias especiais", cada um com `data`, `dia`, `nome`,
  `tipo` (`solenidade`, `festa`, `memoria` ou `dia_especial`),
  `preceito: true` nos dias de preceito, `obs` opcional e `ate` opcional
  (último dia de um período, como a Oitava da Páscoa, que aparece numa linha
  só: "29 de março a 3 de abril").
- `dia_especial`: datas importantes que não são solenidade, festa nem
  memória (Quarta-feira de Cinzas, Domingo de Ramos, Quinta-feira Santa,
  Sexta-feira da Paixão, Sábado Santo e Finados). Aparecem só nos meses.

> **Atenção:** estes dias foram conferidos com o artigo
> [Calendário Litúrgico 2027 da Biblioteca Católica (MBC)](https://bibliotecacatolica.com.br/blog/formacao/calendario-liturgico-2027)
> e com o calendário do Brasil do [gcatholic.org](https://gcatholic.org/calendar/2027/BR-pt)
> (2026 e 2027), mas **devem ser revisados por um sacerdote antes de publicar o site**.

### Divergências entre as fontes (conferência de dezembro de 2026)

As datas e os tipos das duas fontes batem em quase tudo. As diferenças:

1. **Novembro e dezembro de 2026**: o artigo do MBC cobre só 2027. Esses dias
   vêm só do gcatholic, sem segunda fonte.
2. **Memórias que só o gcatholic tem**: São Pio X (21/08), São Cornélio e
   São Cipriano (16/09) e Santo André Kim Taegon e companheiros (20/09).
   Foram incluídas.
3. **Memória que só o MBC tem**: Santa Paulina (09/07). Foi incluída.
4. **Páscoa e Oitava da Páscoa**: o gcatholic marca a Oitava como solenidade,
   mas não dá tipo para o Domingo de Páscoa; o MBC chama a Páscoa de
   solenidade e diz que os dias da Oitava têm "dignidade de solenidade".
   Os dois entraram como solenidade, e a Oitava aparece numa linha só.
5. **Sem tipo nas duas fontes**: Quarta-feira de Cinzas, Domingo de Ramos,
   Tríduo Pascal e Fiéis Defuntos (02/11). Entraram como "dia especial"
   (só nos meses), a pedido do responsável.
6. **São Carlo Acutis (13/10)**: o MBC diz que a CNBB pediu a data para o
   Brasil, ainda à espera da aprovação da Santa Sé; o gcatholic não traz.
   Ficou **fora**.
7. **Anunciação**: as duas fontes a põem em 05/04/2027 (25/03 cai na Semana
   Santa).
8. **Dias de preceito**: nenhuma das duas páginas lista os dias de preceito
   de 2027 (o MBC remete a outro artigo). A grade segue a lista do
   responsável; as datas e os dias da semana batem com as duas fontes.
9. Pequenas diferenças de nome ("Cátedra" × "Cadeira de São Pedro", "Santo
   Tomás" × "São Tomás de Aquino"): ficou a forma mais usada no Brasil
   ("Cátedra de São Pedro, Apóstolo", nome usado na liturgia no Brasil).

> **A confirmar pelo sacerdote:** Santa Paulina (09/07, só no MBC), as três
> memórias que só o gcatholic traz (São Pio X, São Cornélio e São Cipriano,
> Santo André Kim Taegon e companheiros) e a decisão de deixar São Carlo
> Acutis (13/10) de fora. Por ora, as quatro memórias ficam na lista e
> Carlo Acutis fica fora.

## Licença

- O **código** do site (HTML, CSS, JavaScript e o workflow) está sob a
  [licença MIT](LICENSE).
- As **fontes** em `fonts/` (Cormorant Garamond e Open Sans) estão sob a SIL Open
  Font License; os textos da licença estão na mesma pasta (`OFL-*.txt`).
- Os **textos do Exame de Consciência** estão em revisão por sacerdotes. A autoria
  e a licença desses textos ainda estão **a definir**, e eles **não** estão
  cobertos pela licença MIT.
