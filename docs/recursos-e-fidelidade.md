# Recursos utilizados e critérios de fidelidade

Fonte principal: relatório **“Rádio FMI MEC 2 – SIAN”** (versão revisada), com texto, Tabela 1 e o
Apêndice A – Registro fotográfico (Figuras 1 a 5).

## Imagens

As imagens foram extraídas do relatório **sem edição** e estão em `apresentacao/assets/img/originais/`.

| Arquivo | Origem no relatório | Uso na apresentação |
| --- | --- | --- |
| `fig1-esquema-referencia.jpg` | Figura 1 – Esquema eletrônico utilizado como referência | Slide 3 (com destaques e números sobrepostos, sem redesenho) |
| `fig2-montagem-geral.jpg` | Figura 2 – Vista geral da montagem acomodada na caixa | Slide 4 (recorte com marcadores) |
| `fig3-detalhe-placa.jpg` | Figura 3 – Detalhe da placa e das conexões soldadas | Slide 5 (recorte com os pontos a examinar) |
| `fig4-tampa-antena.jpg` | Figura 4 – Parte externa da caixa e passagem do fio da antena | Slide 4 |
| `fig5-caixa-estrutura.jpg` | Figura 5 – Estrutura externa e tampa da caixa | Slide 4 |

Ao clicar numa foto, a apresentação abre a imagem **original e completa** correspondente desta pasta.

Os demais arquivos em `apresentacao/assets/img/` são **recortes** dessas fotografias:

| Arquivo | Recorte de | Região (px no original) | Uso |
| --- | --- | --- | --- |
| `montagem-geral-recorte.jpg` | Figura 2 | x 60–864, y 360–1240 | Slide 4 |
| `tampa-antena-quadrado.jpg` | Figura 4 | x 0–864, y 200–1064 | Slide 4 |
| `caixa-estrutura-faixa.jpg` | Figura 5 | x 0–864, y 640–1233 | Slide 4 |
| `placa-detalhe-recorte.jpg` | Figura 3 | x 267–864, y 640–1280 | Slide 5 |

Os recortes não alteram o conteúdo das fotografias; os marcadores numerados são sobrepostos à imagem.
No slide 4, a aproximação de cada etapa é só um zoom de exibição sobre o mesmo recorte.

### Marcadores da foto da placa (slide 5)

O relatório afirma que “nas fotografias é possível observar resistores, capacitores, o transistor e as
bobinas feitas com fio de cobre” (seção 5). Os números na Figura 3 indicam apenas **onde** estão as soldas,
o transistor, um dos resistores e a bobina, para localizar os pontos que a seção 7 manda examinar
(soldas e continuidade, posição dos terminais do transistor, valores dos componentes, bobina). Os itens
“tensão de alimentação” e “frequência gerada pelo oscilador” não têm marcador, porque não correspondem a um
ponto da foto. Nenhum marcador indica defeito: a causa da falha não foi identificada.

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

- slide 3 — etapa “Polarização”, com a observação de que a tabela registra 4,7 kΩ;
- slide 5 — exemplo de verificação no item “Valores dos componentes”.

O valor efetivamente montado não foi medido, portanto a divergência **não** é apresentada como causa da falha.

## Interpretação do esquema (slide 3)

A leitura em blocos segue as ligações visíveis na Figura 1:

1. **Entrada de áudio** — microfone de eletreto polarizado por 10 kΩ; capacitor de 0,1 µF levando o áudio à base.
2. **Polarização** — divisor 27 kΩ / 10 kΩ na base; 470 Ω no emissor; 0,01 µF da base ao terra.
3. **Oscilador** — BC547, bobina de 4 espiras entre coletor e alimentação, capacitor de 10 pF entre coletor e emissor.
4. **Saída e alimentação** — antena no coletor; 0,1 µF entre os trilhos; alimentação indicada de 6 V a 12 V.

As explicações de funcionamento (circuito ressonante LC, realimentação, modulação pela variação do ponto
de operação) descrevem o princípio desse tipo de circuito; nenhuma grandeza foi calculada ou medida.

## Roteiro de falas (modo apresentador)

As falas de `apresentacao/js/notes.js` (e da pasta `roteiro/`) foram escritas a partir do texto do relatório:
proposta e objetivos (seções 1 e 2), fundamentação (seção 3), componentes da Tabela 1, montagem (seção 5),
procedimento de testes (seção 6), análise (seção 7) e conclusão (seção 8). As respostas de **Se perguntarem**
seguem as mesmas regras: valores do esquema não medidos, frequência e tensão de teste não registradas,
transmissão não confirmada e causa não identificada. A divisão das falas entre os integrantes é uma sugestão.

## Elementos ilustrativos

- **Slide 2:** o osciloscópio de FM usa frequências fora de escala para tornar a variação visível
  (identificado no próprio gráfico). A cadeia microfone → receptor mostra o funcionamento previsto
  pelo esquema e está marcada como não confirmada nos testes.
- **Slide 5:** a conclusão fala só do nosso rádio. Os indicadores coloridos do painel (verde: montado;
  vermelho: transmissão não confirmada; contorno amarelo: não identificado ou não registrado) apenas
  resumem o que o relatório diz; não são medições.
