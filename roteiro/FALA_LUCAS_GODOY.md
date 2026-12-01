# Fala de Lucas Godoy — Rádio FMI MEC 2

> Gerado automaticamente de `apresentacao/js/notes.js`. Não edite à mão.

**Seu tempo de fala:** cerca de 01:39. As orientações entre colchetes não são faladas.

---

## Slide 3 · O circuito

*Você entra depois de Matheus Agabio: “Agora o Lucas mostra o esquema e como cada parte do circuito participa disso.”*

### Abertura (≈ 18 s)

*[AGUARDAR A ANIMAÇÃO]* Este é o esquema de referência que usamos, a imagem original, sem redesenho. *[FAZER UMA PAUSA]* Um aviso importante: os valores que vou citar são os indicados no esquema; nenhum deles foi medido na nossa montagem.

*[AVANÇAR → etapa 1: Entrada de áudio]*

### Etapa 1 · Entrada de áudio (≈ 15 s)

*[APONTAR PARA O ESQUEMA]* Bloco 1, a entrada de áudio: o microfone de eletreto, o resistor de 10 quilo-ohms que o polariza e o capacitor de 0,1 microfarad, que leva o áudio até a base do transistor.

*[AVANÇAR → etapa 2: Polarização]*

### Etapa 2 · Polarização (≈ 23 s)

Bloco 2, a polarização: o divisor de 27 e 10 quilo-ohms fixa a tensão da base, e o capacitor de 0,01 microfarad liga a base ao terra para a radiofrequência. O resistor de emissor aparece como 470 ohms no esquema, mas a tabela do relatório registra 4,7 quilo-ohms; o valor montado não foi medido.

*[AVANÇAR → etapa 3: Oscilador]*

### Etapa 3 · Oscilador (≈ 20 s)

Bloco 3, o oscilador, o centro do circuito: a bobina de 4 espiras e as capacitâncias definem a frequência; o capacitor de 10 picofarads, entre coletor e emissor, realimenta o sinal; e o transistor mantém a oscilação. O áudio na base desloca essa frequência: é a modulação FM.

*[AVANÇAR → etapa 4: Saída e alimentação]*

### Etapa 4 · Saída e alimentação (≈ 16 s)

Bloco 4: a antena, ligada ao coletor, irradia o sinal, e o capacitor de 0,1 microfarad entre os trilhos estabiliza a alimentação. O esquema indica de 6 a 12 volts; a tensão usada nos testes não foi registrada.

### Encerramento e transição (≈ 6 s)

Com o circuito explicado, o Leonardo mostra como foi a montagem real e os testes.

*[PASSAR A PALAVRA: Leonardo Henck] Slide 4 (Montagem e testes).*

**Se perguntarem:**

- **Vocês calcularam a frequência pela fórmula?** Não. A relação f₀ = 1/(2π√LC) aparece só como princípio; nenhuma grandeza foi calculada nem medida no projeto.
- **Qual é o valor certo do resistor de emissor?** O esquema mostra 470 Ω e a tabela do relatório registra 4,7 kΩ. Como o resistor montado não foi medido, não dá para afirmar qual foi usado.
- **Para que serve a bobina?** É o elemento indutivo do circuito de radiofrequência: junto com os capacitores, participa da definição da frequência de oscilação.
- **Qual a ordem dos terminais do BC547 no desenho?** Da esquerda para a direita: emissor, base e coletor (E-B-C), com a face plana à frente.
