import { MenuItem, Recipe, Reservation } from '../src/types.js';

export const INITIAL_MENU: MenuItem[] = [
  {
    id: 'item-1',
    category: 'pratos_principais',
    name: 'Muamba de Galinha com Funje de Mandioca e Okra',
    description: 'Prato nacional de Angola com galinha rija tenra cozinhada em óleo de palma puro, dendém, alho, gindo picante e quiabos tenros, servida com funje de mandioca tradicional aveludado.',
    price: 14500,
    ingredients: ['Galinha Rija Angolana', 'Óleo de Palma (Dendém)', 'Funje de Mandioca', 'Quiabos (Okra)', 'Alho', 'Gindo Picante'],
    allergens: [],
    dietary: ['gluten_free', 'lactose_free'],
    pairing: 'Cerveja Cuca gelada ou Suco Natural de Múcua.',
    isDailySpecial: true,
    prepTimeMinutes: 35,
    calories: 680,
    imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'item-2',
    category: 'pratos_principais',
    name: 'Mufete de Cacusso Grelhado à Moda da Ilha de Luanda',
    description: 'Peixe cacusso fresco grelhado no carvão com sal grosso, acompanhado de feijão de óleo de palma, farofa de kizaka, banana pão assada e molho de cebola com gindo.',
    price: 16500,
    ingredients: ['Cacusso Fresco de Luanda', 'Feijão de Óleo de Palma', 'Farofa de Kizaka', 'Banana Pão Assada', 'Molho Misto de Cebola'],
    allergens: ['Peixe'],
    dietary: ['gluten_free', 'lactose_free', 'low_carb'],
    pairing: 'Vinho Branco Seco de Portugal ou Cerveja Nocal bem fresca.',
    isPromotion: true,
    promotionDetails: 'Sexta-Feira da Ilha de Luanda: 15% de desconto no Mufete Tradicional!',
    prepTimeMinutes: 25,
    calories: 550,
    imageUrl: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'item-3',
    category: 'pratos_principais',
    name: 'Caldeirada de Cabrito da Huíla com Batata Doce e Vinho',
    description: 'Suculenta caldeirada de cabrito marinado em vinho tinto, alho, louro, tomate natural, pimentões da Huíla e batata doce, cozinhado lentamente.',
    price: 18500,
    ingredients: ['Carne de Cabrito da Huíla', 'Vinho Tinto Reserva', 'Batata Doce', 'Pimentões', 'Tomate Maduro', 'Louro e Alho'],
    allergens: [],
    dietary: ['gluten_free', 'lactose_free'],
    pairing: 'Vinho Tinto Alentejano ou Dão Reserva.',
    prepTimeMinutes: 40,
    calories: 720,
    imageUrl: 'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'item-4',
    category: 'pratos_principais',
    name: 'Calulu de Peixe e Camarão do Bengo',
    description: 'Prato tradicional do Bengo com peixe seco, camarão fresco, quiabo, berinjela, tomate e óleo de palma, servido com arroz branco soltinho.',
    price: 17500,
    ingredients: ['Peixe Seco do Bengo', 'Camarão Fresco', 'Quiabo', 'Berinjela', 'Tomate Maduro', 'Óleo de Palma', 'Arroz Branco'],
    allergens: ['Peixe', 'Camarão'],
    dietary: ['gluten_free', 'lactose_free'],
    pairing: 'Cerveja Cuca ou Vinho Verde.',
    prepTimeMinutes: 50,
    calories: 650,
    imageUrl: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'item-5',
    category: 'pratos_principais',
    name: 'Kizaka com Carne Seca e Farofa de Amendoim',
    description: 'Folhas tenras de mandioca (kizaka) refogadas com carne seca desfiada, cebola, alho e farofa crocante de amendoim torrado.',
    price: 13500,
    ingredients: ['Kizaka Fresca', 'Carne Seca de Vaca', 'Amendoim Torrado', 'Cebola', 'Alho', 'Óleo de Palma'],
    allergens: ['Amendoim'],
    dietary: ['gluten_free', 'lactose_free', 'low_carb'],
    pairing: 'Funje de Milho ou Arroz Branco.',
    prepTimeMinutes: 30,
    calories: 520,
    imageUrl: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'item-6',
    category: 'pratos_principais',
    name: 'Feijão de Óleo de Palma com Arroz e Farofa',
    description: 'Feijão preto cozinhado lentamente com dendém, cebola, tomate e especiarias, servido com arroz branco soltinho e farofa de kizaka.',
    price: 11000,
    ingredients: ['Feijão Preto', 'Óleo de Palma', 'Arroz Branco', 'Cebola', 'Tomate', 'Farinha de Mandioca'],
    allergens: [],
    dietary: ['vegan', 'vegetarian', 'gluten_free', 'lactose_free'],
    pairing: 'Suco de Abacaxi ou Cerveja.',
    prepTimeMinutes: 45,
    calories: 480,
    imageUrl: 'https://images.unsplash.com/photo-1547592166-23ac45744b5d?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'item-7',
    category: 'pratos_principais',
    name: 'Arroz de Coco com Camarão',
    description: 'Arroz cremoso de coco com camarões frescos grelhados, pimentões e coentros. Prato típico da costa de Angola.',
    price: 19000,
    ingredients: ['Arroz Branco', 'Coco Fresco', 'Camarão Fresco', 'Pimentões', 'Coentros', 'Alho'],
    allergens: ['Camarão'],
    dietary: ['gluten_free', 'lactose_free'],
    pairing: 'Vinho Branco Seco ou Cerveja.',
    prepTimeMinutes: 35,
    calories: 620,
    imageUrl: 'https://images.unsplash.com/photo-1565557623262-b51c2513a7e0?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'item-8',
    category: 'pratos_principais',
    name: 'Pirão de Mandioca com Carne de Porco',
    description: 'Pirão cremoso de mandioca servido com carne de porco desfiada e molho de tomate caseiro.',
    price: 14000,
    ingredients: ['Mandioca Fresca', 'Carne de Porco', 'Tomate Maduro', 'Cebola', 'Alho', 'Óleo de Palma'],
    allergens: [],
    dietary: ['gluten_free', 'lactose_free'],
    pairing: 'Cerveja Cuca ou Vinho Tinto.',
    prepTimeMinutes: 40,
    calories: 580,
    imageUrl: 'https://images.unsplash.com/photo-1511690656952-34342d5c71df?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'item-9',
    category: 'entradas',
    name: 'Choco Grelhado de Benguela com Molho Misto e Ginguba',
    description: 'Choco fresco das costas de Benguela temperado com limão e alho, grelhado na brasa e salpicado com ginguba torrada moída.',
    price: 12000,
    ingredients: ['Choco Fresco de Benguela', 'Ginguba Torrada', 'Limão Taiti', 'Alho', 'Azeite Virgem'],
    allergens: ['Molusco', 'Amendoim'],
    dietary: ['gluten_free', 'lactose_free', 'low_carb'],
    pairing: 'Drink Kissangua Tradicional ou Vinho Verde.',
    isDailySpecial: true,
    prepTimeMinutes: 18,
    calories: 310,
    imageUrl: 'https://images.unsplash.com/photo-1535399831218-d5bd36d1a6b3?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'item-10',
    category: 'entradas',
    name: 'Salada Tropical de Abacate e Frutas de Cabinda',
    description: 'Mix de folhas frescas, abacate cremoso de Cabinda, manga, ginguba torrada crocante e vinagrete de múcua refrescante.',
    price: 8500,
    ingredients: ['Abacate de Cabinda', 'Manga Fresca', 'Ginguba Torrada', 'Vinagrete de Múcua', 'Folhas Selecionadas'],
    allergens: ['Amendoim'],
    dietary: ['vegan', 'vegetarian', 'gluten_free', 'lactose_free'],
    pairing: 'Suco Natural de Maracujá ou Água Mineral de Serra da Chela.',
    prepTimeMinutes: 12,
    calories: 240,
    imageUrl: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'item-11',
    category: 'entradas',
    name: 'Kissangua de Milho com Ginguba',
    description: 'Bebida tradicional angolana fermentada de milho, servida gelada com um toque de amendoim torrado. Refrescante e nutritiva.',
    price: 4500,
    ingredients: ['Milho Branco', 'Ginguba Torrada', 'Açúcar Mascavo', 'Água Mineral'],
    allergens: ['Amendoim'],
    dietary: ['vegan', 'vegetarian', 'gluten_free', 'lactose_free'],
    pairing: 'Acompanha Mufete e Pratos da Costa.',
    prepTimeMinutes: 5,
    calories: 120,
    imageUrl: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'item-12',
    category: 'sobremesas',
    name: 'Cocada Amarela de Luanda com Sorvete Artesanal de Múcua',
    description: 'Doce tradicional angolano feito com coco ralado fresco, gemas de ovo, açúcar e canela, servido morno com bola de sorvete refrescante de múcua.',
    price: 5500,
    ingredients: ['Coco Ralado Fresco', 'Gemas de Ovos', 'Múcua (Fruto do Baobá)', 'Leite', 'Canela em Pó'],
    allergens: ['Ovo', 'Lactose'],
    dietary: ['vegetarian'],
    pairing: 'Café de Amboim (Cuanza Sul) ou Licor de Múcua.',
    prepTimeMinutes: 15,
    calories: 390,
    imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'item-13',
    category: 'sobremesas',
    name: 'Bolo de Fuba de Mandioca com Múcua',
    description: 'Bolo fofo de fuba de mandioca com polpa de múcua, coco e amendoim. Perfeito para acompanhar café angolano.',
    price: 4000,
    ingredients: ['Fuba de Mandioca', 'Polpa de Múcua', 'Coco Ralado', 'Amendoim', 'Ovos', 'Açúcar'],
    allergens: ['Ovo', 'Amendoim', 'Glúten (se usar farinha mista)'],
    dietary: ['vegetarian'],
    pairing: 'Café de Amboim ou Chá de Múcua.',
    prepTimeMinutes: 20,
    calories: 280,
    imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e304760?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'item-14',
    category: 'supermercado_gourmet',
    name: 'Kit Sacola Hortifruti Orgânico do Huambo (Supermercado)',
    description: 'Cesta semanal com produtos colhidos no planalto do Huambo: mandioca fresca, batata doce, banana pão, tomate de rama e farinha de mandioca fuba fina.',
    price: 12500,
    ingredients: ['Mandioca do Huambo', 'Batata Doce Amarela', 'Banana Pão', 'Tomate Orgânico', 'Fuba de Mandioca'],
    allergens: [],
    dietary: ['vegan', 'vegetarian', 'gluten_free', 'lactose_free'],
    pairing: 'Perfeito para preparar almoços típicos angolanos em família.',
    isPromotion: true,
    promotionDetails: 'Quarta-Feira Kwanza Verde: Compre o Kit e ganhe 1kg de Ginguba torrada!',
    imageUrl: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'item-15',
    category: 'supermercado_gourmet',
    name: 'Combo Temperos Angolanos Essenciais',
    description: 'Kit com pimenta gindo moída, sal grosso, alho seco, louro, óleo de palma 500ml e colher de pau tradicional para preparar pratos autênticos.',
    price: 8500,
    ingredients: ['Pimenta Gindo Moída', 'Sal Grosso', 'Alho Seco', 'Louro', 'Óleo de Palma 500ml'],
    allergens: [],
    dietary: ['vegan', 'vegetarian', 'gluten_free', 'lactose_free'],
    pairing: 'Essencial para Muamba, Mufete e Caldeirada.',
    prepTimeMinutes: 0,
    imageUrl: 'https://images.unsplash.com/photo-1596040033227-a4f6f528f3d3?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'item-16',
    category: 'supermercado_gourmet',
    name: 'Cerveja Cuca Gelada 6-Pack',
    description: 'Cerveja angolana mais amada, gelada e refrescante. Combina perfeitamente com Mufete, Muamba e Choco.',
    price: 7500,
    ingredients: ['Água', 'Malte', 'Lúpulo', 'Fermento'],
    allergens: ['Glúten'],
    dietary: [],
    pairing: 'Combina com todos os pratos principais.',
    isPromotion: true,
    promotionDetails: 'Happy Hour: Leve 6 pague 5!',
    imageUrl: 'https://images.unsplash.com/photo-1608270586620-c24800f26089?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'item-17',
    category: 'bebidas',
    name: 'Suco Natural de Múcua e Maracujá',
    description: 'Suco refrescante de múcua (fruto do baobá) e maracujá, rico em vitamina C. Sem conservantes.',
    price: 3500,
    ingredients: ['Polpa de Múcua', 'Maracujá', 'Água Mineral', 'Mel'],
    allergens: [],
    dietary: ['vegan', 'vegetarian', 'gluten_free', 'lactose_free'],
    pairing: 'Acompanha Muamba e Pratos do Planalto.',
    prepTimeMinutes: 5,
    calories: 90,
    imageUrl: 'https://images.unsplash.com/photo-1600271886742-f049ecd451fe?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'item-18',
    category: 'bebidas',
    name: 'Café de Amboim (Cuanza Sul)',
    description: 'Café robusta angolano de Amboim, torrado artesanalmente. Corpo encorpado e aroma intenso.',
    price: 2500,
    ingredients: ['Grãos de Café Robusta de Amboim'],
    allergens: [],
    dietary: ['vegan', 'vegetarian', 'gluten_free', 'lactose_free'],
    pairing: 'Cocada e Bolo de Fuba.',
    prepTimeMinutes: 3,
    calories: 5,
    imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefee?w=600&auto=format&fit=crop&q=80'
  }
];

export const RECIPES_DATABASE: Recipe[] = [
  {
    id: 'rec-1',
    title: 'Receita Tradicional de Muamba de Galinha Angolana',
    category: 'Prato Típico de Angola',
    description: 'Saiba como preparar a autêntica Muamba de Galinha com Funje de Mandioca e Molho de Dendém aromático.',
    prepTime: '45 minutos',
    servings: '4 pessoas',
    chefTips: 'Mantenha o fogo brando para o óleo de palma incorporar perfeitamente com os quiabos e soltar o aroma característico.',
    ingredients: [
      '1 Galinha inteira cortada em pedaços',
      '200ml de Óleo de Palma (Dendém puríssimo)',
      '15 Quiabos frescos cortados ao meio',
      '1 Abóbora pequena cortada em cubos (opcional)',
      '1 Cebola grande bem picada',
      '4 Dentes de alho amassados com sal e gindo',
      '500g de Fuba de Mandioca para o Funje',
      '1 Litro de água fervente para o Funje'
    ],
    instructions: [
      'Tempere a galinha com o alho, sal e gindo moído. Deixe marinar por 20 minutos.',
      'Numa panela de ferro, refogue a cebola no óleo de palma até dourar suavemente.',
      'Junte os pedaços de galinha e deixe selar até ganhar cor avermelhada do dendém.',
      'Adicione água morna suficiente e deixe cozinhar em fogo médio por 25 minutos.',
      'Junte os quiabos e os cubos de abóbora. Deixe apurar até o molho ficar espesso e aveludado.',
      'Para o Funje: numa panela com água a ferver, vá vertendo a fuba de mandioca aos poucos, batendo vigorosamente com a colher de pau até obter um creme firme e sem grumos.',
      'Sirva a Muamba bem quente regada sobre o Funje numa travessa de barro.'
    ],
    allergens: [],
    pairing: 'Cerveja Cuca bem gelada ou Suco de Múcua natural.'
  },
  {
    id: 'rec-2',
    title: 'Receita do Mufete da Ilha de Luanda',
    category: 'Especialidade Praiana de Luanda',
    description: 'O verdadeiro Mufete com peixe cacusso grelhado no carvão, feijão de óleo de palma e molho de cebola picante.',
    prepTime: '30 minutos',
    servings: '2 a 3 pessoas',
    chefTips: 'Dê cortes diagonais no peixe cacusso antes de ir ao carvão para absorver bem o sal grosso e o limão.',
    ingredients: [
      '2 Peixes Cacusso frescos limpos',
      '300g de Feijão cozido temperado com óleo de palma e alho',
      '2 Bananas pão assadas na brasa',
      '200g de Farofa de Kizaka temperada',
      '1 Cebola roxa picada em cubinhos',
      '2 Pimentas gindo picadas',
      'Sumo de 2 limões de Luanda e azeite'
    ],
    instructions: [
      'Tempere os cacussos com sal grosso, alho e sumo de limão.',
      'Grelhe na brasa de carvão quente por 8 a 10 minutos de cada lado até a pele ficar crocante.',
      'Para o molho misto: misture a cebola roxa picada, gindo, azeite, vinagre, limão e uma pitada de sal.',
      'Aqueça o feijão com óleo de palma até ficar bem cremoso.',
      'Sirva o cacusso na travessa com o feijão de óleo de palma, a banana pão assada, a kizaka e cubra o peixe com o molho de cebola.'
    ],
    allergens: ['Peixe'],
    pairing: 'Cerveja Nocal ou Vinho Branco gelado.'
  },
  {
    id: 'rec-3',
    title: 'Calulu de Peixe e Camarão do Bengo',
    category: 'Prato Tradicional do Bengo',
    description: 'Calulu saudável e saboroso com peixe seco, camarão fresco, quiabo, berinjela e molho de dendém.',
    prepTime: '55 minutos',
    servings: '6 pessoas',
    chefTips: 'Demolhe o peixe seco em água morna por 30 minutos antes de cozinhar para reduzir o sal e amolecer a carne.',
    ingredients: [
      '500g de Peixe seco do Bengo (cherne ou carpa)',
      '300g de Camarão fresco',
      '200g de Quiabo fresco',
      '1 Berinjela grande',
      '3 Tomates maduros picados',
      '1 Cebola grande',
      '4 Dentes de alho',
      '150ml de Óleo de Palma',
      'Água e sal a gosto'
    ],
    instructions: [
      'Demolhe o peixe seco em água morna por 30 minutos. Escorra bem.',
      'Refogue a cebola e o alho no óleo de palma até dourar.',
      'Junte o tomate e deixe apurar por 5 minutos.',
      'Adicione o peixe seco, o camarão, a berinjela em rodelas e o quiabo.',
      'Junte água suficiente para cobrir os ingredientes.',
      'Deixe cozinhar em fogo médio por 45 minutos até o molho ficar espesso.',
      'Sirva com arroz branco soltinho ou funje de milho.'
    ],
    allergens: ['Peixe', 'Camarão'],
    pairing: 'Arroz branco e suco de maracujá.'
  },
  {
    id: 'rec-4',
    title: 'Mufete Vegano de Feijão e Abacate',
    category: 'Receita Vegana Angolana',
    description: 'Versão vegana do clássico Mufete com feijão de óleo de palma, banana pão assada, abacate cremoso e molho de cebola sem ingredientes de origem animal.',
    prepTime: '25 minutos',
    servings: '2 pessoas',
    chefTips: 'Use abacate bem maduro para dar cremosidade e substituir o “peixe” sem perder a tradição.',
    ingredients: [
      '400g de Feijão preto cozido temperado com dendém',
      '200g de Farofa de Kizaka',
      '2 Bananas pão assadas',
      '1 Abacate grande bem maduro',
      '1 Cebola roxa picada',
      '2 Pimentas gindo',
      'Sumo de limão e azeite'
    ],
    instructions: [
      'Prepare o feijão com óleo de palma, alho e cebola.',
      'Grelhe as bananas pão até ficarem douradas.',
      'Faça uma farofa com kizaka, amendoim torrado e farinha de mandioca.',
      'Prepare o molho misto com cebola, gindo, azeite e limão.',
      'Corte o abacate em fatias grossas.',
      'Monte o prato com feijão, banana pão, farofa, abacate e molho por cima.'
    ],
    allergens: ['Amendoim'],
    pairing: 'Suco de manga ou água de coco.'
  },
  {
    id: 'rec-5',
    title: 'Canja de Galinha Tradicional Angolana',
    category: 'Sopa e Canja',
    description: 'Canja reconfortante de galinha caipira com arroz, cenoura, coentros e um toque de gingo. Ideal para noites frias ou convalescença.',
    prepTime: '50 minutos',
    servings: '4 pessoas',
    chefTips: 'Use galinha caipira angolana para um caldo mais encorpado e nutritivo.',
    ingredients: [
      '1 Galinha inteira',
      '1 Chávena de arroz branco',
      '2 Cenouras médias',
      '1 Cebola grande',
      '3 Dentes de alho',
      'Coentros frescos',
      'Sal e gingo a gosto'
    ],
    instructions: [
      'Cozinhe a galinha em água com sal, cebola e alho por 40 minutos.',
      'Retire a galinha, desfie a carne e reserve o caldo.',
      'Junte o arroz ao caldo e deixe cozinhar até ficar cremoso.',
      'Adicione a cenoura em cubos e deixe cozinhar por mais 10 minutos.',
      'Volte a colocar o frango desfiado.',
      'Tempere com sal, gingo e polvilhe coentros frescos picados.'
    ],
    allergens: [],
    pairing: 'Pão de milho fresco ou bolo de fuba.'
  },
  {
    id: 'rec-6',
    title: 'Arroz de Coco com Camarão',
    category: 'Prato da Costa Angolana',
    description: 'Arroz cremoso de coco com camarões frescos grelhados, pimentões e coentros. Perfeito para jantares especiais.',
    prepTime: '35 minutos',
    servings: '4 pessoas',
    chefTips: 'Use leite de coco fresco para um sabor mais autêntico e cremoso.',
    ingredients: [
      '2 Chávenas de arroz branco',
      '400ml de leite de coco fresco',
      '300g de Camarão fresco médio',
      '1 Pimentão vermelho',
      '1 Pimentão amarelo',
      'Coentros frescos',
      'Alho, cebola e azeite'
    ],
    instructions: [
      'Refogue o arroz no azeite com cebola e alho picados.',
      'Junte o leite de coco e a mesma quantidade de água.',
      'Deixe cozinhar em fogo baixo até o arroz ficar cremoso.',
      'Grelhe os camarões temperados com sal, limão e pimentão.',
      'Finalize o arroz com coentros picados e cubra com os camarões grelhados.'
    ],
    allergens: ['Camarão'],
    pairing: 'Vinho branco seco ou cerveja gelada.'
  },
  {
    id: 'rec-7',
    title: 'Funje de Milho com Molho de Tomate',
    category: 'Acompanhamento Tradicional',
    description: 'Funje cremoso de milho servido com molho de tomate caseiro, cebola e coentros. O acompanhamento ideal para qualquer prato angolano.',
    prepTime: '20 minutos',
    servings: '4 pessoas',
    chefTips: 'Misture o fubá de milho com água fria antes de levar ao fogo para evitar grumos.',
    ingredients: [
      '500g de Fubá de Milho fino',
      '1 Litro de água fervente',
      '4 Tomates maduros',
      '1 Cebola grande',
      'Coentros frescos',
      'Sal e óleo de palma'
    ],
    instructions: [
      'Misture o fubá com água fria até ficar homogéneo.',
      'Leve ao fogo mexendo sempre até ferver e engrossar.',
      'Para o molho: refogue a cebola no óleo de palma, junte os tomates picados e deixe apurar.',
      'Ajuste o sal e finalize com coentros.',
      'Sirva o funje com o molho por cima.'
    ],
    allergens: [],
    pairing: 'Qualquer prato principal angolano.'
  },
  {
    id: 'rec-8',
    title: 'Mufete Vegano de Feijão e Abacate',
    category: 'Receita Vegana Angolana',
    description: 'Versão vegana do clássico Mufete com feijão de óleo de palma, banana pão assada, abacate cremoso e molho de cebola sem ingredientes de origem animal.',
    prepTime: '25 minutos',
    servings: '2 pessoas',
    chefTips: 'Use abacate bem maduro para dar cremosidade e substituir o “peixe” sem perder a tradição.',
    ingredients: [
      '400g de Feijão preto cozido temperado com dendém',
      '200g de Farofa de Kizaka',
      '2 Bananas pão assadas',
      '1 Abacate grande bem maduro',
      '1 Cebola roxa picada',
      '2 Pimentas gindo',
      'Sumo de limão e azeite'
    ],
    instructions: [
      'Prepare o feijão com óleo de palma, alho e cebola.',
      'Grelhe as bananas pão até ficarem douradas.',
      'Faça uma farofa com kizaka, amendoim torrado e farinha de mandioca.',
      'Prepare o molho misto com cebola, gindo, azeite e limão.',
      'Corte o abacate em fatias grossas.',
      'Monte o prato com feijão, banana pão, farofa, abacate e molho por cima.'
    ],
    allergens: ['Amendoim'],
    pairing: 'Suco de manga ou água de coco.'
  },
  {
    id: 'rec-9',
    title: 'Kizaka com Carne Seca e Farofa de Amendoim',
    category: 'Prato do Planalto Central',
    description: 'Folhas tenras de mandioca refogadas com carne seca desfiada, cebola e farofa crocante de amendoim.',
    prepTime: '30 minutos',
    servings: '4 pessoas',
    chefTips: 'Tempere a carne seca com alho e limão antes de refogar para dar mais sabor.',
    ingredients: [
      '500g de Kizaka fresca',
      '300g de Carne seca dessalgada e desfiada',
      '100g de Amendoim torrado',
      '1 Cebola grande',
      'Alho e óleo de palma'
    ],
    instructions: [
      'Refogue a cebola e o alho no óleo de palma.',
      'Adicione a carne seca e deixe dourar.',
      'Junte a kizaka e mexa bem.',
      'Deixe cozinhar por 5 minutos em fogo baixo.',
      'Faça uma farofa com amendoim torrado e farinha de milho.',
      'Sirva a kizaka com a farofa por cima.'
    ],
    allergens: ['Amendoim'],
    pairing: 'Funje de milho ou arroz branco.'
  },
  {
    id: 'rec-10',
    title: 'Feijão de Óleo de Palma Vegano',
    category: 'Receita Vegana',
    description: 'Feijão preto cozinhado lentamente com dendém, cebola, alho e tomate. Rico em proteínas e sabor autêntico.',
    prepTime: '45 minutos',
    servings: '6 pessoas',
    chefTips: 'Adicione um pouco de água de cozimento do feijão para dar cremosidade ao molho.',
    ingredients: [
      '500g de Feijão preto',
      '200ml de Óleo de Palma',
      '3 Tomates maduros',
      '1 Cebola grande',
      '4 Dentes de alho',
      'Sal e pimenta a gosto'
    ],
    instructions: [
      'Cozinhe o feijão em água e sal até ficar macio.',
      'Refogue a cebola e o alho no óleo de palma.',
      'Junte os tomates picados e deixe apurar.',
      'Adicione o feijão cozido e deixe apurar por 15 minutos.',
      'Ajuste o sal e sirva com arroz ou funje.'
    ],
    allergens: [],
    pairing: 'Arroz branco e salada de abacate.'
  }
];

export let RESERVATIONS_DB: Reservation[] = [
  {
    id: 'res-101',
    customerName: 'Mateus Manuel Domingos',
    customerPhone: '+244 923 456 789',
    date: '2026-07-25',
    time: '20:00',
    guestsCount: 4,
    specialRequests: 'Mesa na esplanada virada para a Marginal de Luanda.',
    status: 'confirmada',
    createdAt: new Date().toISOString()
  }
];

export function addReservation(res: Omit<Reservation, 'id' | 'status' | 'createdAt'>): Reservation {
  const newRes: Reservation = {
    ...res,
    id: `res-${Math.floor(1000 + Math.random() * 9000)}`,
    status: 'confirmada',
    createdAt: new Date().toISOString()
  };
  RESERVATIONS_DB.push(newRes);
  return newRes;
}
