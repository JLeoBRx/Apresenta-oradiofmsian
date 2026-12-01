# Rádio FMI MEC 2 — Apresentação do projeto

Apresentação do projeto **Rádio FMI MEC 2 — Desenvolvimento de um transmissor experimental de rádio FM**,
desenvolvido no curso **Técnico em Mecatrônica do IFSP**, turma **MEC 2**, disciplina **SIAN** (2026).

**Integrantes:** Pedro Henrique · Matheus Agabio · Lucas Godoy · Leonardo Henck

A apresentação tem **5 slides**, feita em HTML, CSS e JavaScript, em formato 16:9, com animações e navegação própria.
Funciona **offline**, abrindo o arquivo direto do computador ou de um pendrive — não depende de internet,
servidor ou programa extra.

---

## Publicar no Render

O repositório já tem o arquivo [`render.yaml`](render.yaml), que configura a pasta `apresentacao/` como
**site estático** no [Render](https://render.com) (sem etapa de build, gratuito para sites estáticos).

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/JLeoBRx/Apresenta-oradiofmsian)

1. Clique no botão acima e entre na sua conta do Render (dá para entrar com a conta do GitHub).
2. Confira o serviço **radio-fm-mec2** (site estático) e confirme em **Deploy Blueprint**.
3. Em cerca de um minuto o site fica no ar num endereço `https://….onrender.com`, mostrado no painel do Render.

**Sem o botão (manual):** no Render, **New → Static Site** → repositório
`https://github.com/JLeoBRx/Apresenta-oradiofmsian` → branch `claude/youthful-bohr-dnca29` →
Build Command `echo ok` → Publish Directory `apresentacao` → **Deploy Static Site**.

**Atualizações:** com o GitHub conectado ao Render, cada envio (push) para a branch publica a nova versão
sozinho; sem essa conexão, use **Manual Deploy → Deploy latest commit** no painel do serviço.

> No dia da apresentação, prefira abrir a **cópia local** da pasta `apresentacao/`: ela não depende da internet
> da escola. O link do Render é para compartilhar com a turma e o professor — ao colar o link no WhatsApp,
> aparece a prévia com a capa.

---

## Como abrir e apresentar

1. Copie a pasta **`apresentacao/`** inteira (com todas as subpastas) para o computador ou pendrive.
2. Dê dois cliques em **`apresentacao/index.html`**. Recomendado: **Google Chrome** ou **Microsoft Edge** atualizados
   (o Firefox também funciona).
3. Pressione **F** para entrar em tela cheia.
4. Avance com **→**, **espaço** ou **Page Down**. Os passadores de slides (apresentadores sem fio) funcionam,
   porque enviam essas mesmas teclas.

> Se o navegador bloquear algo ao abrir o arquivo local, verifique se a pasta foi copiada completa: o `index.html`
> precisa das pastas `css/`, `js/` e `assets/` ao lado dele.

### Atalhos de teclado

| Tecla | Ação |
| --- | --- |
| `→` `espaço` `Page Down` `Enter` | Avançar (slide ou etapa interna) |
| `←` `Page Up` `Backspace` | Voltar |
| `Home` / `End` | Primeiro / último slide |
| número + `Enter` | Ir direto para o slide (ex.: `4` `Enter` abre o slide 4) |
| `F` | Tela cheia |
| `G` | Visão geral: miniaturas dos 5 slides para pular direto a qualquer um |
| `N` | Mostrar notas do apresentador na tela |
| `P` | Abrir a janela do apresentador (notas, próximo slide e cronômetro) |
| `B` ou `.` | Tela preta (pausa) |
| `H` ou `?` | Mostrar os atalhos |
| `Esc` | Fechar painéis / sair da tela cheia |

Também há botões de **anterior / próximo / visão geral / notas / atalhos / tela cheia** no canto inferior
direito (aparecem ao mover o mouse) e uma **barra de progresso segmentada** na borda inferior. O rodapé de cada
slide mostra o capítulo (Projeto, Circuito, Montagem e testes, Resultados). Em tela cheia, a apresentação pede ao sistema para **não apagar a tela** durante a exposição.

No **celular**, arraste para os lados: o slide acompanha o dedo e avança (ou volta) ao soltar; na vertical
aparece a sugestão de girar o aparelho.

**Clique (ou toque) em qualquer foto** para abri-la ampliada, na versão original do relatório; qualquer tecla
ou um novo clique fecha a foto.

### Janela do apresentador (projetor + notebook)

Com o projetor em modo **estender tela**:

1. Abra `index.html`, arraste a janela para a tela do projetor e pressione **F**.
2. Clique na apresentação e pressione **P**: abre uma janela com a miniatura do slide atual, a do próximo,
   as notas, a etapa atual e um cronômetro. Deixe essa janela no notebook.
3. As setas funcionam nas duas janelas.

Se o navegador bloquear a janela (pop-up), libere pop-ups para o arquivo ou use **N** para ver as notas na própria tela.

### Slides com etapas e marcadores

- **Slide 3 (O circuito)** — 4 etapas: cada avanço destaca um bloco do esquema original
  (entrada de áudio → polarização → oscilador → saída e alimentação). Os números sobre o esquema também
  são clicáveis, e passar o mouse num número ou num bloco mostra uma prévia do destaque.
- **Slide 4 (Montagem e testes)** — 4 etapas: a cada avanço a foto se aproxima do ponto da etapa e uma
  linha liga o número da foto à explicação (placa e ligações → soldas → caixa → antena pela tampa).
- **Slide 2** — passar o mouse (ou tocar) numa etapa da cadeia do sinal acende a linha correspondente do
  osciloscópio; o pulso que percorre a cadeia faz o mesmo sozinho.
- **Slide 5** — passar o mouse (ou tocar) num ponto da lista liga o item ao local correspondente na foto
  da placa (soldas, transistor, componentes, bobina).

---

## Versão em PDF / impressão

- **PDF pronto:** [`apresentacao/exportacao/Radio_FM_MEC2_apresentacao.pdf`](apresentacao/exportacao/Radio_FM_MEC2_apresentacao.pdf)
  — 5 páginas 16:9, com todas as etapas visíveis e as animações no estado final. Também pode ser baixado
  pelo botão **PDF** da visão geral (`G`) ou do painel de atalhos (`H`).
- **Gerar pelo navegador (sem instalar nada):**
  1. Abra `apresentacao/index.html?print` no Chrome ou Edge (acrescente `?print` ao final do endereço).
  2. `Ctrl + P` → Destino: **Salvar como PDF** → Margens: **Nenhuma** → marque **Gráficos de plano de fundo**.
  3. Usar `Ctrl + P` direto na apresentação também funciona: ela muda para o modo de impressão automaticamente.
- **Gerar por linha de comando** (Node.js 18+):
  ```bash
  npm install playwright
  ```
  ```bash
  npx playwright install chromium
  ```
  ```bash
  node ferramentas/exportar-pdf.js
  ```

---

## Estrutura dos arquivos

```
render.yaml                    ← configuração do site estático no Render
apresentacao/
├── index.html                 ← abrir este arquivo
├── LEIA-ME.txt                ← instruções rápidas (para quem recebe só a pasta)
├── css/
│   ├── base.css               ← fontes, cores, palco 16:9, transições e interface
│   ├── slides.css             ← composição dos 5 slides
│   └── print.css              ← versão para impressão / PDF
├── js/
│   ├── deck.js                ← navegação, etapas, toque, fotos ampliadas, tela cheia, notas, apresentador
│   └── visuals.js             ← animações e interações (ondas, osciloscópio, cadeia, marcadores, receptores)
├── assets/
│   ├── fonts/                 ← Space Grotesk, Inter e JetBrains Mono (licença SIL OFL, inclusas)
│   ├── miniaturas/            ← miniaturas dos slides (visão geral e janela do apresentador)
│   ├── og-capa.jpg            ← imagem de prévia ao compartilhar o link
│   ├── icone.svg, icone-180.png
│   └── img/
│       ├── originais/         ← esquema e fotografias extraídos do relatório, sem alteração
│       └── *.jpg              ← recortes das fotografias originais usados nos slides anotados
└── exportacao/
    └── Radio_FM_MEC2_apresentacao.pdf
ferramentas/
├── exportar-pdf.js            ← gera o PDF automaticamente (Playwright)
└── gerar-imagens.js           ← gera miniaturas, prévia do link e ícone a partir dos slides
docs/
└── recursos-e-fidelidade.md   ← origem de cada imagem e critérios de fidelidade técnica
```

### Roteiro dos 5 slides

| # | Slide | Conteúdo e destaque visual |
| --- | --- | --- |
| 1 | Capa | Título, IFSP · MEC 2 · SIAN · 2026 e integrantes; ondas de rádio saindo de uma antena |
| 2 | Projeto e funcionamento | Proposta, objetivo e teste; osciloscópio animado de FM e cadeia microfone → oscilador BC547 → antena → receptor sincronizada com o gráfico (fluxo previsto, recepção não confirmada) |
| 3 | O circuito | Imagem original do esquema com números clicáveis e destaques em 4 etapas; valores do esquema (não medidos) |
| 4 | Montagem e testes | Foto real com marcadores; a cada etapa a foto se aproxima do ponto marcado; caixa e antena pela tampa; procedimento de teste e o que não foi registrado |
| 5 | Resultados e conclusão | 10 rádios testados · 0 captaram o sinal; foto da placa com os pontos a examinar (hipóteses do relatório, nenhuma comprovada); aprendizados, frase final e integrantes |

---

## Fidelidade técnica

- As fotografias e o esquema são os **originais do relatório do projeto**; nenhuma imagem foi substituída
  por circuito fictício e o esquema **não foi redesenhado** (os destaques do slide 3 são sobrepostos à imagem).
- Todos os valores de componentes são os **indicados no esquema de referência** e estão sinalizados como
  **não medidos na montagem**.
- **Não** são informadas frequência de operação nem tensão usada nos testes, porque não foram registradas.
- O resultado é apresentado como foi obtido: **10 rádios testados, nenhum captou o sinal**. A causa
  **não foi identificada**; os pontos do slide 5 são os que o relatório indica para um diagnóstico posterior
  (seção 7) — hipóteses, nenhuma comprovada. Na foto da placa, os números só mostram **onde** ficam as soldas,
  o transistor, os componentes e a bobina; não indicam defeito.
- **Divergência encontrada:** a imagem do esquema indica **470 Ω** para o resistor de emissor, enquanto a
  Tabela 1 do relatório registra **4,7 kΩ**. A apresentação usa o valor da imagem e mostra a divergência
  na etapa de polarização (slide 3) e como item de verificação (slide 5).
- O gráfico de FM (slide 2) é **ilustrativo** e está identificado como “representação fora de escala”.

Detalhes em [`docs/recursos-e-fidelidade.md`](docs/recursos-e-fidelidade.md).

---

## Como editar

- **Textos:** estão todos em `apresentacao/index.html`, um bloco `<section>` por slide.
- **Notas do apresentador:** no elemento `<aside class="notes">` ao final de cada slide.
- **Cores e fontes:** variáveis no início de `apresentacao/css/base.css` (`--blue`, `--cyan`, `--text` etc.).
- Depois de editar, gere de novo as imagens derivadas e o PDF:
  ```bash
  node ferramentas/gerar-imagens.js
  ```
  ```bash
  node ferramentas/exportar-pdf.js
  ```
