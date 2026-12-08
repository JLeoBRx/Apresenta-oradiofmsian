# Rádio FMI MEC 2 — Apresentação do projeto

Apresentação do projeto **Rádio FMI MEC 2 — Desenvolvimento de um transmissor experimental de rádio FM**,
desenvolvido no curso **Técnico em Mecatrônica do IFSP**, turma **MEC 2**, disciplina **SIAN** (2026).

**Integrantes:** Pedro Henrique · Matheus Agabio · Lucas Godoy · Leonardo Henck

A apresentação tem **6 slides**, feita em HTML, CSS e JavaScript, em formato 16:9, com animações e navegação própria.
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
| `G` | Visão geral: miniaturas dos 6 slides para pular direto a qualquer um |
| `N` | Mostrar notas curtas na própria tela |
| `P` | Abrir o **modo apresentador** (roteiro de falas, prévias e cronômetro) |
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

### Modo apresentador

Funciona como o modo apresentador da apresentação *Guerra do Paraguai*: roteiro de falas por integrante,
prévias da projeção, cronômetros e botões grandes para conduzir a apresentação.

- **No computador (duas janelas):** tecla **P** ou botão de apresentador na barra de controles. Abre
  `presenter.html` em outra janela, que vai para a tela do notebook enquanto a projeção fica no projetor
  (modo **estender tela**). As duas janelas ficam sincronizadas: o apresentador acompanha o slide e a etapa
  projetados e controla a projeção. **A projeção nunca mostra as falas.**
- **No celular (modo consulta):** o mesmo botão abre o roteiro na própria aba, no slide e na etapa em que a
  apresentação estava; **Voltar à apresentação** retorna ao mesmo ponto. Nesse modo o roteiro avança só no
  aparelho. Se o celular também estiver projetando, a turma vê a tela do roteiro.
- **O que mostra:**
  - quem fala agora, em destaque e com uma cor por integrante, e quem fala depois;
  - o slide, a etapa atual, a próxima e o progresso geral;
  - o roteiro do slide em cartões: a fala atual destacada (**Agora**), as anteriores esmaecidas e a próxima
    marcada **A seguir**, com rolagem automática;
  - as orientações entre colchetes como etiquetas (por exemplo *Apontar para a foto*) e a passagem de palavra
    (**Passar a palavra: …**) no fim de cada parte;
  - **Se perguntarem** (respostas curtas, todas tiradas do relatório), a prévia ao vivo da projeção (agora e a
    seguir), os cronômetros com o ritmo em relação ao plano e a lista de todos os slides com quem fala.
- **Botões grandes:** slide anterior, etapa anterior, **Avançar fala** (que avança a etapa na projeção quando
  chega a hora) e próximo slide. Cada cartão tem um botão para marcar a fala como apresentada. Nos slides com
  foto, a etiqueta **Mostrar a foto ampliada** abre a foto original na projeção.
- **Atalhos no apresentador:** **→**/Espaço avança a projeção, **←** volta, **↓**/Enter próxima fala,
  **↑** fala anterior, **M** marca a fala, **T** e **R** controlam o cronômetro.

Se o navegador bloquear a nova janela, a apresentação mostra um link para abrir o modo apresentador em outra
aba (que também se conecta) ou na mesma aba.

**No link publicado no Claude** a página não pode abrir janelas novas. Para usar com o projetor, abra o mesmo
link em **duas abas ou janelas** do mesmo navegador: numa fica a apresentação (no projetor); na outra, toque no
botão do apresentador e em **Abrir o roteiro nesta aba**. As duas se conectam sozinhas, como no modo de duas janelas.

### Roteiro de falas e divisão do grupo

O roteiro completo fica em [`roteiro/ROTEIRO.md`](roteiro/ROTEIRO.md), com uma folha por integrante
(`roteiro/FALA_PEDRO_HENRIQUE.md`, `FALA_MATHEUS_AGABIO.md`, `FALA_LUCAS_GODOY.md`, `FALA_LEONARDO_HENCK.md`).
Tempo total estimado: cerca de 6 a 7 minutos.

| Integrante | Slides (sugestão) |
| --- | --- |
| Pedro Henrique | 1 (abertura), o fechamento do 5 (a lição e a frase final) e 6 (agradecimento e abertura para perguntas) |
| Matheus Agabio | 2 (projeto e funcionamento) |
| Lucas Godoy | 3 (o circuito) |
| Leonardo Henck | 4 (montagem e testes) e o início do 5 (o que fizemos e o nosso rádio) |

A divisão é uma sugestão. **Fonte única:** `apresentacao/js/notes.js` — para trocar quem fala, mude os nomes em
`responsaveis` e em cada `quem`; para mudar uma fala, edite o texto. Depois rode
`node ferramentas/gerar-roteiro.js` para atualizar os arquivos da pasta `roteiro/`. Todas as falas seguem as
regras de fidelidade (valores do esquema não medidos, sem frequência nem tensão de teste, transmissão não
confirmada, hipóteses apresentadas como hipóteses).

### Slides com etapas e marcadores

- **Slide 3 (O circuito)** — 4 etapas: cada avanço destaca um bloco do esquema original
  (entrada de áudio → polarização → oscilador → saída e alimentação). Os números sobre o esquema também
  são clicáveis, e passar o mouse num número ou num bloco mostra uma prévia do destaque.
- **Slide 4 (Montagem e testes)** — 4 etapas: a cada avanço a foto se aproxima do ponto da etapa e uma
  linha liga o número da foto à explicação (placa e ligações → soldas → caixa → antena pela tampa).

---

## Versão em PDF / impressão

- **PDF pronto:** [`apresentacao/exportacao/Radio_FM_MEC2_apresentacao.pdf`](apresentacao/exportacao/Radio_FM_MEC2_apresentacao.pdf)
  — 6 páginas 16:9, com todas as etapas visíveis e as animações no estado final. Também pode ser baixado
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
├── presenter.html             ← modo apresentador (abre com P ou pelo botão)
├── LEIA-ME.txt                ← instruções rápidas (para quem recebe só a pasta)
├── css/
│   ├── fonts.css              ← fontes locais (usadas pela apresentação e pelo apresentador)
│   ├── base.css               ← cores, palco 16:9, transições e interface
│   ├── slides.css             ← composição dos 6 slides
│   ├── print.css              ← versão para impressão / PDF
│   └── presenter.css          ← visual do modo apresentador
├── js/
│   ├── deck.js                ← navegação, etapas, toque, fotos ampliadas, tela cheia, conexão com o apresentador
│   ├── visuals.js             ← animações e interações (ondas, osciloscópio, cadeia, marcadores, receptores)
│   ├── notes.js               ← roteiro de falas: fonte única do modo apresentador e da pasta roteiro/
│   └── presenter.js           ← lógica do modo apresentador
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
roteiro/                       ← ROTEIRO.md e uma folha de fala por integrante (gerados de notes.js)
ferramentas/
├── exportar-pdf.js            ← gera o PDF automaticamente (Playwright)
├── gerar-imagens.js           ← gera miniaturas, prévia do link e ícone a partir dos slides
└── gerar-roteiro.js           ← gera a pasta roteiro/ a partir de apresentacao/js/notes.js
docs/
└── recursos-e-fidelidade.md   ← origem de cada imagem e critérios de fidelidade técnica
```

### Roteiro dos 6 slides

| # | Slide | Conteúdo e destaque visual |
| --- | --- | --- |
| 1 | Capa | Título, IFSP · MEC 2 · SIAN · 2026 e integrantes; ondas de rádio saindo de uma antena |
| 2 | Projeto e funcionamento | A proposta do projeto, o que é FM e “Como funciona” em 4 etapas: microfone, oscilador com o transistor BC547, antena e rádio FM |
| 3 | O circuito | Imagem original do esquema com números clicáveis e destaques em 4 etapas; valores do esquema (não medidos) |
| 4 | Montagem e testes | Foto real com marcadores; a cada etapa a foto se aproxima do ponto marcado; caixa e antena pela tampa; procedimento de teste e o que não foi registrado |
| 5 | Conclusão | “O que o nosso rádio nos ensinou”: leitura do esquema, componentes, soldagem e montagem; o nosso rádio e o próximo passo (revisar o circuito e fazer medições elétricas); a lição; a frase final em destaque |
| 6 | Fim | “FIM” com o mesmo degradê da capa, “Obrigado pela atenção!”, projeto, turma e equipe; ondas de rádio partindo de trás da palavra |

--- | --- | --- |
| 1 | Capa | Título, IFSP · MEC 2 · SIAN · 2026 e integrantes; ondas de rádio saindo de uma antena |
| 2 | Projeto e funcionamento | Versão simples: a proposta do projeto e a ideia de FM; osciloscópio animado com 3 linhas (som, onda portadora, portadora modulada) e cadeia microfone → oscilador BC547 → antena → receptor sincronizada com o gráfico (fluxo previsto, recepção não confirmada) |
| 3 | O circuito | Imagem original do esquema com números clicáveis e destaques em 4 etapas; valores do esquema (não medidos) |
| 4 | Montagem e testes | Foto real com marcadores; a cada etapa a foto se aproxima do ponto marcado; caixa e antena pela tampa; procedimento de teste e o que não foi registrado |
| 5 | Resultados | Só sobre o nosso rádio: painel com o estado do Rádio FMI MEC 2 (circuito montado, transmissão de áudio não confirmada, frequência não identificada, tensão de teste não registrada); foto da placa com os pontos a examinar (hipóteses do relatório, nenhuma comprovada) |
| 6 | Conclusão | “O que o nosso rádio nos ensinou”: leitura do esquema, componentes, soldagem e montagem; o que se sabe sobre o rádio e o próximo passo (revisar o circuito e medir); a lição; a frase final em destaque |
| 7 | Fim | “FIM” com o mesmo degradê da capa, “Obrigado pela atenção!”, projeto, turma e equipe; ondas de rádio partindo de trás da palavra |

---

## Fidelidade técnica

- As fotografias e o esquema são os **originais do relatório do projeto**; nenhuma imagem foi substituída
  por circuito fictício e o esquema **não foi redesenhado** (os destaques do slide 3 são sobrepostos à imagem).
- Todos os valores de componentes são os **indicados no esquema de referência** e estão sinalizados como
  **não medidos na montagem**.
- **Não** são informadas frequência de operação nem tensão usada nos testes, porque não foram registradas.
- A apresentação **não afirma que a transmissão funcionou**. O slide 2 explica como um transmissor FM funciona
  (teoria do relatório); o slide 4 mostra como foi feito o teste; a conclusão (slide 5) fala só do nosso rádio:
  montado, e com o próximo passo de revisar o circuito e fazer medições elétricas para confirmar o funcionamento.
  Se perguntarem, o roteiro do apresentador traz a resposta completa do relatório (transmissão de áudio não
  demonstrada, causa não identificada e os pontos a examinar, como hipóteses).
- **Divergência encontrada:** a imagem do esquema indica **470 Ω** para o resistor de emissor, enquanto a
  Tabela 1 do relatório registra **4,7 kΩ**. A apresentação usa o valor da imagem e mostra a divergência
  na etapa de polarização (slide 3).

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
