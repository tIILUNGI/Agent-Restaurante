// ============================================================
// 🍽️ Pense Lógico Sabores — Base de Conhecimento Local (Frontend)
// ============================================================
// Toda a informação do restaurante está aqui, sem dependência de backend.
// O agente usa estes dados para responder qualquer pergunta offline.
// ============================================================

import { MenuItem, Recipe, WeatherData, Reservation, RAGDocument, DocumentChunk } from '../types';

// ─── CATEGORIAS DE ITENS ─────────────────────────────────
export interface CategoriaInfo {
  id: string;
  nome: string;
  descricao: string;
}

export const CATEGORIAS: CategoriaInfo[] = [
  { id: 'entradas', nome: 'Entradas & Petiscos', descricao: 'Petiscos e entradas angolanas para abrir o apetite' },
  { id: 'pratos_principais', nome: 'Pratos Principais Típicos', descricao: 'Pratos tradicionais angolanos servidos no almoço e jantar' },
  { id: 'sobremesas', nome: 'Sobremesas da Terra', descricao: 'Doces típicos angolanos e sobremesas artesanais' },
  { id: 'bebidas', nome: 'Bebidas & Vinhos', descricao: 'Refrescos, sucos naturais, cervejas angolanas e vinhos' },
  { id: 'supermercado_gourmet', nome: 'Supermercado Gourmet', descricao: 'Produtos frescos, hortifruti do Huambo e importados' },
];

// ─── CARDÁPIO (MENU ITEMS) ──────────────────────────────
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
    allergens: ['Ovo', 'Amendoim'],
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

// ─── RECEITAS ─────────────────────────────────────────────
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
    chefTips: 'Use abacate bem maduro para dar cremosidade e substituir o peixe sem perder a tradição.',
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
    description: 'Canja reconfortante de galinha caipira com arroz, cenoura, coentros e um toque de gingo. Ideal para noites frias.',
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
    description: 'Funje cremoso de milho servido com molho de tomate caseiro, cebola e coentros.',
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
    id: 'rec-9',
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

// ─── GUIAS DE INGREDIENTES ───────────────────────────────
export interface IngredientGuide {
  id: string;
  name: string;
  nativeName: string;
  description: string;
  origin: string;
  dishesUsedIn: string[];
  healthBenefits: string;
}

export const INGREDIENTS_GUIDE: IngredientGuide[] = [
  { id: 'dendem', name: 'Óleo de Palma (Dendém)', nativeName: 'Óleo de Palma Puríssimo', description: 'Azeite vermelho extraído da palmeira de dendém. Confere a cor alaranjada vibrante, sabor característico e riqueza nutricional à Muamba e ao Feijão de Palma.', origin: 'Cuanza Sul e Zaire, Angola', dishesUsedIn: ['Muamba de Galinha', 'Feijão de Óleo de Palma', 'Caldeirada de Peixe'], healthBenefits: 'Rico em Vitamina A, Betacaroteno e antioxidantes naturais.' },
  { id: 'kizaka', name: 'Kizaka (Folhas de Mandioca)', nativeName: 'Kizaka / Quisaca', description: 'Folhas tenras da mandioca pisadas no pilão e cozinhadas com óleo de palma, amendoim (ginguba) ou peixe seco.', origin: 'Uíge e Malanje, Angola', dishesUsedIn: ['Mufete de Cacusso', 'Acompanhamento do Funje', 'Kizaka com Peixe Seco'], healthBenefits: 'Rica em fibras, proteínas vegetais e ferro.' },
  { id: 'mucua', name: 'Múcua (Fruto do Baobá)', nativeName: 'Múcua do Imbondeiro', description: 'Fruto sagrado do imbondeiro com polpa esbranquiçada cítrica e aveludada. Utilizado em sumos refrescantes, gelados e licores.', origin: 'Malanje e Bengo, Angola', dishesUsedIn: ['Suco Natural de Múcua', 'Gelato de Múcua', 'Molhos para Saladas'], healthBenefits: 'Possui 6x mais Vitamina C do que a laranja e elevado teor de potássio.' },
  { id: 'funje', name: 'Funje de Mandioca / Milho', nativeName: 'Funje Tradicional', description: 'Elemento fundamental da mesa angolana. Massa aveludada preparada batendo fuba fina de mandioca ou milho em água a ferver com colher de pau.', origin: 'Nacional (Angola)', dishesUsedIn: ['Muamba de Galinha', 'Caldeirada', 'Moqueca Angolana'], healthBenefits: 'Alimento 100% sem glúten, fornece energia duradoura.' },
  { id: 'gindo', name: 'Gindo (Pimenta Angolana)', nativeName: 'Gindo / Gindungo', description: 'Pimenta picante típica angolana, usada em molhos, temperos e para dar aquele toque especial aos pratos tradicionais.', origin: 'Nacional (Angola)', dishesUsedIn: ['Muamba de Galinha', 'Molho Misto do Mufete', 'Caldeirada'], healthBenefits: 'Propriedades anti-inflamatórias e acelera o metabolismo.' },
  { id: 'ginguba', name: 'Ginguba (Amendoim Torrado)', nativeName: 'Ginguba de Angola', description: 'Amendoim torrado crocante, usado em farofas, molhos e saladas. Acompanhamento indispensável em várias receitas.', origin: 'Cuanza Norte e Malanje', dishesUsedIn: ['Choco Grelhado', 'Salada Tropical', 'Farofa de Kizaka'], healthBenefits: 'Rica em proteínas, gorduras saudáveis e vitamina E.' },
  { id: 'banana_pao', name: 'Banana Pão', nativeName: 'Banana da Terra', description: 'Banana grande e firme, assada ou frita, servida como acompanhamento clássico do Mufete e outros pratos.', origin: 'Nacional (Angola)', dishesUsedIn: ['Mufete de Cacusso', 'Mufete Vegano', 'Acompanhamentos'], healthBenefits: 'Rica em potássio, fibras e carboidratos complexos.' },
  { id: 'cacusso', name: 'Cacusso', nativeName: 'Cacusso de Luanda', description: 'Peixe típico da costa de Luanda, de carne branca e sabor suave. Grelhado na brasa é a base do Mufete da Ilha.', origin: 'Costa de Luanda, Angola', dishesUsedIn: ['Mufete de Cacusso', 'Calulu de Peixe'], healthBenefits: 'Fonte de proteína magra, ômega-3 e minerais.' },
  { id: 'fuba', name: 'Fubá de Mandioca / Milho', nativeName: 'Fuba de Angola', description: 'Farinha fina de mandioca ou milho usada para preparar o funje, pirão e bolos tradicionais.', origin: 'Huambo e Malanje', dishesUsedIn: ['Funje de Mandioca', 'Bolo de Fuba', 'Pirão'], healthBenefits: 'Livre de glúten, boa fonte de energia e carboidratos.' },
  { id: 'feijao_preto', name: 'Feijão Preto Angolano', nativeName: 'Feijão Preto Nacional', description: 'Feijão preto de alta qualidade, base para o Feijão de Óleo de Palma e o Calulu. Cozinhado lentamente com dendém e especiarias.', origin: 'Huambo e Kwanza Sul', dishesUsedIn: ['Feijão de Óleo de Palma', 'Calulu', 'Mufete Vegano'], healthBenefits: 'Rico em proteínas vegetais, ferro e fibras.' }
];

// ─── REGIÕES GASTRONÔMICAS ─────────────────────────────
export interface AngolaRegionInfo {
  id: string;
  regionName: string;
  province: string;
  specialtyDish: string;
  description: string;
  typicalIngredients: string[];
  averagePriceKz: number;
  imageUrl: string;
}

export const REGIONS_DATA: AngolaRegionInfo[] = [
  { id: 'luanda', regionName: 'Ilha de Luanda & Baía', province: 'Luanda', specialtyDish: 'Mufete de Cacusso Grelhado com Feijão de Óleo de Palma', description: 'Especialidade praiana farta com peixe cacusso grelhado na brasa de carvão, acompanhado de feijão de dendém, banana pão assada, kizaka e molho misto de cebola com gindo.', typicalIngredients: ['Cacusso Fresco', 'Feijão de Óleo de Palma', 'Farofa de Kizaka', 'Banana Pão Assada', 'Gindo'], averagePriceKz: 16500, imageUrl: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=600&auto=format&fit=crop&q=80' },
  { id: 'huila', regionName: 'Serra da Chela & Planalto', province: 'Huíla (Lubango)', specialtyDish: 'Caldeirada de Cabrito da Huíla com Batata Doce', description: 'Prato reconfortante preparado com carne de cabrito tenra marinada em vinho tinto, alho, louro, pimentões e batatas doces cozinhadas suavemente.', typicalIngredients: ['Cabrito da Huíla', 'Vinho Tinto Reserva', 'Batata Doce Amarela', 'Pimentões', 'Louro'], averagePriceKz: 18500, imageUrl: 'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?w=600&auto=format&fit=crop&q=80' },
  { id: 'huambo', regionName: 'Planalto Central Agrícola', province: 'Huambo', specialtyDish: 'Kit Sacola Hortifruti Orgânico & Fuba Fina de Mandioca', description: 'Os melhores vegetais e tubérculos cultivados no solo fértil do Huambo, essenciais para preparar o funje de mandioca tradicional.', typicalIngredients: ['Mandioca do Huambo', 'Batata Doce', 'Banana Pão', 'Fuba Fina', 'Tomate Orgânico'], averagePriceKz: 12500, imageUrl: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=600&auto=format&fit=crop&q=80' },
  { id: 'benguela', regionName: 'Costa Marítima de Benguela', province: 'Benguela', specialtyDish: 'Choco Grelhado com Molho Misto e Ginguba Torrada', description: 'Marisco fresco da costa atlântica grelhado ao alho e azeite, salpicado com ginguba torrada crocante moída no momento.', typicalIngredients: ['Choco Fresco', 'Ginguba Torrada', 'Limão de Luanda', 'Alho', 'Azeite Extra Virgem'], averagePriceKz: 12000, imageUrl: 'https://images.unsplash.com/photo-1535399831218-d5bd36d1a6b3?w=600&auto=format&fit=crop&q=80' },
  { id: 'cabinda', regionName: 'Enclave de Cabinda', province: 'Cabinda', specialtyDish: 'Salada Tropical de Abacate e Frutas Exóticas', description: 'Frutas tropicais frescas e abacate cremoso de Cabinda combinados com ginguba torrada e vinagrete de múcua.', typicalIngredients: ['Abacate de Cabinda', 'Manga Fresca', 'Ginguba Torrada', 'Vinagrete de Múcua'], averagePriceKz: 8500, imageUrl: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=600&auto=format&fit=crop&q=80' }
];

// ─── CLIMA ───────────────────────────────────────────────
export function getWeatherForCity(city: string = 'Luanda'): WeatherData {
  const weatherData: Record<string, { temp: number; condition: string }> = {
    'luanda': { temp: 28, condition: 'Ensolarado e Calor Tropical' },
    'benguela': { temp: 26, condition: 'Parcialmente Nublado' },
    'huambo': { temp: 22, condition: 'Ameno com Brisa Suave' },
    'lubango': { temp: 20, condition: 'Fresco nas Montanhas' },
    'cabinda': { temp: 29, condition: 'Quente e Úmido' },
    'malanje': { temp: 25, condition: 'Céu Claro' },
    'namibe': { temp: 23, condition: 'Neblina Costeira' },
  };

  const normalizedCity = city.toLowerCase().trim();
  const found = weatherData[normalizedCity] || weatherData['luanda'];
  const cityName = normalizedCity.charAt(0).toUpperCase() + normalizedCity.slice(1);

  let recommendation = '';
  let suggestedDishes: string[] = [];

  if (found.temp <= 22) {
    recommendation = `Clima ameno em ${cityName} (${found.temp}°C)! Perfeito para saborear uma bem quente Caldeirada de Cabrito da Huíla ou Muamba de Galinha com Funje.`;
    suggestedDishes = ['Caldeirada de Cabrito da Huíla', 'Muamba de Galinha com Funje', 'Vinho Português Reserva'];
  } else if (found.temp >= 29) {
    recommendation = `Dia bem quente em ${cityName} (${found.temp}°C)! Recomendamos um Mufete de Cacusso grelhado com Cuca trincando de gelada ou Suco Natural de Múcua.`;
    suggestedDishes = ['Mufete de Cacusso Grelhado', 'Choco Grelhado de Benguela', 'Cerveja Cuca Gelada / Suco de Múcua'];
  } else {
    recommendation = `Clima agradável em ${cityName} (${found.temp}°C, ${found.condition}). Excelente para o Nosso Mufete de Cacusso ou Kit Sacola Hortifruti Orgânico.`;
    suggestedDishes = ['Mufete de Cacusso Grelhado', 'Salada Tropical de Abacate', 'Kit Sacola Hortifruti do Huambo'];
  }

  return {
    city: cityName,
    temperature: found.temp,
    condition: found.condition,
    humidity: 72,
    windSpeed: 12,
    recommendation,
    suggestedDishes
  };
}

// ─── RESERVAS (localStorage) ─────────────────────────────
export function getReservations(): Reservation[] {
  try {
    const stored = localStorage.getItem('pense_logico_reservations');
    if (stored) return JSON.parse(stored);
  } catch (e) { /* ignore */ }

  // Dados de exemplo
  const defaultReservations: Reservation[] = [
    {
      id: 'res-101',
      customerName: 'Mateus Manuel Domingos',
      customerPhone: '+244 923 456 789',
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      time: '20:00',
      guestsCount: 4,
      specialRequests: 'Mesa na esplanada virada para a Marginal de Luanda.',
      status: 'confirmada',
      createdAt: new Date().toISOString()
    }
  ];
  localStorage.setItem('pense_logico_reservations', JSON.stringify(defaultReservations));
  return defaultReservations;
}

export function saveReservation(res: Omit<Reservation, 'id' | 'status' | 'createdAt'>): Reservation {
  const reservations = getReservations();
  const newRes: Reservation = {
    ...res,
    id: `res-${Math.floor(1000 + Math.random() * 9000)}`,
    status: 'confirmada',
    createdAt: new Date().toISOString()
  };
  reservations.push(newRes);
  localStorage.setItem('pense_logico_reservations', JSON.stringify(reservations));
  return newRes;
}

// ─── DOCUMENTOS RAG (localStorage) ───────────────────────
export function getRAGDocuments() {
  try {
    const stored = localStorage.getItem('pense_logico_rag_docs');
    if (stored) return JSON.parse(stored);
  } catch (e) { /* ignore */ }

  // 2 documentos pré-carregados
  const preloaded = [
    {
      id: 'doc-pre1',
      name: 'Cardapio_Sabor_Luanda_Angola_2026.txt',
      type: 'txt' as const,
      size: 2048,
      uploadDate: new Date().toLocaleDateString('pt-BR'),
      chunksCount: 4,
      content: `DOCUMENTO OFICIAL DE DIRETRIZES E CARDÁPIO EM KWANZAS (AOA)
RESTAURANTE & SUPERMERCADO GOURMET PENSE LÓGICO SABORES LUANDA

1. CARDÁPIO EXECUTIVO E PRATOS TÍPICOS DE ANGOLA
- Muamba de Galinha com Funje de Mandioca: Preço Kz 14.500,00 AOA.
- Mufete de Cacusso Grelhado da Ilha de Luanda: Preço Kz 16.500,00 AOA.
- Caldeirada de Cabrito da Huíla: Preço Kz 18.500,00 AOA.
- Choco Grelhado de Benguela: Preço Kz 12.000,00 AOA.

2. PROMOÇÕES DA SEMANA
- Sexta-Feira do Mufete: 15% de desconto.
- Quarta-Feira Kwanza Verde: Kit Hortifruti com brinde.

3. REGRAS DE ALERGÊNICOS
- A maioria dos pratos usa fuba de mandioca e é 100% livre de glúten.
- Alergia a amendoim (ginguba): atenção às saladas e Choco.

4. LOCALIZAÇÃO
- Unidade Talatona: Rua do Lucrecinho, Edifício Pense Lógico Sabores.
- Unidade Marginal de Luanda: Avenida 4 de Fevereiro.`,
      chunks: [
        { id: 'chunk-1', docId: 'doc-pre1', docName: 'Cardapio_Sabor_Luanda_Angola_2026.txt', pageNumber: 1, text: 'Muamba de Galinha com Funje de Mandioca: Preço Kz 14.500,00 AOA. Mufete de Cacusso Grelhado: Preço Kz 16.500,00 AOA.', tokensCount: 20 },
        { id: 'chunk-2', docId: 'doc-pre1', docName: 'Cardapio_Sabor_Luanda_Angola_2026.txt', pageNumber: 2, text: 'Promoções: Sexta-Feira do Mufete 15% desconto, Quarta Kwanza Verde.', tokensCount: 15 },
        { id: 'chunk-3', docId: 'doc-pre1', docName: 'Cardapio_Sabor_Luanda_Angola_2026.txt', pageNumber: 3, text: 'Pratos naturalmente sem glúten. Alergia a ginguba.', tokensCount: 10 },
        { id: 'chunk-4', docId: 'doc-pre1', docName: 'Cardapio_Sabor_Luanda_Angola_2026.txt', pageNumber: 4, text: 'Unidades em Talatona e Marginal de Luanda.', tokensCount: 10 }
      ],
      isPreloaded: true
    },
    {
      id: 'doc-pre2',
      name: 'Guia_Receitas_Tradicionais_Angola.txt',
      type: 'txt' as const,
      size: 1536,
      uploadDate: new Date().toLocaleDateString('pt-BR'),
      chunksCount: 3,
      content: `MANUAL DE RECEITAS TRADICIONAIS DO CHEF ANGOLANO (PENSE LÓGICO SABORES)

RECEITA: MUAMBA DE GALINHA ANGOLANA COM FUNJE
Rendimento: 4 pessoas | Tempo: 45 min
Ingredientes: Galinha, 200ml Óleo de Palma (Dendém), 15 Quiabos, Abóbora, Cebola, Alho, 500g Fuba de Mandioca.
Modo: Tempere a galinha, refogue no dendém, cozinhe 25 min, junte quiabos e abóbora.

RECEITA: MUFETE DE CACUSSO
Rendimento: 3 porções | Tempo: 30 min
Ingredientes: 2 Cacusso frescos, 300g Feijão, Bananas pão, Farofa de Kizaka, Molho Misto.`,
      chunks: [
        { id: 'chunk-5', docId: 'doc-pre2', docName: 'Guia_Receitas_Tradicionais_Angola.txt', pageNumber: 1, text: 'Muamba de Galinha: galinha, dendém, quiabos, fuba de mandioca. 45 min.', tokensCount: 15 },
        { id: 'chunk-6', docId: 'doc-pre2', docName: 'Guia_Receitas_Tradicionais_Angola.txt', pageNumber: 2, text: 'Mufete de Cacusso: cacusso fresco, feijão, banana pão, kizaka. 30 min.', tokensCount: 15 },
        { id: 'chunk-7', docId: 'doc-pre2', docName: 'Guia_Receitas_Tradicionais_Angola.txt', pageNumber: 3, text: 'Tempere a galinha, refogue no dendém, cozinhe 25 min.', tokensCount: 10 }
      ],
      isPreloaded: true
    }
  ];

  localStorage.setItem('pense_logico_rag_docs', JSON.stringify(preloaded));
  return preloaded;
}

export function addRAGDocument(doc: any) {
  const docs = getRAGDocuments();
  docs.push(doc);
  localStorage.setItem('pense_logico_rag_docs', JSON.stringify(docs));
}

export function deleteRAGDocument(id: string) {
  const docs = getRAGDocuments().filter((d: any) => d.id !== id);
  localStorage.setItem('pense_logico_rag_docs', JSON.stringify(docs));
  return docs;
}

// ─── MOTOR DE RESPOSTAS DO CHAT ─────────────────────────
export function generateResponse(prompt: string, city: string = 'Luanda'): {
  text: string;
  recipeCard?: Recipe;
  menuItemCard?: MenuItem;
  weatherContext?: WeatherData;
} {
  const lowerPrompt = prompt.toLowerCase().trim();

  // 1. Saudacões básicas
  if (/^(ola|oi|olá|hey|bom dia|boa tarde|boa noite|tudo bem|como vai)/.test(lowerPrompt)) {
    const hora = new Date().getHours();
    let saudacao = 'Boa noite';
    if (hora < 12) saudacao = 'Bom dia';
    else if (hora < 18) saudacao = 'Boa tarde';

    return {
      text: `${saudacao}! Seja muito bem-vindo ao Restaurante e Supermercado Gourmet Pense Lógico Sabores em Luanda, Angola! 🇦🇴\n\nComo posso ajudá-lo hoje, kamba? Posso falar sobre:\n• 🍲 Receitas tradicionais angolanas (Muamba, Mufete, Calulu, Caldeirada...)\n• 🛒 Onde encontrar ingredientes em Luanda\n• ⏱️ Tempo de preparo e dicas do chef\n• 🍻 Harmonização de bebidas com pratos\n• 🥗 Pratos veganos, vegetarianos e sem glúten\n• 📜 Histórias e tradições da gastronomia angolana\n• 📅 Reservas, horários e preços em Kwanzas\n• 🌤️ Sugestões baseadas no clima de Luanda\n\nDigite a sua pergunta!`
    };
  }

  // 2. Procurar item específico no cardápio
  const foundMenu = INITIAL_MENU.find(m => lowerPrompt.includes(m.name.toLowerCase().substring(0, 12)));
  if (foundMenu) {
    return {
      text: `📋 **${foundMenu.name}**\nPreço: Kz ${foundMenu.price.toLocaleString('pt-AO')},00 AOA\n\n${foundMenu.description}\n\nTempo de preparo: ${foundMenu.prepTimeMinutes || 15} minutos.\n🍷 Harmonização: ${foundMenu.pairing || 'Consulte o atendente'}`,
      menuItemCard: foundMenu
    };
  }

  // 3. Procurar receita específica
  const foundRecipe = RECIPES_DATABASE.find(r => lowerPrompt.includes(r.title.toLowerCase().substring(0, 10)) || (lowerPrompt.includes('receita') && lowerPrompt.includes(r.title.toLowerCase().split(' ')[0].toLowerCase())));
  if (foundRecipe) {
    return {
      text: `👨‍🍳 **${foundRecipe.title}**\n${foundRecipe.description}\n\n**Ingredientes:**\n${foundRecipe.ingredients.map(i => `- ${i}`).join('\n')}\n\n**Modo de Preparo:**\n${foundRecipe.instructions.map((step, i) => `${i + 1}. ${step}`).join('\n')}\n\nDica do chef: ${foundRecipe.chefTips}`,
      recipeCard: foundRecipe
    };
  }

  // 4. Muamba
  if (lowerPrompt.includes('muamba')) {
    return { text: 'A Muamba de Galinha é o **prato nacional de Angola**! 🇦🇴 É preparada com galinha rija cozinhada em óleo de palma (dendém), alho, gindo picante e quiabos tenros. Acompanha funje de mandioca cremoso.\n\n**Preço:** Kz 14.500,00 AOA\n**Tempo de preparo:** 35 minutos\n**Harmonização:** Cerveja Cuca gelada ou Suco Natural de Múcua\n\n🔎 Quer a receita completa? Digite "receita muamba"' };
  }

  // 5. Mufete / Cacusso
  if (lowerPrompt.includes('mufete') || lowerPrompt.includes('cacusso')) {
    return { text: 'O **Mufete de Cacusso** é a especialidade da Ilha de Luanda! 🐟 Peixe cacusso fresco grelhado na brasa de carvão, acompanhado de feijão de óleo de palma, farofa de kizaka, banana pão assada e molho de cebola com gindo.\n\n**Preço:** Kz 16.500,00 AOA\n**Tempo de preparo:** 25 minutos\n**Dica:** Tem promoção à sexta-feira — 15% de desconto!' };
  }

  // 6. Caldeirada
  if (lowerPrompt.includes('caldeirada')) {
    return { text: 'A **Caldeirada de Cabrito da Huíla** é um prato reconfortante das terras altas de Angola! 🐐 Cabrito marinado em vinho tinto, alho, louro, pimentão e batata doce, cozinhado lentamente.\n\n**Preço:** Kz 18.500,00 AOA\n**Tempo de preparo:** 40 minutos\n**Harmonização:** Vinho Tinto Reserva Alentejano ou Dão' };
  }

  // 7. Choco
  if (lowerPrompt.includes('choco')) {
    return { text: 'O **Choco Grelhado de Benguela** é uma especialidade da costa atlântica! 🦑 Choco fresco temperado com limão e alho, grelhado na brasa e salpicado com ginguba torrada moída.\n\n**Preço:** Kz 12.000,00 AOA\n**Tempo de preparo:** 18 minutos\n**Harmonização:** Drink Kissangua Tradicional ou Vinho Verde' };
  }

  // 8. Calulu
  if (lowerPrompt.includes('calulu')) {
    return { text: 'O **Calulu de Peixe e Camarão do Bengo** é um prato cheio de sabor do mar! 🐟 Leva peixe seco, camarão fresco, quiabo, berinjela, tomate e óleo de palma.\n\n**Preço:** Kz 17.500,00 AOA\n**Tempo de preparo:** 50 minutos\n**Dica do chef:** Demolhe o peixe seco por 30min antes de cozinhar para amolecer.' };
  }

  // 9. Tomate
  if (lowerPrompt.includes('tomate')) {
    return { text: '🍅 **Onde encontrar tomate fresco em Luanda?**\n\nO melhor tomate fresco de rama está disponível:\n• **Mercado do Kinaxixe** — tomate orgânico direto do produtor\n• **Mercado da Maianga** — preço popular\n• **Supermercado Kero** — tomate importado\n• **Nosso Supermercado Gourmet** — tomate do Huambo (Kz 850/kg)\n\nO tomate é base da culinária angolana! Usamos no Calulu, Muamba, Caldeirada e molhos.' };
  }

  // 10. Reserva / Mesa
  if (lowerPrompt.includes('reserva') || lowerPrompt.includes('mesa') || lowerPrompt.includes('reservar')) {
    return { text: '📅 **Reservas no Pense Lógico Sabores**\n\nPara reservar uma mesa, acesse a aba "Reservas Luanda" no menu superior e preencha:\n• Nome completo\n• Telefone (+244)\n• Data e horário\n• Número de pessoas\n\n📍 Unidades:\n• Talatona (Via AL16): 11h30 - 23h30\n• Marginal de Luanda (Avenida 4 de Fevereiro)\n\nA confirmação é imediata e gratuita! 🎉' };
  }

  // 11. Horário / Funcionamento
  if (lowerPrompt.includes('horário') || lowerPrompt.includes('horario') || lowerPrompt.includes('funciona') || lowerPrompt.includes('aberto') || lowerPrompt.includes('abre')) {
    return { text: '🕐 **Horários do Pense Lógico Sabores**\n\n• **Unidade Talatona:** Segunda a Sábado, 11h30 às 23h30 | Domingos, 12h às 18h\n• **Unidade Marginal de Luanda:** Diariamente, 12h às 23h\n• **Supermercado Gourmet:** Segunda a Sábado, 08h às 22h\n\nEntregas em Talatona, Maianga, Alvalade e Miramar 🚚' };
  }

  // 12. Localização / Onde fica
  if (lowerPrompt.includes('localiza') || (lowerPrompt.includes('onde') && !lowerPrompt.includes('comprar') && !lowerPrompt.includes('encontrar'))) {
    return { text: '📍 **Onde estamos?**\n\n• **Unidade Talatona:** Rua do Lucrecinho, Edifício Pense Lógico Sabores, Talatona, Luanda\n• **Unidade Marginal:** Avenida 4 de Fevereiro, de frente para a Baía de Luanda\n• **Miramar:** Próximo ao Miramar Shopping\n\nVenha nos visitar para uma experiência gastronômica angolana inesquecível! 🇦🇴' };
  }

  // 13. Preços / Kwanzas
  if (lowerPrompt.includes('preço') || lowerPrompt.includes('preco') || lowerPrompt.includes('quanto custa') || lowerPrompt.includes('kwanzas') || lowerPrompt.includes('kz ') || lowerPrompt.includes('aoa')) {
    return { text: `💰 **Preços em Kwanzas (AOA)**\n\nDestaques do cardápio:\n• Muamba de Galinha: Kz 14.500,00 AOA\n• Mufete de Cacusso: Kz 16.500,00 AOA\n• Caldeirada de Cabrito: Kz 18.500,00 AOA\n• Calulu de Peixe: Kz 17.500,00 AOA\n• Kizaka com Carne Seca: Kz 13.500,00 AOA\n• Feijão de Óleo de Palma: Kz 11.000,00 AOA\n• Arroz de Coco com Camarão: Kz 19.000,00 AOA\n• Choco Grelhado: Kz 12.000,00 AOA\n• Cocada Amarela: Kz 5.500,00 AOA\n• Kit Hortifruti do Huambo: Kz 12.500,00 AOA\n\nAceitamos dinheiro (Kwanza), Multicaixa e cartões! 💳` };
  }

  // 14. Clima / Temperatura
  if (lowerPrompt.includes('clima') || lowerPrompt.includes('temperatura') || lowerPrompt.includes('tempo') && (lowerPrompt.includes('luanda') || lowerPrompt.includes('cidade'))) {
    const w = getWeatherForCity(city);
    return { text: `🌤️ **Clima em ${w.city}**: ${w.temperature}°C, ${w.condition}\n\n${w.recommendation}`, weatherContext: w };
  }

  // 15. Promoção / Desconto
  if (lowerPrompt.includes('promoção') || lowerPrompt.includes('promocao') || lowerPrompt.includes('desconto') || lowerPrompt.includes('oferta')) {
    const promos = INITIAL_MENU.filter(m => m.isPromotion);
    if (promos.length > 0) {
      return { text: '🎉 **Promoções em destaque:**\n' + promos.map(p => `• **${p.name}**: ${p.promotionDetails || `Kz ${p.price.toLocaleString('pt-AO')},00 AOA`}`).join('\n') };
    }
    return { text: 'No momento não há promoções ativas, mas acompanhe nosso cardápio que sempre temos novidades!' };
  }

  // 16. Supermercado
  if (lowerPrompt.includes('supermercado') || lowerPrompt.includes('mercado') || lowerPrompt.includes('comprar') || lowerPrompt.includes('produto')) {
    return { text: '🛒 **Supermercado Gourmet Pense Lógico Sabores**\n\nOferecemos:\n• 🥬 Hortifruti orgânico do Huambo (mandioca, batata doce, banana pão, tomate)\n• 🥩 Carnes angolanas selecionadas\n• 🧀 Queijos artesanais e vinhos importados\n• 🌿 Temperos angolanos (gindo, dendém, ginguba)\n• 🥤 Sucos naturais de múcua e maracujá\n• 🍺 Cerveja Cuca e Nocal\n\nVisite a aba "Cardápio AOA" para ver todos os produtos!' };
  }

  // 17. Pagamento
  if (lowerPrompt.includes('pagamento') || lowerPrompt.includes('cartão') || lowerPrompt.includes('cartao') || lowerPrompt.includes('dinheiro') || lowerPrompt.includes('multicaixa')) {
    return { text: '💳 **Formas de pagamento**\n\nAceitamos:\n• 💵 Dinheiro (Kwanza AOA)\n• 💳 Multicaixa (débito)\n• 💳 Cartões de Crédito (Visa, Mastercard)\n• 📱 Transferência Bancária\n\nPague em Kwanzas (AOA) — todos os preços no cardápio!' };
  }

  // 18. Entrega / Delivery
  if (lowerPrompt.includes('entrega') || lowerPrompt.includes('delivery') || lowerPrompt.includes('entregar') || lowerPrompt.includes('levar')) {
    return { text: '🚚 **Entregas em Luanda**\n\nFazemos entregas em:\n• Talatona\n• Maianga\n• Alvalade\n• Miramar\n• Viana\n\n⏱️ Tempo médio: 40 a 60 minutos\n📞 Peça pelo chat ou visite a aba "Reservas Luanda"' };
  }

  // 19. Vegano / Vegetariano / Glúten / Dieta
  if (lowerPrompt.includes('vegano') || lowerPrompt.includes('vegetariano') || lowerPrompt.includes('vegano') || lowerPrompt.includes('glúten') || lowerPrompt.includes('gluten') || lowerPrompt.includes('dieta') || lowerPrompt.includes('alergia') || lowerPrompt.includes('lactose') || lowerPrompt.includes('celíaco') || lowerPrompt.includes('celiaco') || lowerPrompt.includes('sem gluten') || lowerPrompt.includes('sem glúten')) {
    return { text: '🥗 **Opções para todas as dietas!**\n\n**Sem Glúten (naturalmente):**\n• Muamba de Galinha ✅\n• Mufete de Cacusso ✅\n• Caldeirada de Cabrito ✅\n• Calulu de Peixe ✅\n• Kizaka com Carne Seca ✅\n• Feijão de Óleo de Palma ✅\n\n**Vegano:**\n• Feijão de Óleo de Palma (Kz 11.000)\n• Mufete Vegano de Feijão e Abacate (Kz 13.500)\n• Salada Tropical de Cabinda (Kz 8.500)\n• Kissangua de Milho (Kz 4.500)\n\n**Sem Lactose:**\n• A maioria dos pratos tradicionais é naturalmente sem lactose!\n\nUse os filtros no "Cardápio AOA" para encontrar a opção ideal! 🌿' };
  }

  // 20. Ingredientes tradicionais
  if (lowerPrompt.includes('ingrediente') || lowerPrompt.includes('ingredientes') || (lowerPrompt.includes('o que') && (lowerPrompt.includes('é') || lowerPrompt.includes('e'))) && lowerPrompt.includes('angola')) {
    return { text: '🥘 **Ingredientes tradicionais angolanos**\n\n• **Dendém**: óleo de palma que dá cor e sabor à Muamba\n• **Gindo**: pimenta angolana típica\n• **Quiabo**: vegetal usado no Calulu e Muamba\n• **Funje**: massa de mandioca ou milho, acompanhamento nacional\n• **Kizaka**: folhas de mandioca refogadas\n• **Múcua**: fruto do baobá, usado em sucos e doces\n• **Ginguba**: amendoim torrado\n• **Cacusso**: peixe típico da costa de Luanda\n• **Fubá**: farinha fina de mandioca ou milho\n• **Banana pão**: banana da terra assada\n\nQuer saber mais sobre algum ingrediente específico?' };
  }

  // 21. Onde comprar ingredientes
  if ((lowerPrompt.includes('onde') || lowerPrompt.includes('aonde')) && (lowerPrompt.includes('comprar') || lowerPrompt.includes('encontrar') || lowerPrompt.includes('tem') || lowerPrompt.includes('adquirir') || lowerPrompt.includes('vende'))) {
    return { text: '🛍️ **Onde encontrar ingredientes em Luanda**\n\n• **Tomate fresco**: Mercado do Kinaxixe, Mercado da Maianga, Supermercado Kero\n• **Óleo de palma (dendém)**: Supermercado Kero, Shoprite, Pão de Açúcar\n• **Quiabo e kizaka**: Mercado do Kinaxixe, Mercado de Talatona\n• **Cacusso fresco**: Mercado da Ilha de Luanda, Mercado do Corimba\n• **Múcua**: Mercado do Kinaxixe (agosto a outubro)\n• **Ginguba torrada**: Supermercados e quinquelarias em Talatona\n• **Fubá de mandioca**: Mercado do Huambo (no Supermercado Gourmet)\n• **Cerveja Cuca**: Qualquer supermercado em Luanda' };
  }

  // 22. Tempo de preparo
  if (lowerPrompt.includes('tempo') || lowerPrompt.includes('demora') || lowerPrompt.includes('preparo') || lowerPrompt.includes('minuto') || lowerPrompt.includes('minutos')) {
    return { text: '⏱️ **Tempos de preparo dos nossos pratos:**\n\n• Muamba de Galinha: **35 minutos**\n• Mufete de Cacusso: **25 minutos**\n• Caldeirada de Cabrito: **40 minutos**\n• Calulu de Peixe e Camarão: **50 minutos**\n• Kizaka com Carne Seca: **30 minutos**\n• Feijão de Óleo de Palma: **45 minutos**\n• Arroz de Coco com Camarão: **35 minutos**\n• Canja de Galinha: **50 minutos**\n• Choco Grelhado: **18 minutos**\n• Cocada Amarela: **15 minutos**\n• Bolo de Fuba: **20 minutos**\n\nO tempo pode variar conforme a quantidade!' };
  }

  // 23. Harmonização / Bebida / Cerveja / Vinho
  if (lowerPrompt.includes('harmoniza') || (lowerPrompt.includes('bebida') && !lowerPrompt.includes('supermercado')) || lowerPrompt.includes('cerveja') || lowerPrompt.includes('vinho') || lowerPrompt.includes('suco') || lowerPrompt.includes('refrigerante')) {
    return { text: '🍻 **Harmonizações recomendadas:**\n\n• **Muamba de Galinha** → Cerveja Cuca gelada ou Suco de Múcua\n• **Mufete de Cacusso** → Vinho Branco Seco ou Cerveja Nocal\n• **Caldeirada de Cabrito** → Vinho Tinto Reserva (Alentejano)\n• **Calulu de Peixe** → Cerveja Cuca ou Vinho Verde\n• **Choco Grelhado** → Drink Kissangua ou Vinho Verde\n• **Arroz de Coco com Camarão** → Vinho Branco Seco\n• **Kizaka com Carne Seca** → Cerveja ou Vinho Tinto jovem\n• **Feijão de Óleo de Palma** → Suco de Abacaxi ou Cerveja\n• **Cocada Amarela** → Café de Amboim ou Licor de Múcua\n• **Bolo de Fuba** → Café de Amboim ou Chá de Múcua' };
  }

  // 24. Dicas do Chef
  if (lowerPrompt.includes('dica') || lowerPrompt.includes('chef') || lowerPrompt.includes('segredo') || lowerPrompt.includes('truque') || lowerPrompt.includes('como fazer')) {
    return { text: '👨‍🍳 **Dicas do Chef Pense Lógico Sabores:**\n\n1. **Muamba perfeita**: mantenha o fogo brando e use dendém puríssimo\n2. **Mufete autêntico**: grelhe o cacusso em brasa de carvão sem pressa\n3. **Calulu saboroso**: demolhe o peixe seco por 30min antes de cozinhar\n4. **Funje sem grumos**: misture o fubá com água fria antes de levar ao fogo\n5. **Molho de cebola para Mufete**: pique em cubos bem pequenos e deixe descansar 10min com limão\n6. **Cozinhar mandioca**: coloque sal na água para ficar mais saborosa\n7. **Conservar dendém**: guarde em frasco escuro longe da luz para não oxidar\n8. **Arroz de coco**: use leite de coco fresco para sabor mais autêntico' };
  }

  // 25. História / Origem / Tradição / Cultura
  if (lowerPrompt.includes('história') || lowerPrompt.includes('historia') || lowerPrompt.includes('origem') || lowerPrompt.includes('tradição') || lowerPrompt.includes('tradicao') || lowerPrompt.includes('cultura')) {
    return { text: '📚 **História e tradição da culinária angolana:**\n\n• A **Muamba** é o prato nacional de Angola, com raízes nas tribos do interior. O dendém (óleo de palma) é usado há séculos.\n• O **Mufete** é a especialidade da Ilha de Luanda, consumido pelos pescadores há gerações.\n• A **Caldeirada de Cabrito** vem da Huíla, onde o cabrito é criado solto no planalto.\n• O **Calulu do Bengo** é um prato de influência portuguesa e africana, combinando peixe seco com quiabo.\n• A **Kizaka** é um prato do planalto central, com mandioca cultivada no Huambo.\n• A **Múcua** (fruto do baobá) é símbolo da Angola rural, consumida há gerações em sucos e doces.\n\nA gastronomia angolana é uma fusão rica de sabores africanos, portugueses e brasileiros! 🇦🇴' };
  }

  // 26. Kissangua
  if (lowerPrompt.includes('kissangua')) {
    return { text: '🍹 **Kissangua** é uma bebida tradicional angolana fermentada de milho, refrescante e nutritiva! É servida gelada, muitas vezes com um toque de amendoim torrado.\n\n**Preço:** Kz 4.500,00 AOA\n**Combina com:** Mufete e pratos da costa\n\nÉ uma bebida ancestral, consumida há gerações em Angola!' };
  }

  // 27. Receita genérica
  if (lowerPrompt.includes('receita') || lowerPrompt.includes('receitas') || lowerPrompt.includes('como preparar') || lowerPrompt.includes('modo de preparo')) {
    return { text: '📖 **Receitas tradicionais angolanas disponíveis:**\n\n• **Muamba de Galinha** — Galinha, dendém, quiabo, funje. 45 min, 4 pessoas. (Kz 14.500)\n• **Mufete de Cacusso** — Peixe grelhado, feijão de palma, banana pão. 30 min. (Kz 16.500)\n• **Calulu de Peixe e Camarão** — Peixe seco, camarão, quiabo, dendém. 55 min. (Kz 17.500)\n• **Mufete Vegano** — Feijão, abacate, banana pão. 25 min. (Kz 13.500)\n• **Canja de Galinha** — Galinha, arroz, cenoura, coentros. 50 min. (Kz 6.500)\n• **Kizaka com Carne Seca** — Kizaka, carne seca, amendoim. 30 min. (Kz 13.500)\n• **Feijão de Óleo de Palma** — Feijão preto, dendém. 45 min. (Kz 11.000)\n• **Arroz de Coco com Camarão** — Arroz, coco, camarão. 35 min. (Kz 19.000)\n\nPeça a receita completa de qualquer uma delas!' };
  }

  // 28. Bolo / Sobremesa / Doce
  if (lowerPrompt.includes('bolo') || lowerPrompt.includes('sobremesa') || lowerPrompt.includes('doce') || lowerPrompt.includes('cocada')) {
    return { text: '🍰 **Sobremesas típicas angolanas:**\n\n• **Cocada Amarela de Luanda** — Coco ralado, gemas, açúcar e canela. Servida morna com sorvete de múcua. Kz 5.500\n• **Bolo de Fuba de Mandioca com Múcua** — Bolo fofo de fuba com polpa de múcua e coco. Kz 4.000\n\n⏱️ Tempo de preparo:\n• Cocada: 15 minutos\n• Bolo de Fuba: 20 minutos\n\nAcompanha Café de Amboim ou Licor de Múcua! ☕' };
  }

  // 29. Obrigado / Agradecimento
  if (lowerPrompt.includes('obrigado') || lowerPrompt.includes('obrigada') || lowerPrompt.includes('valeu') || lowerPrompt.includes('brigado') || lowerPrompt.includes('thanks') || lowerPrompt.includes('thank')) {
    return { text: '🙏 **Obrigado pela preferência, kamba!**\n\nEstamos sempre à disposição para ajudar com:\n• Mais receitas e dicas da culinária angolana\n• Informações sobre ingredientes e onde encontrar\n• Reservas para eventos especiais\n• Sugestões do chef para o seu paladar\n\n**Pense Lógico Sabores** — O sabor de Angola na sua mesa! 🇦🇴🍽️\n\nVolte sempre que precisar!' };
  }

  // 30. Catch-all para culinária angolana
  const culinaryKeywords = /comida|comer|cozinh[ae]r?|grelhad[ao]|assad[ao]|cozid[ao]|frit[ao]|peixe|carne|frango|marisco|sopa|salada|lanche|almoç[oa]|jantar|petisco|tira[-\s]?gosto|porção|porcao|acompanhamento|prato|menu|cardápio|cardapio|culin[áa]ria|gastronomia|angolan[ao]|petisqueira|petiscaria|restaurante|almoco|janta|café da manhã|cafe da manha|café|cafezinho/i;
  
  if (culinaryKeywords.test(lowerPrompt)) {
    const categories = [...new Set(INITIAL_MENU.map(m => m.category))];
    return {
      text: `🥘 **Culinária Angolana — Pense Lógico Sabores** 🇦🇴\n\nTemos uma variedade incrível de pratos e produtos angolanos! Veja as categorias disponíveis:\n\n${categories.map(c => {
        const items = INITIAL_MENU.filter(m => m.category === c);
        const catName = c.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        return `• **${catName}** (${items.length} itens): ${items.slice(0, 3).map(i => i.name.length > 30 ? i.name.substring(0, 30) + '...' : i.name).join(' | ')}`;
      }).join('\n')}\n\n💰 Todos os preços em **Kwanzas (AOA)**\n\nPergunte-me sobre:\n• Uma receita específica\n• Onde encontrar ingredientes\n• Tempo de preparo e dicas\n• Harmonização de bebidas\n• Pratos veganos e sem glúten\n• Histórias da gastronomia\n\nDigite o que deseja saber! 😊`
    };
  }

  // 31. Fallback padrão
  return {
    text: `Kamba, não encontrei essa informação específica, mas posso ajudá-lo com vários assuntos sobre culinária angolana! 😊\n\n**Experimente perguntar:**\n• "Qual o preço da Muamba?"\n• "Como fazer Mufete de Cacusso?"\n• "Onde comprar tomate em Luanda?"\n• "Tem receita vegana?"\n• "Quanto tempo demora a Caldeirada?"\n• "O que é Kissangua?"\n• "História da Muamba"\n• "Dica do chef"\n• "Onde fica o restaurante?"\n\nOu então navegue pelas abas: Cardápio AOA, Reservas, Culinária 🇦🇴`
  };
}

// ─── BUSCA SEMÂNTICA RAG ─────────────────────────────────
export function searchRAGChunks(query: string) {
  const docs = getRAGDocuments();
  const queryTerms = query.toLowerCase().split(/\s+/).filter(t => t.length > 2);
  const results: DocumentChunk[] = [];

  docs.forEach((doc: any) => {
    if (doc.chunks) {
      doc.chunks.forEach((chunk: DocumentChunk) => {
        const text = chunk.text.toLowerCase();
        if (queryTerms.some(term => text.includes(term))) {
          results.push(chunk);
        }
      });
    }
  });

  return results;
}

