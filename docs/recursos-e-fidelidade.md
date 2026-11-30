# Recursos utilizados e critérios de fidelidade

Fonte principal: relatório **“Rádio FMI MEC 2 – SIAN”** (versão revisada), com texto, Tabela 1 e o
Apêndice A – Registro fotográfico (Figuras 1 a 5).

## Imagens

As imagens foram extraídas do relatório **sem edição** e estão em `apresentacao/assets/img/originais/`.

| Arquivo | Origem no relatório | Uso na apresentação |
| --- | --- | --- |
| `fig1-esquema-referencia.jpg` | Figura 1 – Esquema eletrônico utilizado como referência | Slide 7 (com destaques sobrepostos, sem redesenho) |
| `fig2-montagem-geral.jpg` | Figura 2 – Vista geral da montagem acomodada na caixa | Slides 2 e 9 |
| `fig3-detalhe-placa.jpg` | Figura 3 – Detalhe da placa e das conexões soldadas | Slide 8 |
| `fig4-tampa-antena.jpg` | Figura 4 – Parte externa da caixa e passagem do fio da antena | Slides 8 e 10 |
| `fig5-caixa-estrutura.jpg` | Figura 5 – Estrutura externa e tampa da caixa | Slides 8 e 10 |

Os demais arquivos em `apresentacao/assets/img/` são **recortes** dessas fotografias, usados para os
marcadores de anotação:

| Arquivo | Recorte de | Região (px no original) |
| --- | --- | --- |
| `montagem-geral-recorte.jpg` | Figura 2 | x 60–864, y 360–1240 |
| `montagem-detalhe-componentes.jpg` | Figura 2 | x 240–560, y 640–880 (ampliado 2,5× por interpolação Lanczos) |
| `tampa-antena-recorte.jpg` | Figura 4 | x 0–864, y 60–1280 |
| `tampa-antena-quadrado.jpg` | Figura 4 | x 0–864, y 200–1064 |
| `caixa-estrutura-recorte.jpg` | Figura 5 | x 0–864, y 240–1460 |
| `caixa-estrutura-faixa.jpg` | Figura 5 | x 0–864, y 640–1233 |
| `caixa-inscricao-detalhe.jpg` | Figura 5 | x 150–850, y 1080–1220 (ampliado 1,5×) |

No slide 2 a fotografia recebe apenas um leve ajuste de saturação/brilho e um degradê lateral para se
integrar ao fundo escuro; o conteúdo da imagem não é alterado.

## Imagens geradas a partir dos slides

`apresentacao/assets/miniaturas/` (visão geral e janela do apresentador), `apresentacao/assets/og-capa.jpg`
(prévia do link) e `apresentacao/assets/icone-180.png` são capturas da própria apresentação, geradas por
`ferramentas/gerar-imagens.js`. O ícone `apresentacao/assets/icone.svg` é um desenho simples de antena.

## Fontes tipográficas

Incluídas em `apresentacao/assets/fonts/` (arquivos locais, sem dependência de internet), todas sob a
licença SIL Open Font License 1.1 (cópias das licenças na mesma pasta):

- **Space Grotesk** — títulos
- **Inter** — textos
- **JetBrains Mono** — rótulos técnicos e valores

## O que vem do esquema e o que foi medido

| Informação | Origem | Situação |
| --- | --- | --- |
| Transistor BC547 | Esquema de referência | Não verificado individualmente na montagem |
| Microfone de eletreto | Esquema de referência | Não confirmado pelas fotografias |
| Resistores 10 kΩ (×2), 27 kΩ, 470 Ω | Esquema de referência | Não medidos |
| Capacitores 0,1 µF (×2), 0,01 µF, 10 pF | Esquema de referência | Não medidos |
| Bobina de 4 espiras, fio de 0,8 mm | Esquema de referência | Não medida |
| Alimentação 6 V a 12 V | Indicação do esquema | Tensão usada nos testes **não registrada** |
| Frequência de operação | — | **Não identificada** |
| Recepção do sinal | Teste com 10 rádios FM da sala | **0 de 10** receptores captaram o sinal |

### Divergência 470 Ω × 4,7 kΩ

A Tabela 1 do relatório lista os resistores como “10 kΩ, 27 kΩ e 4,7 kΩ”. Na imagem do esquema
(Figura 1), o resistor ligado ao emissor do BC547 está identificado como **470 Ω**. A apresentação segue
a imagem do esquema e registra a divergência:

- slide 6 — nota de rodapé na lista de componentes;
- slide 13 — exemplo de verificação no item “Valores dos componentes”.

O valor efetivamente montado não foi medido, portanto a divergência **não** é apresentada como causa da falha.

## Interpretação do esquema (slide 7)

A leitura em blocos segue as ligações visíveis na Figura 1:

1. **Entrada de áudio** — microfone de eletreto polarizado por 10 kΩ; capacitor de 0,1 µF levando o áudio à base.
2. **Polarização** — divisor 27 kΩ / 10 kΩ na base; 470 Ω no emissor; 0,01 µF da base ao terra.
3. **Oscilador** — BC547, bobina de 4 espiras entre coletor e alimentação, capacitor de 10 pF entre coletor e emissor.
4. **Saída e alimentação** — antena no coletor; 0,1 µF entre os trilhos; alimentação indicada de 6 V a 12 V.

As explicações de funcionamento (circuito ressonante LC, realimentação, modulação pela variação do ponto
de operação) descrevem o princípio desse tipo de circuito; nenhuma grandeza foi calculada ou medida.

## Elementos ilustrativos

- **Slide 4:** o osciloscópio de FM usa frequências fora de escala para tornar a variação visível
  (identificado no próprio gráfico).
- **Slide 11:** a escala 88–108 MHz do dial representa a faixa de FM comercial de forma genérica
  (identificada como “escala ilustrativa”); não indica a frequência do circuito.
- **Slide 12:** cada receptor (RX 01 a RX 10) representa um dos dez aparelhos testados; os ícones são
  ilustrações, não fotografias dos aparelhos.
