/* Checklist da viagem.
 *
 * Pré-viagem: a lista de arrumar as malas, por área. As outras fases (parques, dias da viagem e volta)
 * continuam com os lembretes de cada dia, na área "dias".
 *
 * Cada item: [id, prioridade, prazo, dia, título, detalhe, link?]
 *   prioridade: e = essencial, i = importante, o = opcional
 *   prazo:      'AAAA-MM-DD' ou '' (se tiver dia, o prazo é a data do dia)
 *   dia:        0 = sem dia fixo; 2–12 = dia de dezembro de 2026 em que o item acontece;
 *               13 = depois da viagem
 *   link:       [rótulo, url] opcional
 */
(function () {
  const FT = (window.FT = window.FT || {});

  FT.CATS = [
    { id: "mao", name: "Na mão, sempre com você", short: "Na mão", icon: "passport", intro: "Documentos, cartões e dinheiro: ficam na bolsa ou mochila, nunca na mala despachada." },
    { id: "bordo", name: "Mochila de bordo", short: "Bordo", icon: "bag", intro: "O que vai com você no avião." },
    { id: "roupas", name: "Roupas", short: "Roupas", icon: "suitcase", intro: "Poucas peças: a ideia é ir leve e voltar cheio." },
    { id: "higiene", name: "Higiene e parques", short: "Higiene", icon: "cross", intro: "Nécessaire e o que facilita os dias de parque." },
    { id: "volta", name: "Para a volta", short: "Volta", icon: "cart", intro: "Espaço e peso para o que vocês vão comprar." },
    { id: "antes", name: "Antes de fechar a mala", short: "Antes de sair", icon: "check", intro: "Últimas conferências em casa." },
    { id: "dias", name: "Durante a viagem", short: "Na viagem", icon: "calendar", intro: "Lembretes dos parques, dos dias lá e da volta." }
  ];

  const R = {
    mao: [
      ["pk-mao-1", "e", "2026-12-01", 0, "Passaportes com o visto americano", "Dos dois, dentro da validade."],
      ["pk-mao-2", "e", "2026-12-01", 0, "CNH física", "Obrigatória para retirar o carro (Leonardo)."],
      ["pk-mao-3", "e", "2026-12-01", 0, "Cartão de crédito físico usado no aluguel", "A locadora exige o cartão físico do titular (Leonardo)."],
      ["pk-mao-4", "e", "2026-12-01", 0, "Cartões da viagem", "Wise e o cartão brasileiro de reserva."],
      ["pk-mao-5", "e", "2026-12-01", 0, "Dólares em espécie", "Divididos entre os dois, nunca na mala despachada."],
      ["pk-mao-6", "e", "2026-12-01", 0, "Celulares", "Os de uso e os dois antigos que vão para o trade-in."],
      ["pk-mao-7", "i", "2026-12-01", 0, "Passagens, hotéis, carro, seguro e ingressos", "Impressos ou salvos offline no celular."],
      ["pk-mao-8", "i", "2026-12-01", 0, "Print do chat da American sobre as malas", "Para mostrar no balcão, se pedirem."],
      ["pk-mao-9", "o", "2026-12-01", 0, "Caneta", "Para formulários."]
    ],
    bordo: [
      ["pk-bordo-1", "i", "2026-12-01", 0, "Carregadores e cabos", ""],
      ["pk-bordo-2", "i", "2026-12-01", 0, "Power bank", "Só pode ir na bagagem de mão."],
      ["pk-bordo-3", "e", "2026-12-01", 0, "Adaptador de tomada padrão americano", "Pelo menos dois."],
      ["pk-bordo-4", "o", "2026-12-01", 0, "Fones de ouvido", ""],
      ["pk-bordo-5", "i", "2026-12-01", 0, "Moletom e meia", "O avião é frio."],
      ["pk-bordo-6", "i", "2026-12-01", 0, "Uma troca de roupa e higiene básica", "Caso a mala atrase."],
      ["pk-bordo-7", "e", "2026-12-01", 0, "Remédios", "De uso contínuo na embalagem original, mais analgésico, antialérgico e remédio de enjoo."],
      ["pk-bordo-8", "i", "2026-12-01", 0, "Líquidos em frascos de até 100 ml", "Dentro de um saquinho transparente."],
      ["pk-bordo-9", "o", "2026-12-01", 0, "Notebook", "Se for levar."],
      ["pk-bordo-10", "o", "2026-12-01", 0, "Garrafa de água vazia", "Para encher depois do raio-X."]
    ],
    roupas: [
      ["pk-roupas-1", "i", "2026-12-01", 0, "4 a 5 camisetas ou blusas", "Poucas: vocês vão comprar roupa lá."],
      ["pk-roupas-2", "i", "2026-12-01", 0, "2 bermudas ou shorts", ""],
      ["pk-roupas-3", "i", "2026-12-01", 0, "1 calça", ""],
      ["pk-roupas-4", "i", "2026-12-01", 0, "1 casaco leve", "As manhãs e noites em Orlando são frias em dezembro."],
      ["pk-roupas-5", "i", "2026-12-01", 0, "Roupa íntima e meias para 5 dias", ""],
      ["pk-roupas-6", "i", "2026-12-01", 0, "Roupa de banho e chinelo", ""],
      ["pk-roupas-7", "e", "2026-12-01", 0, "Tênis confortável já amaciado", "Para os dias de parque."],
      ["pk-roupas-8", "o", "2026-12-01", 0, "Segundo par de calçado", ""],
      ["pk-roupas-9", "i", "2026-12-01", 0, "Pijama", ""],
      ["pk-roupas-10", "i", "2026-12-01", 0, "Boné e óculos de sol", "Conversível e parque."],
      ["pk-roupas-11", "o", "2026-12-01", 0, "Uma roupa mais arrumada", "Para um jantar."]
    ],
    higiene: [
      ["pk-higiene-1", "i", "2026-12-01", 0, "Protetor solar e protetor labial", ""],
      ["pk-higiene-2", "i", "2026-12-01", 0, "Escova, pasta, desodorante e lâmina", ""],
      ["pk-higiene-3", "o", "2026-12-01", 0, "Maquiagem e itens de cabelo", ""],
      ["pk-higiene-4", "i", "2026-12-01", 0, "Curativos para bolha no pé", ""],
      ["pk-higiene-5", "i", "2026-12-01", 0, "Capa de chuva ou poncho", "No parque custa caro."],
      ["pk-higiene-6", "i", "2026-12-01", 0, "Mochila pequena ou pochete dos parques", ""],
      ["pk-higiene-7", "o", "2026-12-01", 0, "Suporte de celular e cabo para o carro", ""]
    ],
    volta: [
      ["pk-volta-1", "e", "2026-12-01", 0, "Mala extra dobrável ou uma dentro da outra", "Ir leve e voltar cheio."],
      ["pk-volta-2", "i", "2026-12-01", 0, "Balança de mão", "Limite de 23 kg por mala."],
      ["pk-volta-3", "o", "2026-12-01", 0, "Cadeado TSA", ""],
      ["pk-volta-4", "o", "2026-12-01", 0, "Sacos para roupa suja e proteção para o que for frágil", ""]
    ],
    antes: [
      ["pk-antes-1", "e", "2026-12-02", 0, "Backup dos dois iPhones do trade-in no iCloud", ""],
      ["pk-antes-2", "i", "2026-12-02", 0, "Fotos dos documentos no celular e no e-mail", ""],
      ["pk-antes-3", "i", "2026-12-02", 0, "Aviso de viagem e limite dos cartões", ""],
      ["pk-antes-4", "i", "2026-12-02", 0, "Chip ou eSIM internacional ativado", ""],
      ["pk-antes-5", "o", "2026-12-02", 0, "Mapas offline de Miami e Orlando", ""],
      ["pk-antes-6", "i", "2026-12-02", 0, "Mala pesada e com etiqueta de nome e telefone", ""],
      ["pk-antes-7", "i", "2026-12-02", 0, "Tudo carregado: celulares, power bank e fones", ""]
    ],
    dias: [
      ["tec-transferir", "e", "", 3, "Transferir tudo e conferir o aparelho novo antes de entregar o antigo", "Confira WhatsApp, fotos, contatos, apps de banco e autenticadores e abra este guia no aparelho novo (Mais, Trocar de celular). Só então entregue o aparelho antigo no trade-in."],
      ["tec-restaurar-app", "e", "", 3, "Restaurar este guia no iPhone novo antes de entregar o antigo", "Abra o guia no Safari, adicione à Tela de Início e cole o convite da sincronização ou restaure o backup. Confira roteiro, checklist e listas de compras. Detalhes em Mais, Trocar de celular."],
      ["tec-buscar", "e", "", 3, "Desativar o Buscar iPhone e sair do Apple ID no aparelho antigo", "É obrigatório para o trade-in. Faça só depois de confirmar que a transferência terminou."],
      ["car-retirada", "e", "", 3, "Ir ao centro de locação do MIA", "A retirada costuma ser no Rental Car Center, fora dos terminais (acesso pelo MIA Mover). Reserve tempo extra e tenha passaporte, CNH e o cartão do motorista à mão."],
      ["car-inspecao", "e", "", 3, "Inspecionar e filmar o carro antes de sair", "Filme a carroceria em 360°, rodas, vidros, interior, painel (combustível e quilometragem) e peça para registrar qualquer avaria no contrato."],
      ["car-troca", "e", "", 4, "Devolver o carro de 1 dia e retirar o Mustang no MIA", "Devolva o carro de 1 dia antes do horário limite de 24 horas para não pagar outra diária. Retire o Mustang no mesmo centro de locação, filme-o por fora e por dentro e confira combustível e quilometragem."],
      ["car-descanso", "i", "", 3, "Descansar antes de dirigir após o voo", "Voo noturno e imigração cansam. Se estiver com sono, pare, tome um café e deixe a direção para quem estiver mais descansado."],
      ["car-rota6", "i", "", 6, "Conferir a rota Lauderdale → Kissimmee", "Cerca de três horas sem paradas pela Florida’s Turnpike, mais trânsito. Saia até as 15h, programe uma parada e use o GPS com mapas baixados."],
      ["car-abastecer", "i", "", 12, "Abastecer antes de devolver o carro", "Confira a política de combustível do contrato, abasteça perto do MCO e guarde o recibo."],
      ["car-devolucao", "e", "", 12, "Fotografar o carro na devolução", "Faça fotos de todos os lados e do painel (combustível e quilometragem) e guarde o recibo de fechamento do contrato."],
      ["hot-checkout", "i", "", 12, "Fazer o check-out e conferir o quarto", "Passaportes, carteiras, celulares, carregadores, itens do cofre, banheiro e tomadas."],
      ["par-md-restaurante", "o", "2026-10-19", 0, "Ver reserva de restaurante nos parques", "Se quiser jantar com reserva, veja a disponibilidade no app: as reservas costumam abrir com cerca de 60 dias de antecedência (confirme)."],
      ["par-md-ingresso", "e", "2026-10-26", 0, "Confirmar o ingresso do Magic Kingdom (07/12)", "O ingresso vale para um parque e uma data. Vincule-o ao My Disney Experience dos dois e confira se há exigência de reserva de parque para o dia.", ["Walt Disney World (site oficial)","https://disneyworld.disney.go.com/"]],
      ["par-uni-ingresso", "e", "2026-10-26", 0, "Confirmar o ingresso Park-to-Park da Universal (os 2 parques em 09/12)", "O dia 9 usa Islands of Adventure e Universal Studios Florida juntos, com o Hogwarts Express entre eles. Confira que o ingresso é Park-to-Park para a data e para as duas pessoas.", ["Hogwarts Express e Park-to-Park","https://www.universalorlando.com/web/en/us/things-to-do/rides-attractions/hogwarts-express-hogsmeade-station/index.html"]],
      ["par-md-app", "i", "2026-11-20", 0, "Criar conta e vincular ingressos no My Disney Experience", "Faça isso com antecedência: o app mostra horários e filas e permite pedir comida pelo celular."],
      ["par-uni-app", "i", "2026-11-20", 0, "Instalar o app da Universal e vincular os ingressos", "Use para horários, filas e mapa do parque."],
      ["par-uni-express", "i", "2026-11-27", 0, "Comparar o Express Pass da Universal", "Veja o preço para a data, quais atrações aceita e se compensa. Ele não garante acesso a todas as atrações."],
      ["par-md-ll", "i", "2026-12-04", 0, "Decidir sobre o Lightning Lane", "É um serviço pago para reduzir filas, comprado pelo app. Em 2024, quem não se hospedava em hotel Disney podia comprar com três dias de antecedência (para 07/12, a partir de 04/12): confira a regra atual e escolha as atrações prioritárias.", ["Como funciona a compra do Lightning Lane","https://www.kennythepirate.com/2024/07/24/full-guide-purchasing-the-new-lightning-lane-multi-pass/"]],
      ["par-md-dia", "i", "", 7, "Conferir o horário do parque e o plano do dia", "Abra o My Disney Experience antes de sair, confirme horários de abertura e shows e carregue o celular."],
      ["par-agua", "i", "", 7, "Levar garrafa reutilizável", "Nos balcões de serviço rápido costuma ser possível pedir copo de água gelada sem custo (confirme)."],
      ["par-uni-dia", "i", "", 9, "Conferir o horário dos dois parques da Universal e o plano do dia", "Não presuma o horário de fechamento: veja o calendário oficial do dia."],
      ["com-cota", "e", "2026-11-13", 0, "Calcular o imposto na volta (cota de isenção)", "Segundo as regras divulgadas, a cota por pessoa em viagem aérea é de US$ 1.000 e o que passar dela paga 50% de imposto. Dois iPhones mais roupas passam disso com facilidade: faça a conta com antecedência e confirme os valores vigentes no site da Receita.", ["Receita Federal: viajantes e bagagem","https://www.gov.br/receitafederal/pt-br"]],
      ["com-govbr", "o", "2026-11-27", 0, "Ter uma conta Gov.br prata ou ouro", "Ela preenche automaticamente seus dados na declaração de bagagem (e-DBV) da Receita Federal."],
      ["com-notas", "e", "", 3, "Guardar notas fiscais e caixas", "Notas e caixas comprovam preço e origem. Fotografe os recibos e guarde tudo em uma pasta."],
      ["com-mercado", "i", "", 6, "Fazer mercado antes dos parques", "Água, frutas resistentes, barras de cereal, sanduíches simples, lenços, protetor solar e sacos para lixo. Confirme as regras de comida de cada parque."],
      ["com-troca", "i", "", 10, "Conferir a política de troca antes de pagar", "Os prazos variam por loja. Prove as peças e guarde recibo e etiquetas."],
      ["com-edbv", "e", "", 12, "Preencher a e-DBV (declaração de bagagem)", "A Receita permite preencher pelo celular com até 30 dias de antecedência ou durante o voo de volta. Declare tudo que passar da cota; o registro automático libera declarações de baixo risco.", ["Receita Federal: viajantes e bagagem","https://www.gov.br/receitafederal/pt-br"]],
      ["sau-hidratar", "i", "", 7, "Hidratar e fazer pausas no parque", "Beba água, coma em horários regulares e sente à sombra algumas vezes no dia."],
      ["seg-cofre", "i", "", 7, "Usar o cofre do hotel nos dias de parque", "Deixe passaportes e eletrônicos que não vai usar e leve só as cópias digitais."],
      ["dia-chegada", "i", "", 3, "Na imigração e na chegada", "Passaporte e visto à mão, endereço do hotel e data de volta. Depois, siga para a locadora, ative a internet e avise a família que chegou."],
      ["dia-malas", "i", "", 11, "Última noite: organizar as malas", "Separe recibos, pese as malas, carregue tudo e deixe documentos e carregadores na mochila."],
      ["dia-mco", "e", "", 12, "Chegar ao MCO por volta das 15h", "Devolva o carro, vá ao terminal, despache as malas e passe pela segurança com folga. O voo sai às 18h15."],
      ["dia-brasil", "i", "", 12, "Ao chegar ao Brasil: ter a declaração e as notas à mão", "Se a e-DBV indicar tributos, siga as orientações da Receita no desembarque."],
      ["dia-imposto", "e", "2026-12-14", 13, "Pagar o imposto da alfândega, se houver", "Se a declaração indicar tributos, pague dentro do prazo informado pela Receita."],
      ["dia-faturas", "i", "2026-12-20", 13, "Conferir as faturas dos cartões", "Procure cobranças da locadora (pedágios, taxas) e do hotel, e confirme que as cauções foram liberadas."],
      ["dia-backup", "o", "2026-12-14", 13, "Fazer backup das fotos da viagem", "Copie para a nuvem ou para o computador."],
      ["dia-notas", "o", "2026-12-14", 13, "Guardar notas fiscais e garantias", "Principalmente dos iPhones."]
    ]
  };

  /* Listas muito antigas (antes do checklist por áreas): os itens salvos viram itens da área "dias". */
  FT.LEGACY_CHECKS = {};
  FT.LEGACY_PREFIX_CAT = {};

  FT.CHECKLIST = [];
  for (const cat of FT.CATS) {
    for (const row of R[cat.id] || []) {
      const [id, pri, due, day, title, detail, link] = row;
      FT.CHECKLIST.push({
        id, cat: cat.id, pri, day,
        due: due || (day >= 2 && day <= 12 ? "2026-12-" + String(day).padStart(2, "0") : ""),
        title, detail, link: link || null
      });
    }
  }
})();
