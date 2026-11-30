/* Conteúdo base do guia: viagem, roteiro, reservas, comida e compras.
 * Importante: nenhum texto aqui pode conter aspas duplas retas (use ‘ ’ ou “ ”).
 */
(function () {
  const FT = (window.FT = window.FT || {});

  FT.TRIP = {
    start: "2026-12-02",
    end: "2026-12-12",
    arrive: { code: "MIA", city: "Miami", date: "2026-12-03", time: "04:55" },
    depart: { code: "MCO", city: "Orlando", date: "2026-12-12", time: "18:15" },
    travelers: 2,
    budget: 6500,
    foodPerDay: 110,
    iphones: 2600,
    quota: 1000,
    customsRate: 0.5,
    weather: [
      { name: "Miami", lat: 25.7907, lon: -80.13, from: "2026-12-03", to: "2026-12-03" },
      { name: "Lauderdale-by-the-Sea", lat: 26.192, lon: -80.0964, from: "2026-12-04", to: "2026-12-05" },
      { name: "Kissimmee", lat: 28.292, lon: -81.4076, from: "2026-12-06", to: "2026-12-12" }
    ]
  };

  FT.FIRST_DAY = 2;

  FT.LEGS = {
    ida: { name: "Ida" },
    miami: { name: "Miami e Lauderdale" },
    estrada: { name: "Estrada" },
    orlando: { name: "Orlando e Kissimmee" },
    volta: { name: "Volta" }
  };

  /* Carteira: uma para cada pessoa, com saldo próprio e envelopes em dólar. */
  FT.WALLET_PEOPLE = [
    { id: "leo", name: "Leonardo", cash: 3000, wise: 2300, env: { celulares: 2400, comida: 1000, carro: 300, margem: 400, compras: 1200 } },
    { id: "camily", name: "Camily", free: true, cash: 0, wise: 1370 }
  ]; // free: saldo livre, sem dividir em envelopes
  FT.ENV_GROUPS = [{ id: "viagem", name: "Gastos da viagem" }, { id: "pessoal", name: "Pessoal" }];
  FT.ENVELOPES = [
    { id: "celulares", name: "Celular", group: "viagem", plan: 1200 },
    { id: "comida", name: "Comida", group: "viagem", plan: 500 },
    { id: "carro", name: "Estacionamento e combustível", group: "viagem", plan: 150 },
    { id: "margem", name: "Margem e imprevistos", group: "viagem", plan: 200 },
    { id: "compras", name: "Roupas e compras pessoais", group: "pessoal", plan: 1200 }
  ];
  FT.PAY_METHODS = [
    { id: "wise", name: "Cartão da Wise", short: "Wise" },
    { id: "dinheiro", name: "Dinheiro", short: "Dinheiro" },
    { id: "cartao", name: "Cartão brasileiro", short: "Cartão brasileiro" }
  ];
  FT.WALLET_START = { cash: 1500, wise: 1750 };

  FT.EXPENSE_CATS = ["Alimentação", "Roupas", "Eletrônicos", "Transporte", "Parques", "Outros"];
  FT.CUSTOMS_CATS = ["Roupas", "Eletrônicos"];

  FT.DAYS_DEFAULT = [
    { date: "02", dow: "QUA", leg: "ida", title: "Embarque: Curitiba → Rio → Miami", where: "CWB → GIG → MIA",
      desc: "Voo da Gol de Curitiba às 18h05, chegada ao Rio às 19h30, conexão de 2h45 no Galeão e voo AA 964 às 22h15. Pouso em Miami às 04h55 do dia 3.",
      tags: ["Voo", "Conexão", "Noite a bordo"], tip: "No balcão em Curitiba, peça as malas etiquetadas até Miami (MIA) e os dois cartões de embarque. Confira a etiqueta antes de sair do balcão." },
    { date: "03", dow: "QUI", leg: "miami", title: "Chegada a Miami e iPhone", where: "MIA → Apple Lincoln Road → hotel em Miami",
      desc: "Pouso em Miami às 04h55, imigração, retirada do carro de 1 dia, compra e configuração do iPhone, passeio leve na Lincoln Road e descanso.",
      tags: ["Chegada", "Apple", "Descanso"], tip: "Dia de chegada: priorize carro, iPhone e hotel. O carro de 1 dia precisa voltar ao MIA no dia 4, na mesma hora da retirada ou antes." },
    { date: "04", dow: "SEX", leg: "miami", title: "South Beach e troca de carro", where: "Hotel → MIA → Miami Beach → Lauderdale-by-the-Sea",
      desc: "Manhã tranquila, devolução do carro de 1 dia e retirada do Mustang no MIA, tarde em South Beach e chegada ao hotel em Lauderdale-by-the-Sea.",
      tags: ["Carro", "Praia", "Passeio"], tip: "Devolva o carro de 1 dia antes do horário limite de 24 horas e pegue o Mustang no mesmo centro de locação do MIA." },
    { date: "05", dow: "SÁB", leg: "miami", title: "Little Havana, Wynwood e Brickell", where: "Miami",
      desc: "Cultura cubana pela manhã, arte urbana à tarde e Brickell e Biscayne Bay no fim do dia.",
      tags: ["Passeio", "Arte", "Gastronomia"], tip: "A semana da Art Basel costuma trazer eventos e trânsito extra em Miami: saia cedo." },
    { date: "06", dow: "DOM", leg: "estrada", title: "Descanso, Sawgrass e estrada para Orlando", where: "Lauderdale-by-the-Sea → Sawgrass Mills → Kissimmee",
      desc: "Manhã leve, compras de oportunidade no Sawgrass e estrada para o Ramada em Kissimmee.",
      tags: ["Outlet", "Estrada"], tip: "É domingo: o Chick-fil-A fecha. Faça o mercado para os parques no caminho do hotel." },
    { date: "07", dow: "SEG", leg: "orlando", title: "Magic Kingdom", where: "Walt Disney World",
      desc: "Dia inteiro no parque: atrações concorridas cedo, atrações clássicas à tarde e show ou ambiente noturno.",
      tags: ["Disney", "Dia inteiro"], tip: "As primeiras horas depois da abertura costumam ter as menores filas." },
    { date: "08", dow: "TER", leg: "orlando", title: "Descanso e Disney Springs", where: "Kissimmee → Disney Springs",
      desc: "Manhã livre para descansar depois do Magic Kingdom e passeio à tarde e à noite por lojas, decoração e restaurantes no Disney Springs.",
      tags: ["Descanso", "Passeio"], tip: "Depois de um dia inteiro de parque, aproveite a manhã sem pressa e deixe as compras para a tarde." },
    { date: "09", dow: "QUA", leg: "orlando", title: "Universal: Islands of Adventure e Studios", where: "Universal Orlando Resort",
      desc: "Dia inteiro com ingresso Park-to-Park: Islands of Adventure de manhã, com Hagrid’s, VelociCoaster e Forbidden Journey, e Hogwarts Express até o Universal Studios Florida para a tarde e a noite.",
      tags: ["Universal", "Park-to-Park", "Dia inteiro"], tip: "Comecem pelo Islands of Adventure, onde estão as maiores filas, e usem o Hogwarts Express só depois do meio-dia." },
    { date: "10", dow: "QUI", leg: "orlando", title: "Vineland Outlets e noite livre", where: "Vineland Premium Outlets → Kissimmee",
      desc: "Compras no Vineland Premium Outlets, descanso no hotel e jantar tranquilo à noite.",
      tags: ["Compras", "Descanso"], tip: "No dia seguinte tem mais outlet e as malas: não gaste toda a energia hoje." },
    { date: "11", dow: "SEX", leg: "orlando", title: "International Premium Outlets e malas", where: "Orlando",
      desc: "Completar roupas, tênis e acessórios, voltar cedo ao hotel e organizar as malas.",
      tags: ["Compras", "Organização"], tip: "Compre só o que falta na lista. A última passada serve para fechar, não para recomeçar." },
    { date: "12", dow: "SÁB", leg: "volta", title: "Retorno ao Brasil", where: "Kissimmee → MCO",
      desc: "Café, check-out, abastecimento e devolução do Mustang. Voo às 18h15; planejar chegada ao aeroporto por volta das 15h.",
      tags: ["Check-out", "Aeroporto"], tip: "Com voo às 18h15, a meta é estar no MCO às 15h." }
  ];

  /* Cada bloco: [horário, título, descrição, local opcional para abrir no mapa] */
  FT.PLANS_DEFAULT = [
    { schedule: [
        ["15:00", "Sair para o aeroporto de Curitiba (CWB)", "Passaportes com visto, cartões, celulares carregados e malas pesadas. O balcão fecha antes do voo: chegue com folga.", "Aeroporto Internacional Afonso Pena Curitiba"],
        ["16:00", "Check-in e despacho no balcão", "Peça as malas etiquetadas até Miami (MIA) e os cartões de embarque dos dois voos. Guarde os comprovantes de bagagem."],
        ["18:05", "Voo Curitiba → Rio de Janeiro (Gol, AA 7732)", "Chegada ao Galeão (GIG) às 19h30."],
        ["19:30", "Conexão no Galeão", "2h45 até o próximo voo. Vá direto para o embarque internacional: controle de passaportes e raio X. Coma algo antes de embarcar.", "Aeroporto Internacional do Galeão Rio de Janeiro"],
        ["21:30", "Embarque do AA 964", "Portão do voo para Miami. Premium Economy embarca no Grupo 4."],
        ["22:15", "Voo Rio → Miami (AA 964)", "8h40 de voo, com jantar e café da manhã. Durma o que puder: o pouso é às 04h55."]
      ],
      alternatives: [
        ["Se o voo da Gol atrasar", "Avise a tripulação ou o balcão da American no Rio assim que pousar. Os dois voos estão no mesmo bilhete: se perder a conexão, a companhia precisa reacomodar vocês."],
        ["Se as malas não forem etiquetadas até Miami", "Retire-as na esteira do Galeão e despache de novo no balcão da American. Conte com esse tempo dentro das 2h45."],
        ["Para dormir no voo", "Máscara, tampões de ouvido, casaco leve e meia. Ajuste o relógio para o horário da Flórida ao embarcar."]
      ] },

    { schedule: [
        ["04:55", "Chegada ao MIA", "Pouso do AA 964. Imigração, bagagem e procedimentos de entrada.", "Miami International Airport"],
        ["06:30", "Retirar o carro de 1 dia", "Filme a carroceria em 360°, rodas, vidros, interior, painel, combustível e quilometragem. Confira o horário de devolução de amanhã e pergunte sobre pedágios.", "MIA Rental Car Center"],
        ["10:00", "Apple Lincoln Road", "Confirmar estoque, preço final e regras de trade-in. Transferir fotos, WhatsApp, contatos, bancos e autenticação antes de apagar ou entregar o aparelho antigo.", "Apple Lincoln Road Miami Beach"],
        ["12:30", "Lincoln Road e almoço", "Passeio a pé e almoço leve, sem comprometer o descanso depois do voo.", "Lincoln Road Mall Miami Beach"],
        ["15:00", "Hotel e descanso", "Check-in no hotel da noite de 03/12 (preencha o nome em Reservas), jantar perto e dormir cedo."]
      ],
      alternatives: [
        ["Se o voo atrasar", "Priorize carro e hotel. A Apple pode ficar para o dia 4 ou outro dia, conforme o estoque."],
        ["Se o iPhone não estiver disponível", "Não compre uma configuração diferente por impulso. Verifique outra Apple Store, como Brickell City Centre ou Florida Mall, conforme rota e estoque."],
        ["Se chegar muito cedo", "O quarto costuma liberar à tarde: peça para guardar as malas e aproveite a Lincoln Road e a praia antes do check-in."],
        ["O que comprar para a viagem", "Capa e película para o aparelho; água e lanches básicos podem ficar para o mercado do dia 06."]
      ] },

    { schedule: [
        ["08:00–09:30", "Café da manhã sem pressa", "Descanse depois da chegada e arrume as malas."],
        ["09:30–11:00", "MIA: devolver o carro de 1 dia e pegar o Mustang", "Devolva antes do horário limite de 24 horas. Filme o Mustang em 360°, confira combustível e quilometragem e pergunte sobre pedágios.", "MIA Rental Car Center"],
        ["11:30–14:00", "South Beach e almoço", "Ocean Drive, Art Déco e praia. Estacione com atenção ao tempo permitido e ao pagamento.", "Ocean Drive South Beach Miami"],
        ["14:00–16:00", "Praia ou passeio livre", "Se estiver cansado, escolha só um trecho da praia."],
        ["16:00–18:00", "Dirigir para Lauderdale-by-the-Sea", "Check-in no hotel, praia e pôr do sol se houver energia.", "Lauderdale-by-the-Sea Florida"],
        ["19:30", "Jantar e descanso", "Restaurantes a pé no centrinho de Lauderdale-by-the-Sea."]
      ],
      alternatives: [
        ["Se sobrar energia", "Em vez de South Beach, escolha Coral Gables (Miracle Mile e Venetian Pool) ou Key Biscayne, que ficam perto do MIA."],
        ["Se chover", "Priorize lojas e museus cobertos e deixe a praia para outro dia."],
        ["Estacionamento", "Em Miami Beach o estacionamento é caro e as regras mudam por rua: use garagens públicas e confira o app de pagamento."]
      ] },

    { schedule: [
        ["08:00", "Café da manhã", "Saia com água, carregador e calçado confortável."],
        ["09:30", "Saída do hotel", "Use navegação atualizada para o trajeto e o estacionamento."],
        ["10:15–12:30", "Little Havana", "Calle Ocho, Domino Park, cafeterias e lojas. Observe os horários das atrações específicas.", "Domino Park Little Havana Miami"],
        ["12:00–13:00", "Almoço cubano", "Escolha uma cafeteria ou restaurante na região; evite atravessar a cidade só para uma refeição."],
        ["13:30–15:30", "Wynwood", "Murais, Wynwood Walls se interessar, lojas e cafés.", "Wynwood Walls Miami"],
        ["16:00–18:30", "Brickell e Downtown/Bayfront", "Brickell City Centre, passeio pela baía e fotos no fim da tarde.", "Brickell City Centre Miami"],
        ["18:30–20:00", "Jantar em Brickell", "Opção para encerrar o dia antes de voltar."],
        ["20:00–21:00", "Retorno ao hotel", "Se estiver cansado, corte Brickell e volte mais cedo."]
      ],
      alternatives: [
        ["Dia de chuva", "Priorize cafés, lojas e áreas cobertas; reduza o tempo em Wynwood e na orla."],
        ["Versão econômica", "Passeios de rua e murais, refeições rápidas e evitar ingressos ou atrações extras."],
        ["Art Basel", "A semana pode gerar eventos e trânsito adicionais; só encaixe um evento específico se confirmar ingresso, horário e localização."]
      ] },

    { schedule: [
        ["08:30–09:30", "Café e descanso", "Manhã propositalmente leve antes da estrada."],
        ["09:30–10:30", "Praia ou piscina e check-out", "Confira o quarto, os carregadores e as compras antes de sair."],
        ["11:00–15:00", "Sawgrass Mills", "Primeira rodada: procure peças-chave e ofertas excepcionais, sem tentar comprar o guarda-roupa inteiro.", "Sawgrass Mills Sunrise Florida"],
        ["15:00", "Saída para Kissimmee", "Ajuste pelo trânsito; use a rota sugerida pelo GPS no dia."],
        ["15:00–19:00", "Estrada e parada curta", "A Florida’s Turnpike é a referência; pare para banheiro, combustível e café se necessário."],
        ["19:00–21:00", "Check-in no Ramada e jantar", "Organize café da manhã, água e lanches para os parques. Prepare a mochila do Magic Kingdom.", "Ramada Kissimmee Florida"],
        ["21:30", "Dormir", "A prioridade é recuperar energia."]
      ],
      alternatives: [
        ["Se o outlet atrasar", "Saia até as 15h no máximo; se estiver muito cansado ou o trânsito estiver ruim, reduza as compras e priorize a chegada segura."],
        ["Mercado para os parques", "Água, frutas resistentes, barras de cereal, crackers, castanhas se não houver alergias, sanduíches simples, lenços, protetor solar e sacos para lixo. Verifique as regras atuais de entrada dos parques."],
        ["Domingo", "O Chick-fil-A fecha aos domingos e alguns estabelecimentos têm horário reduzido: confirme antes de ir."],
        ["Se não quiser Sawgrass", "Vá direto para Kissimmee e faça supermercado perto do hotel. É a opção com mais descanso."]
      ] },

    { schedule: [
        ["06:30", "Acordar e preparar a mochila", "Tênis já amaciado, power bank carregado, documento, ingressos no app, protetor solar e capa de chuva leve."],
        ["07:00", "Café da manhã", "Coma antes de sair e leve lanches permitidos."],
        ["07:15", "Sair para o Walt Disney World", "Considere trânsito, estacionamento, tram e segurança; confira o horário oficial perto da data.", "Magic Kingdom Park Walt Disney World"],
        ["Abertura–12:00", "Atrações de alta demanda", "Priorize conforme interesse e filas: TRON, Seven Dwarfs Mine Train, Tiana’s Bayou Adventure, Space Mountain, Big Thunder Mountain, Jungle Cruise e Peter Pan’s Flight. A ordem depende de filas e disponibilidade."],
        ["12:00–13:00", "Almoço", "Faça pausa fora do pico se possível; hidrate-se."],
        ["13:00–17:00", "Atrações clássicas", "Pirates of the Caribbean, Haunted Mansion, Buzz Lightyear e o que ficou pendente."],
        ["17:00–18:00", "Main Street e castelo", "Reserve tempo para fotos, lojas e iluminação."],
        ["18:00", "Jantar", "Escolha algo com localização conveniente para não cruzar o parque."],
        ["Noite", "Shows, iluminação e últimas atrações", "Não trate horários como garantidos: confira o calendário e a programação oficial para 07/12."]
      ],
      alternatives: [
        ["Lightning Lane", "Compare preço, disponibilidade e atrações incluídas no app. A compra costuma abrir poucos dias antes (em 2024, três dias para quem não está em hotel Disney). Se comprar, escolha de acordo com as prioridades de vocês."],
        ["Chuva", "Use atrações internas e shows; proteja celular e power bank. Algumas atrações externas podem parar temporariamente."],
        ["Cansaço", "Corte atrações secundárias, faça uma pausa sentada e preserve o espetáculo noturno se for prioridade."],
        ["O que levar", "Garrafa reutilizável, snacks permitidos, poncho leve, protetor solar, power bank, cabo curto, curativos e uma muda leve de camiseta."]
      ] },

    { schedule: [
        ["08:30–10:00", "Café da manhã sem pressa", "Depois do Magic Kingdom, aproveite para descansar os pés."],
        ["10:00–13:00", "Descanso, piscina ou mercado", "Faça o mercado do dia seguinte e organize as fotos do parque.", "Walmart Supercenter Kissimmee"],
        ["13:00–14:00", "Almoço", "Algo simples perto do hotel."],
        ["15:00–18:00", "Disney Springs", "Lojas Disney, LEGO, decoração de Natal, passeio e fotos; não exige ingresso de parque.", "Disney Springs Lake Buena Vista"],
        ["18:00–20:30", "Jantar", "Escolha um restaurante no próprio Disney Springs ou volte para comer perto do hotel."],
        ["20:30–21:30", "Retorno ao hotel", "Carregue os celulares e confira o plano do dia 9 na Universal."]
      ],
      alternatives: [
        ["Se preferirem outro programa", "Troque o Disney Springs por um dia de piscina e descanso no hotel; no dia 9 vocês têm um parque grande pela frente."],
        ["Se chover", "O Disney Springs tem várias lojas cobertas; se a chuva apertar, fiquem no hotel e deixem o passeio para a noite."],
        ["Compras em Disney Springs", "Defina um limite para lembranças; os outlets dos dias 10 e 11 são melhores para roupas e tênis."]
      ] },

    { schedule: [
        ["06:30–07:00", "Acordar e café", "Confira ingresso, aplicativo, bateria, previsão e horário de abertura."],
        ["07:30", "Saída para a Universal Orlando", "Chegue com margem para estacionamento, segurança e caminhada até a entrada do Islands of Adventure.", "Universal Islands of Adventure"],
        ["Abertura–12:00", "Islands of Adventure: as filas grandes primeiro", "Hagrid’s Magical Creatures Motorbike Adventure, Jurassic World VelociCoaster e Harry Potter and the Forbidden Journey, nessa ordem, conforme as filas ao vivo.", "Universal Islands of Adventure"],
        ["12:00–13:00", "Almoço em Hogsmeade ou Marvel Super Hero Island", "Almocem antes de trocar de parque, para chegar ao Studios com energia."],
        ["13:00–13:30", "Hogwarts Express até o Universal Studios Florida", "Embarque na estação de Hogsmeade; só funciona com o ingresso Park-to-Park.", "Universal Studios Florida"],
        ["13:30–18:00", "Universal Studios Florida: Diagon Alley e atrações", "Escape from Gringotts, Revenge of the Mummy, Transformers, MEN IN BLACK e Minion Mayhem, conforme filas e operação."],
        ["18:00–fechamento", "Últimas atrações e lojas", "Consulte o horário oficial dos dois parques; não assuma fechamento às 20h."],
        ["Depois do parque", "Jantar e hotel", "Se estiverem exaustos, refeição rápida no caminho e descanso."]
      ],
      alternatives: [
        ["Hogwarts Express", "Exige ingresso Park-to-Park e funciona nos dois sentidos. Se a manhã no Islands of Adventure render menos que o previsto, façam o Studios com menos paradas e deixem as lojas para o fim."],
        ["Express Pass", "Compare o custo para a data e quais atrações aceita. Ele não garante acesso a todas as atrações."],
        ["Se as filas estiverem enormes", "Escolha de quatro a seis atrações prioritárias, use o app oficial para filas e horários e não atravesse o parque repetidamente."],
        ["O que levar", "Água, snacks permitidos, power bank, poncho, protetor solar e uma bolsa pequena; confira as regras de armários e itens proibidos."]
      ] },

    { schedule: [
        ["09:00", "Café da manhã", "Confira o horário do outlet e leve uma lista do que falta comprar."],
        ["10:00–15:00", "Orlando Vineland Premium Outlets", "Foco em roupas principais, marcas e calçados. Compare o preço final e os tamanhos.", "Orlando Vineland Premium Outlets"],
        ["15:00–16:30", "Voltar ao hotel e descansar", "Banho, lanche e carregar o celular."],
        ["17:00–19:00", "Tempo livre", "Piscina, mercado ou uma volta perto do hotel."],
        ["19:00–21:00", "Jantar", "Escolha um restaurante perto do hotel para encerrar o dia sem pressa."]
      ],
      alternatives: [
        ["Se estiverem cansados", "Reduza o outlet para duas ou três horas e passe a tarde descansando."],
        ["Se sobrar energia", "Um passeio curto no Disney Springs ou em Celebration, sem ingresso de parque."],
        ["Compras do outlet", "Faça uma lista por pessoa, prove as peças e guarde os recibos; não comprometa o orçamento reservado para alimentação e para a volta."]
      ] },

    { schedule: [
        ["08:30–09:00", "Café da manhã", "Confira o espaço nas malas e os itens que faltam."],
        ["10:00–12:30", "International Premium Outlets", "Camisetas, polos, camisas, shorts, calças, jeans e moletons.", "Orlando International Premium Outlets"],
        ["12:30–13:30", "Almoço", "Pausa no próprio outlet ou nas proximidades."],
        ["13:30–16:00", "Tênis e calçados", "Compare Nike, Adidas, New Balance, Vans, Skechers e Timberland; confira numeração e política de troca."],
        ["16:00–17:00", "Acessórios e malas", "Cintos, carteira, boné, mochila, óculos e mala extra somente se necessário."],
        ["17:00–18:00", "Última passada", "Compre apenas o que faltou na lista."],
        ["18:30–20:00", "Hotel e organização", "Conferir todos os itens, separar recibos e distribuir o peso nas malas."],
        ["20:00", "Última noite", "Jantar, Disney Springs se houver energia, ou descanso."]
      ],
      alternatives: [
        ["Se já compraram tudo", "Cancele a última passada e use o tempo para descansar ou jantar com calma."],
        ["Se o orçamento apertar", "Priorize peças versáteis, básicos e itens que já estavam na lista. Evite comprar apenas porque está barato."],
        ["Checklist das compras", "Verifique tamanho, defeitos, recibo, política de troca, espaço na mala e limite de bagagem."]
      ] },

    { schedule: [
        ["Manhã", "Café e check-out", "Conferir passaportes, carteira, celulares, carregadores, compras e itens do cofre."],
        ["Até 13:30–14:00", "Saída de Kissimmee", "Para voo às 18h15, esta é uma referência conservadora para chegar ao MCO por volta das 15h; confirme a recomendação da companhia e as condições do trânsito."],
        ["Antes de devolver o carro", "Abastecer e registrar", "Confira a política de combustível, guarde o recibo e fotografe o carro na entrega.", "gas station near Orlando International Airport"],
        ["Por volta de 15:00", "Chegada planejada ao MCO", "Devolução do veículo, deslocamento ao terminal, despacho e segurança.", "Orlando International Airport"],
        ["18:15", "Voo de retorno", "Confirme terminal, companhia, bagagem e portão nos canais oficiais."]
      ],
      alternatives: [
        ["Se houver muito tempo sobrando", "Não planeje uma atração distante; prefira um café ou refeição perto da rota e mantenha margem para o aeroporto."],
        ["Se o trânsito estiver ruim", "Vá direto ao MCO e avise a locadora e a companhia se houver qualquer problema."],
        ["Antes de sair do hotel", "Passaportes, documentos, carteira, celulares, todos os eletrônicos, medicamentos de uso pessoal, recibos e malas."]
      ] }
  ];

  FT.RESERVAS = [
    { id: "voo-ida", icon: "plane", title: "Voo de ida", when: "02/12: Curitiba 18h05 → Rio 19h30 (Gol) e Rio 22h15 → Miami 04h55 de 03/12 (AA 964)", hint: "Códigos de reserva da American e da Gol, bagagem incluída" },
    { id: "hotel-0", icon: "bed", title: "Hotel em Miami (noite de 03/12)", when: "03 a 04/12", hint: "Nome, endereço e código da reserva" },
    { id: "carro-1d", icon: "car", title: "Carro de 1 dia no MIA", when: "Retirada em 03/12, devolução em 04/12", hint: "Locadora e número da reserva" },
    { id: "voo-volta", icon: "plane", title: "Voo de volta", when: "12/12, saída do MCO às 18h15", hint: "Companhia, voo e código da reserva" },
    { id: "hotel-1", icon: "bed", title: "Hotel em Lauderdale-by-the-Sea", when: "04 a 06/12", hint: "Nome, endereço e código da reserva" },
    { id: "hotel-2", icon: "bed", title: "Ramada em Kissimmee", when: "06 a 12/12", hint: "Endereço e código da reserva" },
    { id: "carro", icon: "car", title: "Carro alugado (Mustang)", when: "Retirada no MIA em 04/12 (troca com o carro de 1 dia), devolução no MCO em 12/12", hint: "Locadora e número da reserva" },
    { id: "ing-md", icon: "ticket", title: "Magic Kingdom", when: "07/12", hint: "Ingresso vinculado ao My Disney Experience?" },
    { id: "ing-uni", icon: "ticket", title: "Universal Orlando", when: "09/12", hint: "Ingresso Park-to-Park (2 parques)" },
    { id: "seguro", icon: "shield", title: "Seguro-viagem", when: "02 a 13/12 (da saída à volta ao Brasil)", hint: "Seguradora, apólice e telefone 24 horas" }
  ];

  FT.RESERVA_STATUS = ["Pendente", "Confirmado", "Pago"];

  FT.COMIDA = [
    { name: "Denny’s", kind: "Café da manhã", q: "Denny’s", icon: "pancake", note: "Café da manhã americano, panquecas e refeições servidas à mesa. Boa chance de experimentar um diner." },
    { name: "Chick-fil-A", kind: "Almoço rápido", q: "Chick-fil-A", icon: "chicken", note: "Sanduíches de frango e batatas. A rede fecha aos domingos (06/12 é domingo); confirme a unidade." },
    { name: "Wendy’s", kind: "Econômico", q: "Wendy’s", icon: "burger", note: "Hambúrgueres e opções rápidas; útil para uma refeição prática perto do hotel." },
    { name: "Five Guys", kind: "Hamburgueria", q: "Five Guys", icon: "fries", note: "Hambúrgueres e batatas. Planeje como refeição especial: a conta pode subir." },
    { name: "Shake Shack", kind: "Hamburgueria", q: "Shake Shack", icon: "shake", note: "Boa opção para encaixar em um dia de compras, conforme a unidade escolhida." },
    { name: "Walmart ou mercado", kind: "Economia diária", q: "Walmart Supercenter", icon: "cart", note: "Frutas, iogurtes, pão, água e lanches para reduzir o gasto com café da manhã e parques." }
  ];

  /* Estoque do iPhone nas Apple Stores (InStockRadar, site de terceiros: confirme sempre no site ou app da Apple). */
  FT.IPHONE = {
    model: "iPhone 18 Pro Max, 256 GB",
    base: "https://instockradar.com/us/",
    city: ["Todas as lojas de Miami", "iphone-18-pro-max/miami"],
    state: ["Toda a Flórida (plano B em Orlando)", "iphone-18-pro-max/florida"],
    stores: [
      ["Lincoln Road", "Miami Beach · a loja do roteiro (dia 3)", "store/lincolnroad/iphone-18-pro-max", "Apple Lincoln Road Miami Beach"],
      ["Brickell City Centre", "Miami", "store/brickellcitycentre/iphone-18-pro-max", "Apple Brickell City Centre Miami"],
      ["Miami Worldcenter", "Miami", "store/miamiworldcenter/iphone-18-pro-max", "Apple Miami Worldcenter"],
      ["Aventura", "Aventura Mall", "store/aventura/iphone-18-pro-max", "Apple Aventura Mall"],
      ["Dadeland", "Dadeland Mall", "store/dadeland/iphone-18-pro-max", "Apple Dadeland Miami"],
      ["The Falls", "Sul de Miami", "store/thefalls/iphone-18-pro-max", "Apple The Falls Miami"]
    ]
  };

  FT.OUTLETS = [
    { name: "Sawgrass Mills", day: "06/12", q: "Sawgrass Mills Sunrise Florida", note: "Primeira rodada, no caminho para Orlando. Procure peças-chave e ofertas excepcionais." },
    { name: "Orlando Vineland Premium Outlets", day: "10/12", q: "Orlando Vineland Premium Outlets", note: "Manhã e começo da tarde de compras. Foco em roupas principais e calçados." },
    { name: "Orlando International Premium Outlets", day: "11/12", q: "Orlando International Premium Outlets", note: "Última passada. Compare com o Vineland antes de compras maiores." }
  ];

  FT.COMPRAS_PADRAO = ["Dois iPhones", "Roupas e camisetas", "Tênis", "Calças e shorts", "Jaqueta leve", "Acessórios", "Presentes"];

  FT.ESTRATEGIA_COMPRAS = [
    ["Primeiro dia: eletrônicos", "Confirme estoque, preço, imposto e trade-in na loja escolhida."],
    ["Dias de outlet", "Cada um usa a sua lista, por prioridade, e anota os preços para comparar entre os outlets."],
    ["Último dia de compras", "Compre apenas o que falta e proteja a reserva para o imposto na volta."]
  ];
})();
