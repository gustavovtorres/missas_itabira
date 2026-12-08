# missas_itabira

Horários de missas, confissões e adorações em Itabira-MG.

Site estático (HTML, CSS e JavaScript puro), publicado no GitHub Pages.
Este site **não é oficial** da Diocese de Itabira-Coronel Fabriciano nem das paróquias.

## Onde ficam os horários

Todos os horários estão em [`dados/horarios.json`](dados/horarios.json).
A data "Atualizado em" que aparece no site é gerada sozinha na publicação, a
partir da última alteração na pasta `dados/`.

> As igrejas que estão hoje no arquivo são **fictícias**, só para teste.

## Ver o site no computador

Na pasta do projeto, rode:

```
py -m http.server 8000
```

e abra http://localhost:8000 no navegador. (Abrir o `index.html` com dois
cliques não funciona, porque o navegador bloqueia a leitura dos horários.)

## Licença

- O **código** do site (HTML, CSS, JavaScript e o workflow) está sob a
  [licença MIT](LICENSE).
- As **fontes** em `fonts/` (Cormorant Garamond e Open Sans) estão sob a SIL Open
  Font License; os textos da licença estão na mesma pasta (`OFL-*.txt`).
- Os **textos do Exame de Consciência** estão em revisão por sacerdotes. A autoria
  e a licença desses textos ainda estão **a definir**, e eles **não** estão
  cobertos pela licença MIT.
