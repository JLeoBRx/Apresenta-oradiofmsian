# Transmissor de Rádio FM Caseiro — site do projeto

Site de apresentação do projeto **Construção de um Transmissor de Rádio FM Caseiro**
(IFSP · atividade prática de eletrônica).

- **Alunos:** Gabriel Willian, Clara Maria, Emanuella Vitória, Danilo Pietro
- **Professor:** Anderson Carlos

Projeto independente, na branch própria **`main-transmissor-fm`** (sem relação com os outros conteúdos do repositório).

## Como abrir

1. No GitHub, escolha a branch `main-transmissor-fm` e baixe em **Code → Download ZIP**; descompacte.
2. Dê dois cliques em `index.html` (Chrome, Edge ou Firefox atualizados). Não precisa de internet.

## Como apresentar em sala

- Clique em **Modo Apresentação** (canto superior direito) ou aperte **P**.
- O site entra em tela cheia e cada seção vira uma etapa da apresentação.
- **→ / ↓ / espaço / Page Down**: próxima seção · **← / ↑ / Page Up**: seção anterior.
- **Home / End**: primeira / última seção · **F**: tela cheia · **Esc**: sair do modo.
- O menu some sozinho; mexa o mouse para mostrar o contador e os botões.
- Fora do modo, o site funciona como uma página normal de rolagem, com menu, barra de progresso e botão de voltar ao topo.

## Seções (6 etapas no Modo Apresentação)

1. **Abertura** — título, IFSP, alunos e professor.
2. **Projeto e componentes** — proposta, objetivos e galeria dos componentes do relatório.
3. **Como funciona** — gráfico animado de FM (teoria) e arquitetura do sistema com etapas clicáveis.
4. **Montagem e testes** — os 8 passos da montagem e a tentativa de recepção.
5. **Diagnóstico** — espectro 88–108 MHz interativo, fórmula e simulador LC, fatores do relatório.
6. **Conclusão** — aprendizados, frase final e créditos.

## Fidelidade ao relatório

- Todos os dados experimentais, componentes, procedimentos e o diagnóstico vêm do relatório.
- Etiquetas indicam a origem: **"Teoria"** (explicação complementar) e **"Relatório"** (dados do experimento).
- Nenhuma frequência medida é mostrada: o relatório só informa que a frequência ficou **muito acima** de 88–108 MHz.
- O relatório **não traz a imagem do esquema eletrônico**, então o site não reproduz nem desenha ligações (aviso na
  seção 4). Para exibir o esquema original: salve a imagem em `assets/img/` (ex.: `esquema-original.jpg`) e, no
  `index.html`, preencha `data-imagem="assets/img/esquema-original.jpg"` na tag `<figure class="esquema-original">`.
- O relatório não menciona soldagem; por isso a etapa de montagem aparece como "Conexões".
- A fórmula f = 1 / (2π√LC) e o simulador de L e C são fundamentação teórica (circuito LC ideal), não medições.

## Estrutura

```
(raiz da branch main-transmissor-fm)
├── index.html          ← conteúdo das 6 seções e ilustrações dos componentes (SVG)
├── css/estilo.css      ← identidade visual, layout responsivo e Modo Apresentação
├── js/site.js          ← animações, interações e Modo Apresentação (sem bibliotecas externas)
├── assets/
│   ├── fontes/         ← IBM Plex Sans e IBM Plex Mono (licença SIL OFL)
│   ├── img/            ← lugar para a imagem do esquema original (veja LEIA-ME.txt)
│   └── icone.svg
├── netlify.toml        ← configuração para publicar no Netlify
└── render.yaml         ← configuração para publicar no Render
```

## Manutenção

- **Textos:** estão em `index.html`, um bloco `<section>` por seção.
- **Cores e fontes:** variáveis no início de `css/estilo.css` (`--verde`, `--verde-luz`, `--fundo` etc.).
- **Componentes:** cada cartão da galeria usa uma ilustração do `<svg class="sprite">` no início do `index.html`.

## Publicar no Render

Esta branch tem o arquivo `render.yaml`, que cria um **site estático novo** no Render chamado
`transmissor-fm-caseiro` (sem etapa de build e sem alterar nenhum outro site).

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/JLeoBRx/Apresenta-oradiofmsian/tree/main-transmissor-fm)

1. Clique no botão acima e entre na sua conta do Render (dá para entrar com a conta do GitHub).
2. Confira o serviço **transmissor-fm-caseiro** e confirme em **Deploy Blueprint**.
3. Em cerca de um minuto o site fica no ar num endereço `https://….onrender.com`, mostrado no painel do Render.

**Sem o botão:** no Render, **New → Static Site** → repositório `https://github.com/JLeoBRx/Apresenta-oradiofmsian`
→ branch `main-transmissor-fm` → Build Command `echo ok` → Publish Directory `.` → **Deploy Static Site**.

## Publicar no Netlify

- **Sem configurar nada:** entre em [app.netlify.com/drop](https://app.netlify.com/drop) com sua conta e arraste a
  pasta do site descompactada. O Netlify cria um site novo, com endereço próprio, sem mexer em outros sites.
- **Pelo GitHub:** no Netlify, *Add new site → Import an existing project*, escolha este repositório e a branch
  **`main-transmissor-fm`** em *Branch to deploy*. O site está na raiz; o `netlify.toml` já define o resto.
