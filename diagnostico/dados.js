/* Textos do funil B: Copy, 22/12/2026 (00-estrategia/revisoes_copy/TEXTOS_funil_B_quiz_7_perguntas_4_caminhos_2026-12-22_Copy.md). Mudou texto? Passa pela Copy. */
window.QUIZ = {
  abertura: {
    titulo: 'Por onde começar a ensinar dinheiro ao seu filho?',
    texto: '7 perguntas rápidas. No fim, você recebe o ponto de partida da sua família e uma missão de 3 passos para fazer hoje, na idade dele.',
    botao: 'Começar',
    linha: 'Leva cerca de 1 minuto. Não pedimos nome nem dados do seu filho.'
  },
  perguntas: [
    { id: 'idade', texto: 'Qual a idade do seu filho?', ajuda: 'Tem mais de um filho? Comece pelo que mais precisa agora.', opcoes: ['5 a 7 anos', '8 a 10 anos', '11 a 13 anos', '14 a 17 anos'] },
    { id: 'situacao', texto: 'O que mais acontece aí em casa?', opcoes: ['Pede coisas no mercado', 'Gasta tudo o que recebe', 'Quer comprar coisas nos jogos', 'Tem dificuldade de esperar', 'Não sabe planejar'] },
    { id: 'espera', texto: 'Quando ele quer muito alguma coisa, como lida com a espera?', opcoes: ['Ainda precisa da minha ajuda', 'Depende da situação', 'Geralmente consegue esperar'] },
    { id: 'recebe', texto: 'Ele já recebe dinheiro?', opcoes: ['Mesada ou semanada', 'Só presentes de vez em quando', 'Ainda não'] },
    { id: 'conversa', texto: 'Como vocês conversam sobre dinheiro?', opcoes: ['Quase nunca', 'Quando surge um pedido', 'Temos uma rotina'] },
    { id: 'adulto', texto: 'O que mais pesa para você na hora de ensinar?', opcoes: ['Não sei por onde começar', 'Tenho pouco tempo', 'Meu próprio dinheiro também está bagunçado', 'Não sei adaptar à idade dele'] },
    { id: 'objetivo', texto: 'O que você quer ensinar primeiro?', opcoes: ['Escolher e esperar', 'Guardar e planejar', 'Comprar com consciência, inclusive no digital', 'Ter autonomia'] }
  ],
  botaoFinal: 'Ver meu resultado',
  caminhoDoObjetivo: { 'Escolher e esperar': 'escolhas', 'Guardar e planejar': 'planejamento', 'Comprar com consciência, inclusive no digital': 'consumo', 'Ter autonomia': 'autonomia' },
  caminhos: {
    escolhas: { cod: 'C1', nome: 'Escolhas Conscientes',
      texto: 'Seu filho já quer coisas, e isso é ótimo: é com o querer que se aprende a escolher. O ponto de partida é mostrar que todo sim tem uma renúncia, sem sermão. Ele escolhe, e você pergunta por quê.',
      missao: { titulo: 'Uma escolha com propósito', passos: ['Aproveite uma compra que já ia acontecer, pequena e sem risco.', 'Antes de decidir, conversem: o que queremos? Quais são as opções? Do que abrimos mão em cada uma?', 'Alguns dias depois, perguntem um ao outro como se sentiram com a escolha. A missão está feita quando ele consegue explicar a decisão, tenha comprado ou não.'] },
      idade: { '5 a 7 anos': 'Use dois desejos concretos, como dois lanches ou dois brinquedos, e faça você a leitura das opções.', '8 a 10 anos': 'Use a regra das fichas: combine um valor antes de sair, e ele decide como usar.', '11 a 13 anos': 'Inclua uma compra no jogo ou on-line entre as opções.', '14 a 17 anos': 'Use uma compra maior que ele quer e compare com outro objetivo dele.' } },
    planejamento: { cod: 'C2', nome: 'Planejamento',
      texto: 'Seu filho já tem ou já pode ter um dinheiro dele. O ponto de partida é dar um destino a esse dinheiro: um objetivo que ele mesmo escolhe e que vê chegando.',
      missao: { titulo: 'O mapa de uma conquista', passos: ['Escolham juntos uma meta pequena e importante para ele.', 'Anotem o nome da meta, uma data possível e o primeiro passo, e criem um jeito de ver o progresso: um cofre transparente, um desenho para colorir na geladeira.', 'Depois de 7 dias, revisem: avançamos? Precisa mudar alguma coisa? A missão não depende de comprar, e sim de ele explicar a meta e os passos.'] },
      idade: { '5 a 7 anos': 'Uma meta próxima, de poucas semanas, com um desenho para colorir.', '8 a 10 anos': 'Divida o que ele recebe nos 4 potes (Agora, Reserva, Sonho e Compartilhar), e a meta vai para o Sonho.', '11 a 13 anos': 'Anotem quanto entra e quanto falta, e ele mesmo atualiza.', '14 a 17 anos': 'Junte uma meta curta e uma longa num orçamento simples.' } },
    consumo: { cod: 'C3', nome: 'Consumo Digital',
      texto: 'Para seu filho, o dinheiro na tela parece não acabar: cartão, Pix, compras no jogo. O ponto de partida é tornar visível o dinheiro invisível: cada compra sai de algum lugar.',
      missao: { titulo: 'O caminho do dinheiro invisível', passos: ['Inventem um extrato: entram R$ 50 de mesada e R$ 100 de presente, e depois sai uma compra de R$ 40. (São valores de exemplo.)', 'Antes de "confirmar" a compra, façam três perguntas: o destinatário está certo? É o que combinamos? Como vamos conferir depois?', 'Vejam juntos quanto sobrou e o que ainda dá para fazer com isso.'] },
      idade: { '5 a 7 anos': 'Use fichas em vez de extrato e mostre que, quando a ficha sai, ela não volta.', '8 a 10 anos': 'Mostre que Pix e débito usam dinheiro de verdade, da conta.', '11 a 13 anos': 'Inclua uma compra no jogo e uma mensagem pedindo transferência urgente: o que conferir antes?', '14 a 17 anos': 'Compare o saldo da conta com o que está livre para gastar e inclua uma assinatura mensal.' } },
    autonomia: { cod: 'C4', nome: 'Autonomia',
      texto: 'Seu filho está chegando na idade de decidir mais sozinho. O ponto de partida é ensaiar essas decisões agora, com você por perto, quando errar custa pouco.',
      missao: { titulo: 'O preço do agora', passos: ['Escolham uma compra imaginária que ele queira, com preço à vista e uma opção parcelada. Ele calcula o total de cada uma.', 'Mude o cenário: surge um gasto inesperado. A decisão ainda faz sentido? O que ficaria de fora se as parcelas continuassem?', 'Comparem três caminhos: comprar já, esperar para juntar ou mudar de objetivo. O aprendizado não é escolher sempre à vista, e sim explicar o custo de cada opção.'] },
      idade: { '5 a 7 anos': 'Troque o parcelado por "agora ou daqui a 2 semanas", com fichas.', '8 a 10 anos': 'Use parcelas sem juros e só somem o total, como o método indica para menores de 12.', '11 a 13 anos': 'Parcelas sem juros, e inclua o imprevisto.', '14 a 17 anos': 'Uma oferta de parcelamento real que ele encontrar, sem contratar nada, e o orçamento de um primeiro salário de mentira.' } }
  },
  linhaSituacao: {
    'Pede coisas no mercado': 'Pedido no mercado é a melhor sala de aula que existe: a escolha está ali, na frente dele.',
    'Gasta tudo o que recebe': 'Gastar tudo de uma vez não é falta de caráter, é falta de plano. É isso que se ensina.',
    'Quer comprar coisas nos jogos': 'A skin também é uma escolha de dinheiro. Dá para tratar como qualquer outra.',
    'Tem dificuldade de esperar': 'Esperar se treina, como qualquer outra coisa. Comece pequeno.',
    'Não sabe planejar': 'Planejar começa com uma meta que ele quer de verdade.'
  },
  notaFichas: 'Sem mesada? Use fichas, tampinhas ou papel. Funciona igual.',
  dicaAdulto: 'Dica para você: você não precisa estar com o dinheiro em ordem para ensinar. Uma missão para você esta semana: olhe uma oferta de parcelamento de verdade, sem contratar, e anote o custo total, o prazo e o que ela tiraria do seu mês. Esperar também é uma boa decisão.',
  oferta: {
    ligacao: 'Essa foi só uma. O Kit traz 52 missões prontas, uma por semana.',
    titulo: 'Kit Missão Dinheiro: 52 missões prontas, uma por semana. Você não precisa estudar nada.',
    entrega: '52 cartões de missão, calendário com selos, painel dos 4 potes, Mapa por idade e Cartilha dos pais. No Completo, também o livro e 42 respostas prontas.',
    preco: 'A partir de R$ 27,97 · pagamento único',
    botao: 'Quero o Kit',
    abaixo: 'Pix ou cartão · acesso na hora · 7 dias de garantia pela Hotmart',
    link: 'Ver os dois planos',
    rodape: 'Este resultado é uma orientação por idade, baseada no Método Missão Dinheiro. Não é teste psicológico nem avaliação do seu filho.'
  }
};
