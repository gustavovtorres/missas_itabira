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

> A Catedral Nossa Senhora do Rosário é real. As outras 3 igrejas do arquivo,
> marcadas com "(FICTÍCIA)"/"(FICTÍCIO)", são só para teste.

## Ver o site no computador

Na pasta do projeto, rode:

```
py -m http.server 8000
```

e abra http://localhost:8000 no navegador. (Abrir o `index.html` com dois
cliques não funciona, porque o navegador bloqueia a leitura dos horários.)

### Ver no celular (mesma rede Wi-Fi)

1. Com o comando acima rodando, descubra o IP do computador: no PowerShell,
   `ipconfig`, e procure "Endereço IPv4" da placa Wi-Fi (ex.: `192.168.0.10`).
2. No celular, ligado no mesmo Wi-Fi, abra `http://<IP do computador>:8000`.
3. Se não abrir, o Firewall do Windows está bloqueando. No PowerShell **como
   administrador**, libere a porta 8000 só para a rede local:

   ```
   New-NetFirewallRule -DisplayName "Site missas (teste)" -Direction Inbound -Protocol TCP -LocalPort 8000 -Action Allow -Profile Private,Public -RemoteAddress LocalSubnet
   ```

   Para tirar a liberação depois:
   `Remove-NetFirewallRule -DisplayName "Site missas (teste)"`.

O botão de endereço abre o aplicativo de mapas de verdade só no celular; no
computador abre o Google Maps numa nova aba.

## Licença

- O **código** do site (HTML, CSS, JavaScript e o workflow) está sob a
  [licença MIT](LICENSE).
- As **fontes** em `fonts/` (Cormorant Garamond e Open Sans) estão sob a SIL Open
  Font License; os textos da licença estão na mesma pasta (`OFL-*.txt`).
- Os **textos do Exame de Consciência** estão em revisão por sacerdotes. A autoria
  e a licença desses textos ainda estão **a definir**, e eles **não** estão
  cobertos pela licença MIT.
