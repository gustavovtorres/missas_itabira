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
  "1ª sexta-feira do mês - 19h".

Igrejas sem horário daquele tipo não aparecem na página. O CEP (campo `cep`)
é opcional. `latitude` e `longitude` também são opcionais: sem elas, o mapa
procura pelo nome e pelo endereço da igreja; com elas, a localização é mais
precisa.

As listas são enxutas, como no missadiariabh: o nome da igreja em destaque e
o resto em letra de 17px. Quem precisar de letra maior pode usar o zoom do
navegador (ou "aumentar" com dois dedos no celular).

### Por dia de semana

Missas e confissões também têm uma versão por dia da semana
(`missas-por-dia.html` e `confissoes-por-dia.html`): botões de segunda a
domingo, a semana inteira na página, um bloco por dia, com os horários em
ordem e as igrejas de cada horário. O dia de hoje aparece com "(hoje)" e a
página já abre nele. Esse "hoje" usa a data do servidor (`js/data-real.js`),
não a do celular, que muitas vezes está errada. Missas mensais aparecem só
com o aviso "(só na 1ª sexta-feira do mês)".

> A Catedral Nossa Senhora do Rosário é real. As outras 3 igrejas do arquivo,
> marcadas com "(FICTÍCIA)"/"(FICTÍCIO)", são só para teste.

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
