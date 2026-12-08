/* =====================================================================
   RÁDIO FM · MEC 2 — roteiro de falas
   Carregado SOMENTE pelo modo apresentador (presenter.html): nada daqui
   aparece na projeção. É a fonte única do roteiro; os arquivos da pasta
   roteiro/ são gerados a partir dele com: node ferramentas/gerar-roteiro.js

   Divisão sugerida (fácil de trocar): mude os nomes em "responsaveis" e
   em cada "quem". As cores de cada integrante ficam em RF_CORES.

   Estrutura de cada slide (na mesma ordem e com o mesmo id de index.html):
     titulo        igual ao data-title do slide
     responsaveis  quem apresenta o slide
     topicos       nome de cada etapa do slide (vazio = slide sem etapas);
                   a etapa 0 é a visão geral, sem destaque
     falas         na ordem: { etapa, quem, rotulo, texto }
     encerramento  frase final e transição: { quem, texto }
     perguntas     respostas curtas, caso a turma pergunte: "Pergunta? Resposta."

   Orientações entre colchetes NÃO são faladas:
     [AGUARDAR A ANIMAÇÃO] [FAZER UMA PAUSA] [OLHAR PARA A TURMA]
     [APONTAR PARA O GRÁFICO] [APONTAR PARA A CADEIA] [APONTAR PARA O ESQUEMA]
     [APONTAR PARA A FOTO] [MOSTRAR A FOTO AMPLIADA]
   Fidelidade: tudo vem do relatório do projeto. Valores são do esquema
   (não medidos); frequência e tensão de teste não foram registradas; a
   transmissão não foi confirmada; hipóteses não são fatos.
   ===================================================================== */
window.RF_EQUIPE = ["Pedro Henrique", "Matheus Agabio", "Lucas Godoy", "Leonardo Henck"];
window.RF_CORES = { "Pedro Henrique": "#ffc94d", "Matheus Agabio": "#7dbcff", "Lucas Godoy": "#7ddc8a", "Leonardo Henck": "#ff8fc4" };

window.RF_NOTES = {
  capa: {
    titulo: "Capa",
    responsaveis: ["Pedro Henrique"],
    topicos: [],
    falas: [
      { etapa: 0, quem: "Pedro Henrique", rotulo: "Abertura",
        texto: "[AGUARDAR A ANIMAÇÃO] Olá, pessoal. Nós somos Pedro Henrique, Matheus Agabio, Lucas Godoy e Leonardo Henck, da turma MEC 2 do curso Técnico em Mecatrônica do IFSP. [OLHAR PARA A TURMA] O nosso projeto, da disciplina SIAN, é o Rádio FMI MEC 2: o desenvolvimento de um transmissor experimental de rádio FM." },
      { etapa: 0, quem: "Pedro Henrique", rotulo: "Roteiro da apresentação",
        texto: "Vamos mostrar a proposta e o funcionamento, o circuito, a montagem com os testes e, por fim, os resultados e o que aprendemos com eles." }
    ],
    encerramento: { quem: "Pedro Henrique", texto: "Para começar, o Matheus explica o projeto e como funciona a transmissão em FM." },
    perguntas: [
      "Por que “experimental”? Porque a proposta era montar o transmissor e observar na prática conceitos de eletrônica e radiofrequência; o funcionamento precisava ser confirmado nos testes.",
      "De onde veio o esquema? É o esquema de referência “Simple FM Transmitter”, fornecido para orientar o estudo e a montagem do circuito."
    ]
  },

  fm: {
    titulo: "Projeto e funcionamento",
    responsaveis: ["Matheus Agabio"],
    topicos: [],
    falas: [
      { etapa: 0, quem: "Matheus Agabio", rotulo: "A proposta",
        texto: "[AGUARDAR A ANIMAÇÃO] A proposta foi montar um transmissor de rádio FM usando componentes eletrônicos e um esquema de referência, o “Simple FM Transmitter”. O objetivo geral era montar o transmissor e observar, na prática, conceitos básicos de eletrônica e radiofrequência." },
      { etapa: 0, quem: "Matheus Agabio", rotulo: "Modulação em frequência",
        texto: "[APONTAR PARA O GRÁFICO] FM é modulação em frequência: a frequência da onda portadora varia de acordo com o som. No gráfico, a linha 1 é o áudio e a linha 2 é a portadora, com frequência constante. Na linha 3, quando o áudio sobe, os ciclos ficam mais próximos; quando desce, mais espaçados. A altura da onda não muda. [FAZER UMA PAUSA] O gráfico é didático e está fora de escala." },
      { etapa: 0, quem: "Matheus Agabio", rotulo: "A cadeia do sinal",
        texto: "[APONTAR PARA A CADEIA] Embaixo está o caminho previsto: o microfone capta o som e o transforma em sinal elétrico; o oscilador, com o transistor BC547, gera a portadora modulada; a antena irradia o sinal; e um rádio FM sintonizado na mesma frequência poderia recebê-lo. Esse é o funcionamento esperado: nos testes, a recepção não foi confirmada." }
    ],
    encerramento: { quem: "Matheus Agabio", texto: "Agora o Lucas mostra o esquema e como cada parte do circuito participa disso." },
    perguntas: [
      "Qual é a frequência do transmissor? Não se sabe: nenhum rádio captou o sinal, então não foi possível descobrir em que frequência o circuito estava operando.",
      "O gráfico mostra o sinal do nosso circuito? Não. É uma representação didática, fora de escala; nenhuma medição foi feita no circuito.",
      "O que é a portadora? É o sinal periódico gerado pelo oscilador; em FM, a frequência dela varia de acordo com o áudio."
    ]
  },

  esquema: {
    titulo: "O circuito",
    responsaveis: ["Lucas Godoy"],
    topicos: ["Entrada de áudio", "Polarização", "Oscilador", "Saída e alimentação"],
    falas: [
      { etapa: 0, quem: "Lucas Godoy", rotulo: "Abertura",
        texto: "[AGUARDAR A ANIMAÇÃO] Este é o esquema de referência que usamos, a imagem original, sem redesenho. [FAZER UMA PAUSA] Um aviso importante: os valores que vou citar são os indicados no esquema; nenhum deles foi medido na nossa montagem." },
      { etapa: 1, quem: "Lucas Godoy", rotulo: "Entrada de áudio",
        texto: "[APONTAR PARA O ESQUEMA] Bloco 1, a entrada de áudio: o microfone de eletreto, o resistor de 10 quilo-ohms que o polariza e o capacitor de 0,1 microfarad, que leva o áudio até a base do transistor." },
      { etapa: 2, quem: "Lucas Godoy", rotulo: "Polarização",
        texto: "Bloco 2, a polarização: o divisor de 27 e 10 quilo-ohms fixa a tensão da base, e o capacitor de 0,01 microfarad liga a base ao terra para a radiofrequência. O resistor de emissor aparece como 470 ohms no esquema, mas a tabela do relatório registra 4,7 quilo-ohms; o valor montado não foi medido." },
      { etapa: 3, quem: "Lucas Godoy", rotulo: "Oscilador",
        texto: "Bloco 3, o oscilador, o centro do circuito: a bobina de 4 espiras e as capacitâncias definem a frequência; o capacitor de 10 picofarads, entre coletor e emissor, realimenta o sinal; e o transistor mantém a oscilação. O áudio na base desloca essa frequência: é a modulação FM." },
      { etapa: 4, quem: "Lucas Godoy", rotulo: "Saída e alimentação",
        texto: "Bloco 4: a antena, ligada ao coletor, irradia o sinal, e o capacitor de 0,1 microfarad entre os trilhos estabiliza a alimentação. O esquema indica de 6 a 12 volts; a tensão usada nos testes não foi registrada." }
    ],
    encerramento: { quem: "Lucas Godoy", texto: "Com o circuito explicado, o Leonardo mostra como foi a montagem real e os testes." },
    perguntas: [
      "Vocês calcularam a frequência pela fórmula? Não. A relação f₀ = 1/(2π√LC) aparece só como princípio; nenhuma grandeza foi calculada nem medida no projeto.",
      "Qual é o valor certo do resistor de emissor? O esquema mostra 470 Ω e a tabela do relatório registra 4,7 kΩ. Como o resistor montado não foi medido, não dá para afirmar qual foi usado.",
      "Para que serve a bobina? É o elemento indutivo do circuito de radiofrequência: junto com os capacitores, participa da definição da frequência de oscilação.",
      "Qual a ordem dos terminais do BC547 no desenho? Da esquerda para a direita: emissor, base e coletor (E-B-C), com a face plana à frente."
    ]
  },

  montagem: {
    titulo: "Montagem e testes",
    responsaveis: ["Leonardo Henck"],
    topicos: ["Posicionamento e interligações", "Soldagem", "Caixa de acomodação", "Antena externa"],
    falas: [
      { etapa: 0, quem: "Leonardo Henck", rotulo: "Abertura",
        texto: "[AGUARDAR A ANIMAÇÃO] Esta é a nossa montagem real, acomodada na caixa. A cada avanço, a foto se aproxima do ponto de uma etapa." },
      { etapa: 1, quem: "Leonardo Henck", rotulo: "Posicionamento e interligações",
        texto: "[APONTAR PARA A FOTO] Primeiro, os componentes foram posicionados sobre uma placa de suporte, com o esquema em mãos, e ligados entre si." },
      { etapa: 2, quem: "Leonardo Henck", rotulo: "Soldagem",
        texto: "Depois, a soldagem: terminais e fios foram fixados por solda. Aqui também aparecem as bobinas, feitas com fio de cobre." },
      { etapa: 3, quem: "Leonardo Henck", rotulo: "Caixa de acomodação",
        texto: "Em seguida, a caixa, que acomoda a placa e os fios durante o manuseio. Na lateral, há a inscrição “Rádio-FM”." },
      { etapa: 4, quem: "Leonardo Henck", rotulo: "Antena externa",
        texto: "Por fim, a antena: ela foi ligada ao circuito e passada por um furo na tampa, ficando do lado de fora da caixa. [MOSTRAR A FOTO AMPLIADA]" },
      { etapa: 4, quem: "Leonardo Henck", rotulo: "Procedimento de teste",
        texto: "E o teste: depois da montagem, tentamos localizar o sinal em dez rádios FM da sala, buscando pela sintonia em cada aparelho. [FAZER UMA PAUSA] O que não foi registrado: a tensão de alimentação aplicada, a frequência gerada e medições elétricas." }
    ],
    encerramento: { quem: "Leonardo Henck", texto: "E agora, o resultado desses testes." },
    perguntas: [
      "Que rádios foram usados? Dez aparelhos de rádio FM disponíveis na sala.",
      "Como foi feita a busca pelo sinal? Por meio da sintonia de cada receptor.",
      "Usaram multímetro ou osciloscópio? O relatório não registra medições elétricas na montagem.",
      "Que fonte ou bateria foi usada? A tensão usada nos testes não foi registrada; o esquema indica de 6 a 12 V."
    ]
  },

  resultados: {
    titulo: "Resultados e conclusão",
    responsaveis: ["Leonardo Henck", "Pedro Henrique"],
    topicos: [],
    falas: [
      { etapa: 0, quem: "Leonardo Henck", rotulo: "Resultado",
        texto: "[AGUARDAR A ANIMAÇÃO] Agora, o resultado do nosso rádio. O circuito foi montado, com a placa, as soldas, a caixa e a antena, mas a transmissão de áudio não foi confirmada. [FAZER UMA PAUSA] Também não foi possível descobrir em que frequência ele estava operando, e a tensão usada nos testes não foi registrada." },
      { etapa: 0, quem: "Leonardo Henck", rotulo: "Causa e pontos a examinar",
        texto: "A causa não foi identificada. [APONTAR PARA A FOTO] O relatório lista o que examinar num diagnóstico posterior: as soldas e a continuidade das ligações, a posição dos terminais do transistor, os valores dos componentes, a tensão de alimentação, a bobina e, com instrumentos adequados, se o oscilador gera uma frequência dentro da faixa de FM. Os números na foto só mostram onde ficam essas peças: são hipóteses, nenhuma comprovada." },
      { etapa: 0, quem: "Pedro Henrique", rotulo: "Aprendizados",
        texto: "Mesmo sem a recepção, o projeto ensinou muito: ler um esquema, identificar componentes, soldar e montar o circuito. E mostrou que montar um circuito não garante, por si só, que ele funcione: é preciso testar cada etapa e fazer medições." },
      { etapa: 0, quem: "Pedro Henrique", rotulo: "Frase final",
        texto: "[OLHAR PARA A TURMA] Fica a nossa conclusão: na engenharia, o desenvolvimento não termina na montagem; é a validação experimental que permite confirmar o funcionamento de um sistema." }
    ],
    encerramento: { quem: "Pedro Henrique", texto: "E assim chegamos ao fim da nossa apresentação." },
    perguntas: [
      "Então o projeto não deu certo? A transmissão não foi confirmada. O relatório apresenta o resultado como foi obtido, sem atribuir a falha a um componente específico.",
      "Qual foi o problema? Não foi identificado. Os pontos da lista são hipóteses para um diagnóstico posterior; nenhum foi comprovado.",
      "O que fariam numa nova tentativa? Conferir as soldas e a continuidade das ligações, a posição dos terminais do transistor, os valores dos componentes e a tensão de alimentação; revisar a bobina; e verificar, com instrumentos adequados, se o oscilador gera uma frequência dentro da faixa de FM.",
      "Os números na foto mostram defeitos? Não. Indicam só onde ficam as soldas, o transistor, um dos componentes e a bobina."
    ]
  },

  fim: {
    titulo: "Fim",
    responsaveis: ["Pedro Henrique"],
    topicos: [],
    falas: [
      { etapa: 0, quem: "Pedro Henrique", rotulo: "Agradecimento",
        texto: "[AGUARDAR A ANIMAÇÃO] Muito obrigado pela atenção! [OLHAR PARA A TURMA] Agora, abrimos para as perguntas da turma." }
    ],
    /* perguntas mais prováveis, reunidas aqui para a hora das perguntas */
    perguntas: [
      "O rádio funcionou? A transmissão de áudio não foi confirmada, e a causa não foi identificada.",
      "Qual é a frequência do transmissor? Não foi identificada: não foi possível descobrir em que frequência o circuito estava operando.",
      "Qual foi o problema? Não foi identificado. Os pontos do slide 5 são hipóteses para um diagnóstico posterior; nenhum foi comprovado.",
      "O que fariam numa nova tentativa? Conferir as soldas e a continuidade das ligações, a posição dos terminais do transistor, os valores dos componentes e a tensão de alimentação; revisar a bobina; e verificar, com instrumentos adequados, se o oscilador gera uma frequência dentro da faixa de FM.",
      "Os valores dos componentes foram medidos? Não. Todos os valores citados são os do esquema de referência."
    ]
  }
};
