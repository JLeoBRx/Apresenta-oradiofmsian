# Rádio FMI MEC 2 — Roteiro de falas

> Gerado automaticamente de `apresentacao/js/notes.js` por `node ferramentas/gerar-roteiro.js`. Não edite à mão.

**Tempo total estimado:** cerca de 7 minutos (06:50).

As orientações entre colchetes, como *[APONTAR PARA A FOTO]*, **não são faladas**.

## Divisão do grupo (sugestão)

| Slide | Título | Quem fala | Tempo |
| --- | --- | --- | --- |
| 1 | Capa | Pedro Henrique | 00:45 |
| 2 | Projeto e funcionamento | Matheus Agabio | 01:20 |
| 3 | O circuito | Lucas Godoy | 01:45 |
| 4 | Montagem e testes | Leonardo Henck | 01:15 |
| 5 | Resultados e conclusão | Leonardo Henck e Pedro Henrique | 01:30 |
| 6 | Fim | Pedro Henrique | 00:15 |

| Integrante | Tempo de fala |
| --- | --- |
| Pedro Henrique | 01:17 |
| Matheus Agabio | 01:17 |
| Lucas Godoy | 01:39 |
| Leonardo Henck | 02:02 |

---

## 1. Capa

**Quem fala:** Pedro Henrique · **Tempo estimado:** 00:45

### Abertura — Pedro Henrique (≈ 22 s)

*[AGUARDAR A ANIMAÇÃO]* Olá, pessoal. Nós somos Pedro Henrique, Matheus Agabio, Lucas Godoy e Leonardo Henck, da turma MEC 2 do curso Técnico em Mecatrônica do IFSP. *[OLHAR PARA A TURMA]* O nosso projeto, da disciplina SIAN, é o Rádio FMI MEC 2: o desenvolvimento de um transmissor experimental de rádio FM.

### Roteiro da apresentação — Pedro Henrique (≈ 10 s)

Vamos mostrar a proposta e o funcionamento, o circuito, a montagem com os testes e, por fim, os resultados e o que aprendemos com eles.

### Encerramento e transição — Pedro Henrique (≈ 6 s)

Para começar, o Matheus explica o projeto e como funciona a transmissão em FM.

*[PASSAR A PALAVRA: Matheus Agabio] Slide 2 (Projeto e funcionamento).*

**Se perguntarem:**

- **Por que “experimental”?** Porque a proposta era montar o transmissor e observar na prática conceitos de eletrônica e radiofrequência; o funcionamento precisava ser confirmado nos testes.
- **De onde veio o esquema?** É o esquema de referência “Simple FM Transmitter”, fornecido para orientar o estudo e a montagem do circuito.

---

## 2. Projeto e funcionamento

**Quem fala:** Matheus Agabio · **Tempo estimado:** 01:20

### A proposta — Matheus Agabio (≈ 18 s)

*[AGUARDAR A ANIMAÇÃO]* A proposta foi montar um transmissor de rádio FM usando componentes eletrônicos e um esquema de referência, o “Simple FM Transmitter”. O objetivo geral era montar o transmissor e observar, na prática, conceitos básicos de eletrônica e radiofrequência.

### Modulação em frequência — Matheus Agabio (≈ 30 s)

*[APONTAR PARA O GRÁFICO]* FM é modulação em frequência: a frequência da onda portadora varia de acordo com o som. No gráfico, a linha 1 é o áudio e a linha 2 é a portadora, com frequência constante. Na linha 3, quando o áudio sobe, os ciclos ficam mais próximos; quando desce, mais espaçados. A altura da onda não muda. *[FAZER UMA PAUSA]* O gráfico é didático e está fora de escala.

### A cadeia do sinal — Matheus Agabio (≈ 23 s)

*[APONTAR PARA A CADEIA]* Embaixo está o caminho previsto: o microfone capta o som e o transforma em sinal elétrico; o oscilador, com o transistor BC547, gera a portadora modulada; a antena irradia o sinal; e um rádio FM sintonizado na mesma frequência poderia recebê-lo. Esse é o funcionamento esperado: nos testes, a recepção não foi confirmada.

### Encerramento e transição — Matheus Agabio (≈ 6 s)

Agora o Lucas mostra o esquema e como cada parte do circuito participa disso.

*[PASSAR A PALAVRA: Lucas Godoy] Slide 3 (O circuito).*

**Se perguntarem:**

- **Qual é a frequência do transmissor?** Não se sabe: nenhum rádio captou o sinal, então não foi possível descobrir em que frequência o circuito estava operando.
- **O gráfico mostra o sinal do nosso circuito?** Não. É uma representação didática, fora de escala; nenhuma medição foi feita no circuito.
- **O que é a portadora?** É o sinal periódico gerado pelo oscilador; em FM, a frequência dela varia de acordo com o áudio.

---

## 3. O circuito

**Quem fala:** Lucas Godoy · **Tempo estimado:** 01:45

**Etapas (uma por avanço):** 1. Entrada de áudio · 2. Polarização · 3. Oscilador · 4. Saída e alimentação

### Abertura — Lucas Godoy (≈ 18 s)

*[AGUARDAR A ANIMAÇÃO]* Este é o esquema de referência que usamos, a imagem original, sem redesenho. *[FAZER UMA PAUSA]* Um aviso importante: os valores que vou citar são os indicados no esquema; nenhum deles foi medido na nossa montagem.

*[AVANÇAR → etapa 1: Entrada de áudio]*

### Etapa 1 · Entrada de áudio — Lucas Godoy (≈ 15 s)

*[APONTAR PARA O ESQUEMA]* Bloco 1, a entrada de áudio: o microfone de eletreto, o resistor de 10 quilo-ohms que o polariza e o capacitor de 0,1 microfarad, que leva o áudio até a base do transistor.

*[AVANÇAR → etapa 2: Polarização]*

### Etapa 2 · Polarização — Lucas Godoy (≈ 23 s)

Bloco 2, a polarização: o divisor de 27 e 10 quilo-ohms fixa a tensão da base, e o capacitor de 0,01 microfarad liga a base ao terra para a radiofrequência. O resistor de emissor aparece como 470 ohms no esquema, mas a tabela do relatório registra 4,7 quilo-ohms; o valor montado não foi medido.

*[AVANÇAR → etapa 3: Oscilador]*

### Etapa 3 · Oscilador — Lucas Godoy (≈ 20 s)

Bloco 3, o oscilador, o centro do circuito: a bobina de 4 espiras e as capacitâncias definem a frequência; o capacitor de 10 picofarads, entre coletor e emissor, realimenta o sinal; e o transistor mantém a oscilação. O áudio na base desloca essa frequência: é a modulação FM.

*[AVANÇAR → etapa 4: Saída e alimentação]*

### Etapa 4 · Saída e alimentação — Lucas Godoy (≈ 16 s)

Bloco 4: a antena, ligada ao coletor, irradia o sinal, e o capacitor de 0,1 microfarad entre os trilhos estabiliza a alimentação. O esquema indica de 6 a 12 volts; a tensão usada nos testes não foi registrada.

### Encerramento e transição — Lucas Godoy (≈ 6 s)

Com o circuito explicado, o Leonardo mostra como foi a montagem real e os testes.

*[PASSAR A PALAVRA: Leonardo Henck] Slide 4 (Montagem e testes).*

**Se perguntarem:**

- **Vocês calcularam a frequência pela fórmula?** Não. A relação f₀ = 1/(2π√LC) aparece só como princípio; nenhuma grandeza foi calculada nem medida no projeto.
- **Qual é o valor certo do resistor de emissor?** O esquema mostra 470 Ω e a tabela do relatório registra 4,7 kΩ. Como o resistor montado não foi medido, não dá para afirmar qual foi usado.
- **Para que serve a bobina?** É o elemento indutivo do circuito de radiofrequência: junto com os capacitores, participa da definição da frequência de oscilação.
- **Qual a ordem dos terminais do BC547 no desenho?** Da esquerda para a direita: emissor, base e coletor (E-B-C), com a face plana à frente.

---

## 4. Montagem e testes

**Quem fala:** Leonardo Henck · **Tempo estimado:** 01:15

**Etapas (uma por avanço):** 1. Posicionamento e interligações · 2. Soldagem · 3. Caixa de acomodação · 4. Antena externa

### Abertura — Leonardo Henck (≈ 11 s)

*[AGUARDAR A ANIMAÇÃO]* Esta é a nossa montagem real, acomodada na caixa. A cada avanço, a foto se aproxima do ponto de uma etapa.

*[AVANÇAR → etapa 1: Posicionamento e interligações]*

### Etapa 1 · Posicionamento e interligações — Leonardo Henck (≈ 9 s)

*[APONTAR PARA A FOTO]* Primeiro, os componentes foram posicionados sobre uma placa de suporte, com o esquema em mãos, e ligados entre si.

*[AVANÇAR → etapa 2: Soldagem]*

### Etapa 2 · Soldagem — Leonardo Henck (≈ 8 s)

Depois, a soldagem: terminais e fios foram fixados por solda. Aqui também aparecem as bobinas, feitas com fio de cobre.

*[AVANÇAR → etapa 3: Caixa de acomodação]*

### Etapa 3 · Caixa de acomodação — Leonardo Henck (≈ 8 s)

Em seguida, a caixa, que acomoda a placa e os fios durante o manuseio. Na lateral, há a inscrição “Rádio-FM”.

*[AVANÇAR → etapa 4: Antena externa]*

### Etapa 4 · Antena externa — Leonardo Henck (≈ 13 s)

Por fim, a antena: ela foi ligada ao circuito e passada por um furo na tampa, ficando do lado de fora da caixa. *[MOSTRAR A FOTO AMPLIADA]*

### Etapa 4 · Procedimento de teste — Leonardo Henck (≈ 18 s)

E o teste: depois da montagem, tentamos localizar o sinal em dez rádios FM da sala, buscando pela sintonia em cada aparelho. *[FAZER UMA PAUSA]* O que não foi registrado: a tensão de alimentação aplicada, a frequência gerada e medições elétricas.

### Encerramento e transição — Leonardo Henck (≈ 3 s)

E agora, o resultado desses testes.

*Avançar para o slide 5 (Resultados e conclusão). Continua: Leonardo Henck.*

**Se perguntarem:**

- **Que rádios foram usados?** Dez aparelhos de rádio FM disponíveis na sala.
- **Como foi feita a busca pelo sinal?** Por meio da sintonia de cada receptor.
- **Usaram multímetro ou osciloscópio?** O relatório não registra medições elétricas na montagem.
- **Que fonte ou bateria foi usada?** A tensão usada nos testes não foi registrada; o esquema indica de 6 a 12 V.

---

## 5. Resultados e conclusão

**Quem fala:** Leonardo Henck e Pedro Henrique · **Tempo estimado:** 01:30

### Resultado — Leonardo Henck (≈ 24 s)

*[AGUARDAR A ANIMAÇÃO]* Agora, o resultado do nosso rádio. O circuito foi montado, com a placa, as soldas, a caixa e a antena, mas a transmissão de áudio não foi confirmada. *[FAZER UMA PAUSA]* Também não foi possível descobrir em que frequência ele estava operando, e a tensão usada nos testes não foi registrada.

### Causa e pontos a examinar — Leonardo Henck (≈ 29 s)

A causa não foi identificada. *[APONTAR PARA A FOTO]* O relatório lista o que examinar num diagnóstico posterior: as soldas e a continuidade das ligações, a posição dos terminais do transistor, os valores dos componentes, a tensão de alimentação, a bobina e, com instrumentos adequados, se o oscilador gera uma frequência dentro da faixa de FM. Os números na foto só mostram onde ficam essas peças: são hipóteses, nenhuma comprovada.

*[PASSAR A PALAVRA: Pedro Henrique]*

### Aprendizados — Pedro Henrique (≈ 17 s)

Mesmo sem a recepção, o projeto ensinou muito: ler um esquema, identificar componentes, soldar e montar o circuito. E mostrou que montar um circuito não garante, por si só, que ele funcione: é preciso testar cada etapa e fazer medições.

### Frase final — Pedro Henrique (≈ 11 s)

*[OLHAR PARA A TURMA]* Fica a nossa conclusão: na engenharia, o desenvolvimento não termina na montagem; é a validação experimental que permite confirmar o funcionamento de um sistema.

### Encerramento e transição — Pedro Henrique (≈ 3 s)

E assim chegamos ao fim da nossa apresentação.

*Avançar para o slide 6 (Fim). Continua: Pedro Henrique.*

**Se perguntarem:**

- **Então o projeto não deu certo?** A transmissão não foi confirmada. O relatório apresenta o resultado como foi obtido, sem atribuir a falha a um componente específico.
- **Qual foi o problema?** Não foi identificado. Os pontos da lista são hipóteses para um diagnóstico posterior; nenhum foi comprovado.
- **O que fariam numa nova tentativa?** Conferir as soldas e a continuidade das ligações, a posição dos terminais do transistor, os valores dos componentes e a tensão de alimentação; revisar a bobina; e verificar, com instrumentos adequados, se o oscilador gera uma frequência dentro da faixa de FM.
- **Os números na foto mostram defeitos?** Não. Indicam só onde ficam as soldas, o transistor, um dos componentes e a bobina.

---

## 6. Fim

**Quem fala:** Pedro Henrique · **Tempo estimado:** 00:15

### Agradecimento — Pedro Henrique (≈ 8 s)

*[AGUARDAR A ANIMAÇÃO]* Muito obrigado pela atenção! *[OLHAR PARA A TURMA]* Agora, abrimos para as perguntas da turma.

**Se perguntarem:**

- **O rádio funcionou?** A transmissão de áudio não foi confirmada, e a causa não foi identificada.
- **Qual é a frequência do transmissor?** Não foi identificada: não foi possível descobrir em que frequência o circuito estava operando.
- **Qual foi o problema?** Não foi identificado. Os pontos do slide 5 são hipóteses para um diagnóstico posterior; nenhum foi comprovado.
- **O que fariam numa nova tentativa?** Conferir as soldas e a continuidade das ligações, a posição dos terminais do transistor, os valores dos componentes e a tensão de alimentação; revisar a bobina; e verificar, com instrumentos adequados, se o oscilador gera uma frequência dentro da faixa de FM.
- **Os valores dos componentes foram medidos?** Não. Todos os valores citados são os do esquema de referência.
