# Fala de Matheus Agabio — Rádio FMI MEC 2

> Gerado automaticamente de `apresentacao/js/notes.js`. Não edite à mão.

**Seu tempo de fala:** cerca de 01:17. As orientações entre colchetes não são faladas.

---

## Slide 2 · Projeto e funcionamento

*Você entra depois de Pedro Henrique: “Para começar, o Matheus explica o projeto e como funciona a transmissão em FM.”*

### A proposta (≈ 18 s)

*[AGUARDAR A ANIMAÇÃO]* A proposta foi montar um transmissor de rádio FM usando componentes eletrônicos e um esquema de referência, o “Simple FM Transmitter”. O objetivo geral era montar o transmissor e observar, na prática, conceitos básicos de eletrônica e radiofrequência.

### Modulação em frequência (≈ 30 s)

*[APONTAR PARA O GRÁFICO]* FM é modulação em frequência: a frequência da onda portadora varia de acordo com o som. No gráfico, a linha 1 é o áudio e a linha 2 é a portadora, com frequência constante. Na linha 3, quando o áudio sobe, os ciclos ficam mais próximos; quando desce, mais espaçados. A altura da onda não muda. *[FAZER UMA PAUSA]* O gráfico é didático e está fora de escala.

### A cadeia do sinal (≈ 23 s)

*[APONTAR PARA A CADEIA]* Embaixo está o caminho previsto: o microfone capta o som e o transforma em sinal elétrico; o oscilador, com o transistor BC547, gera a portadora modulada; a antena irradia o sinal; e um rádio FM sintonizado na mesma frequência poderia recebê-lo. Esse é o funcionamento esperado: nos testes, a recepção não foi confirmada.

### Encerramento e transição (≈ 6 s)

Agora o Lucas mostra o esquema e como cada parte do circuito participa disso.

*[PASSAR A PALAVRA: Lucas Godoy] Slide 3 (O circuito).*

**Se perguntarem:**

- **Qual é a frequência do transmissor?** Não se sabe: nenhum rádio captou o sinal, então não foi possível descobrir em que frequência o circuito estava operando.
- **O gráfico mostra o sinal do nosso circuito?** Não. É uma representação didática, fora de escala; nenhuma medição foi feita no circuito.
- **O que é a portadora?** É o sinal periódico gerado pelo oscilador; em FM, a frequência dela varia de acordo com o áudio.
