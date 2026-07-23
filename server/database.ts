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
    id: 'item-5',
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
    id: 'item-6',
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
    id: 'item-7',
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
    id: 'item-8',
    category: 'bebidas',
    name: 'Garrafa de Vinho Português Reserva Douro Superior 2021',
    description: 'Vinho tinto encorpado selecionado para harmonização perfeita com pratos encorpados como Caldeirada e Muamba.',
    price: 24000,
    ingredients: ['Uvas Touriga Nacional e Tinta Roriz'],
    allergens: ['Sulfitos'],
    dietary: ['vegan', 'gluten_free', 'lactose_free'],
    isPromotion: true,
    promotionDetails: 'Happy Hour Luanda (17h-20h): 20% de desconto na garrafa!',
    imageUrl: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=600&auto=format&fit=crop&q=80'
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

