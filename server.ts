import express from 'express';
import path from 'path';
import multer from 'multer';
import {
  seedPreloadedDocs,
  addDocumentToRAG,
  getAllRAGDocuments,
  deleteRAGDocument,
  retrieveRelevantChunks
} from './server/ragEngine.js';
import { fetchLiveWeather } from './server/weatherService.js';
import { INITIAL_MENU, RECIPES_DATABASE, RESERVATIONS_DB, addReservation } from './server/database.js';
import { executeAngolaPipeline } from './server/angolaPipeline.js';

export async function createApp() {
  const app = express();

  app.use(express.json({ limit: '20mb' }));
  app.use(express.urlencoded({ extended: true, limit: '20mb' }));

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 15 * 1024 * 1024 }
  });

  seedPreloadedDocs().catch(err => console.error('Error seeding initial RAG docs:', err));

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'Pense Lógico Sabores - Restaurante & Supermercado Gourmet', timestamp: new Date().toISOString() });
  });

  app.get('/api/rag/documents', (req, res) => {
    const docs = getAllRAGDocuments();
    res.json({ documents: docs.map(d => ({ id: d.id, name: d.name, type: d.type, size: d.size, uploadDate: d.uploadDate, chunksCount: d.chunksCount, isPreloaded: d.isPreloaded })) });
  });

  app.post('/api/rag/upload', upload.single('file'), async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ error: 'Nenhum arquivo enviado.' });
      const newDoc = await addDocumentToRAG(req.file.originalname, req.file.buffer, req.file.mimetype || 'application/octet-stream');
      res.json({ message: 'Documento indexado no RAG com sucesso!', document: { id: newDoc.id, name: newDoc.name, type: newDoc.type, chunksCount: newDoc.chunksCount, uploadDate: newDoc.uploadDate } });
    } catch (error: any) {
      console.error('RAG Upload Error:', error);
      res.status(500).json({ error: error.message || 'Falha ao processar e indexar documento.' });
    }
  });

  app.delete('/api/rag/documents/:id', (req, res) => {
    const success = deleteRAGDocument(req.params.id);
    if (success) res.json({ message: 'Documento removido com sucesso.' });
    else res.status(404).json({ error: 'Documento não encontrado.' });
  });

  app.post('/api/weather', async (req, res) => {
    const city = req.body?.city || 'Luanda';
    const data = await fetchLiveWeather(city);
    res.json(data);
  });

  app.get('/api/db/menu', (req, res) => res.json(INITIAL_MENU));
  app.get('/api/db/recipes', (req, res) => res.json(RECIPES_DATABASE));
  app.get('/api/db/reservations', (req, res) => res.json(RESERVATIONS_DB));

  app.post('/api/db/reservations', (req, res) => {
    try {
      const { customerName, customerPhone, date, time, guestsCount, specialRequests } = req.body;
      if (!customerName || !customerPhone || !date || !time || !guestsCount) return res.status(400).json({ error: 'Preencha todos os campos obrigatórios da reserva.' });
      const newRes = addReservation({ customerName, customerPhone, date, time, guestsCount: Number(guestsCount), specialRequests });
      res.json({ message: 'Reserva realizada e confirmada no banco de dados com sucesso!', reservation: newRes });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/chat', async (req, res) => {
    try {
      const { prompt, city = 'Luanda' } = req.body;
      if (!prompt || typeof prompt !== 'string') return res.status(400).json({ error: 'Prompt é obrigatório.' });

      const lowerPrompt = prompt.toLowerCase();
      const pipelineResult = await executeAngolaPipeline(prompt, city);
      const { weather, ragResult } = pipelineResult;

      let ragContextString = '';
      if (ragResult.chunks.length > 0) {
        ragContextString = ragResult.chunks.map((c, idx) => `--- DOCUMENTO RAG #${idx + 1} [Arquivo: "${c.docName}", Página: ${c.pageNumber || 1}] ---\n${c.text}`).join('\n\n');
      } else {
        ragContextString = 'Nenhum documento RAG relevante encontrado na base.';
      }

      let responseText = '';
      const foundMenu = INITIAL_MENU.find(m => lowerPrompt.includes(m.name.toLowerCase()));
      const foundRecipe = RECIPES_DATABASE.find(r => lowerPrompt.includes(r.title.toLowerCase().split(' ')[0]) || lowerPrompt.includes('receita'));

      if (foundMenu) {
        responseText = `📋 **${foundMenu.name}**\nPreço: Kz ${foundMenu.price.toLocaleString('pt-AO')},00 AOA\n\n${foundMenu.description}\n\nTempo de preparo: ${foundMenu.prepTimeMinutes || 15} minutos.`;
      } else if (foundRecipe) {
        responseText = `👨‍🍳 **${foundRecipe.title}**\n${foundRecipe.description}\n\n**Ingredientes:**\n${foundRecipe.ingredients.map(i => `- ${i}`).join('\n')}\n\n**Modo de Preparo:**\n${foundRecipe.instructions.map((step, i) => `${i + 1}. ${step}`).join('\n')}\n\nDica do chef: ${foundRecipe.chefTips}`;
      } else if (lowerPrompt.includes('reserva') || lowerPrompt.includes('mesa')) {
        responseText = 'Para reservar uma mesa no Pense Lógico Sabores, acesse a aba "Reservas Luanda" no menu superior e preencha o formulário com seu nome, telefone, data, hora e número de pessoas. A confirmação é imediata!';
      } else if (lowerPrompt.includes('horario') || lowerPrompt.includes('funciona') || lowerPrompt.includes('aberto')) {
        responseText = 'O Pense Lógico Sabores funciona todos os dias da semana. O atendimento é das 11h00 às 23h00 em Talatona e Marginal de Luanda.';
      } else if (lowerPrompt.includes('localizacao') || lowerPrompt.includes('onde') || lowerPrompt.includes('endereco')) {
        responseText = 'Estamos localizados em Luanda, Angola, com atendimento em Talatona, Miramar e Baixa de Luanda. Visite-nos para uma experiência gastronômica inesquecível!';
      } else if (lowerPrompt.includes('preco') || lowerPrompt.includes('quanto custa') || lowerPrompt.includes('kwanzas')) {
        responseText = `Todos os nossos preços são em Kwanzas (AOA). O cardápio completo inclui:\n${INITIAL_MENU.slice(0, 6).map(m => `• ${m.name}: Kz ${m.price.toLocaleString('pt-AO')},00 AOA`).join('\n')}\n\nConsulte o cardápio completo para mais opções!`;
      } else if (lowerPrompt.includes('clima') || lowerPrompt.includes('temperatura')) {
        responseText = `Em ${weather.city}, a temperatura atual é de ${weather.temperature}°C com ${weather.condition}. ${weather.recommendation}`;
      } else if (lowerPrompt.includes('muamba')) {
        responseText = 'A Muamba de Galinha é um prato tradicional angolano preparado com galinha, quiabo, dendém e farinha de mandioca. Acompanha funje cremoso. Preço: Kz 14.500,00 AOA.';
      } else if (lowerPrompt.includes('mufete') || lowerPrompt.includes('cacusso')) {
        responseText = 'O Mufete de Cacusso é um prato da Ilha de Luanda com peixe grelhado, feijão de palma, banana-pão, batata cozida e gindungo. Preço: Kz 16.500,00 AOA.';
      } else if (lowerPrompt.includes('caldeirada')) {
        responseText = 'A Caldeirada de Cabrito da Huíla é um prato reconfortante com cabrito marinado em vinho tinto, alho, louro, pimentão e batata doce. Preço: Kz 18.500,00 AOA.';
      } else if (lowerPrompt.includes('choco')) {
        responseText = 'O Choco Grelhado com Molho Misto e Ginguba Torrada é uma especialidade da costa de Benguela. Preço: Kz 12.000,00 AOA.';
      } else if (lowerPrompt.includes('promocao') || lowerPrompt.includes('desconto')) {
        const promos = INITIAL_MENU.filter(m => m.isPromotion);
        if (promos.length > 0) {
          responseText = '🎉 Promoções em destaque:\n' + promos.map(p => `• ${p.name}: ${p.promotionDetails || `Kz ${p.price.toLocaleString('pt-AO')},00 AOA`}`).join('\n');
        } else {
          responseText = 'No momento não há promoções ativas, mas acompanhe nosso cardápio que sempre temos novidades!';
        }
      } else if (lowerPrompt.includes('supermercado')) {
        responseText = 'Nosso Supermercado Gourmet oferece hortifruti do Huambo, produtos importados, vinhos, queijos artesanais, sucos naturais e muito mais. Visite a aba "Cardápio AOA" para ver todos os produtos!';
      } else if (lowerPrompt.includes('pagamento') || lowerPrompt.includes('cartao') || lowerPrompt.includes('dinheiro')) {
        responseText = 'Aceitamos pagamentos em Dinheiro (Kwanza), Multicaixa, Transferência Bancária e Cartões de Crédito/Débito.';
      } else if (lowerPrompt.includes('entrega')) {
        responseText = 'Fazemos entregas em Talatona, Maianga, Alvalade e Miramar. O tempo médio de entrega é de 40 a 60 minutos.';
      } else if (lowerPrompt.includes('vegetariano') || lowerPrompt.includes('vegano') || lowerPrompt.includes('gluten') || lowerPrompt.includes('dieta')) {
        responseText = 'Temos opções para todas as dietas! Temos pratos vegetarianos, veganos, sem glúten e low carb. Consulte a aba "Cardápio AOA" e use os filtros de restrição alimentar para encontrar o que melhor se adapta a você.';
      } else if (lowerPrompt.includes('obrigado') || lowerPrompt.includes('obrigada') || lowerPrompt.includes('valeu')) {
        responseText = 'Obrigado pela preferência! Estamos à disposição para qualquer outra dúvida. Kamba, volte sempre!';
      } else if (lowerPrompt.includes('bom dia')) {
        responseText = 'Bom dia! Seja bem-vindo ao Pense Lógico Sabores. Como posso ajudá-lo hoje?';
      } else if (lowerPrompt.includes('boa tarde')) {
        responseText = 'Boa tarde! Kamba, seja bem-vindo. Como posso ajudá-lo hoje?';
      } else if (lowerPrompt.includes('boa noite')) {
        responseText = 'Boa noite! Seja bem-vindo ao Pense Lógico Sabores. Estamos à disposição!';
      } else if (lowerPrompt.includes('receita') || lowerPrompt.includes('como fazer') || lowerPrompt.includes('preparar')) {
        responseText = `Temos várias receitas tradicionais angolanas disponíveis! Algumas delas:\n\n• Muamba de Galinha: prato nacional, preparado com galinha, dendém e quiabo. Preço: Kz 14.500,00 AOA.\n• Mufete de Cacusso: peixe grelhado com feijão de óleo de palma e banana pão. Preço: Kz 16.500,00 AOA.\n• Calulu de Peixe e Camarão: prato do Bengo com peixe seco e quiabo. Preço: Kz 17.500,00 AOA.\n• Mufete Vegano de Feijão: versão 100% vegetal com abacate e farofa. Preço: Kz 13.500,00 AOA.\n• Canja de Galinha Tradicional: reconfortante e nutritiva. Preço: Kz 6.500,00 AOA.\n\nPeça mais detalhes sobre qualquer uma delas!`;
      } else if (lowerPrompt.includes('onde') && (lowerPrompt.includes('comprar') || lowerPrompt.includes('encontrar') || lowerPrompt.includes('tem') || lowerPrompt.includes('adquirir'))) {
        responseText = `🍅 Ingredientes típicos e onde encontrar em Luanda:\n\n• Tomate fresco: Mercado do Kinaxixe, Mercado da Maianga e Supermercado Kero.\n• Óleo de palma (dendém): Supermercado Kero, Shoprite e Supermercado Pão de Açúcar.\n• Quiabo e kizaka: Mercado do Kinaxixe e Mercado Municipal de Talatona.\n• Cacusso fresco (peixe): Mercado da Ilha de Luanda e Mercado do Corimba.\n• Múcua (fruto do baobá): Mercado do Kinaxixe na época da fruta (agosto a outubro).\n• Ginguba torrada: Supermercados e quinquelarias em Talatona.\n• Fubá de mandioca e milho: Mercado do Huambo (no Supermercado Gourmet) e Mercado de Viana.\n• Cerveja Cuca e refrescos: Qualquer supermercado, boteco ou loja de conveniência em Luanda.`;
      } else if (lowerPrompt.includes('tempo') || lowerPrompt.includes('demora') || lowerPrompt.includes('preparo') || lowerPrompt.includes('minuto')) {
        responseText = `⏱️ Tempos de preparo dos nossos pratos:\n\n• Muamba de Galinha: 35 minutos\n• Mufete de Cacusso: 25 minutos\n• Caldeirada de Cabrito: 40 minutos\n• Calulu de Peixe e Camarão: 50 minutos\n• Kizaka com Carne Seca: 30 minutos\n• Feijão de Óleo de Palma: 45 minutos\n• Arroz de Coco com Camarão: 35 minutos\n• Canja de Galinha: 50 minutos\n• Choco Grelhado: 18 minutos\n• Cocada Amarela: 15 minutos\n• Bolo de Fuba: 20 minutos\n\nO tempo pode variar conforme a quantidade e o método de cocção.`;
      } else if (lowerPrompt.includes('ingrediente') || lowerPrompt.includes('tem') || lowerPrompt.includes('o que e') || lowerPrompt.includes('qual')) {
        responseText = `🥘 Ingredientes tradicionais angolanos que usamos no Pense Lógico Sabores:\n\n• Dendém: óleo de palma que dá cor e sabor à Muamba e ao Feijão.\n• Gindo: pimenta angolana típica, usada em molhos e temperos.\n• Quiabo: vegetal fresco usado no Calulu e na Muamba.\n• Funje: massa de mandioca ou milho, acompanhamento nacional.\n• Kizaka: folhas de mandioca refogadas com carne seca ou peixe.\n• Múcua: fruto do baobá, usado em sucos, doces e sorvetes.\n• Ginguba: amendoim torrado, usado em farofas e molhos.\n• Banana pão: banana da terra assada, acompanha Mufete.\n• Cacusso: peixe típico da costa de Luanda.\n• Feijão preto: base para feijão de óleo de palma e calulu.`;
      } else if (lowerPrompt.includes('harmoniza') || lowerPrompt.includes('bebida') || lowerPrompt.includes('cerveja') || lowerPrompt.includes('vinho')) {
        responseText = `🍻 Harmonizações recomendadas:\n\n• Muamba de Galinha → Cerveja Cuca bem gelada ou Suco de Múcua.\n• Mufete de Cacusso → Vinho Branco Seco ou Cerveja Nocal.\n• Caldeirada de Cabrito → Vinho Tinto Reserva (Alentejano).\n• Calulu de Peixe → Cerveja Cuca ou Vinho Verde.\n• Choco Grelhado → Drink Kissangua ou Vinho Verde.\n• Arroz de Coco com Camarão → Vinho Branco Seco.\n• Kizaka com Carne Seca → Cerveja ou Vinho Tinto jovem.\n• Feijão de Óleo de Palma → Suco de Abacaxi ou Cerveja.`;
      } else if (lowerPrompt.includes('dica') || lowerPrompt.includes('chef') || lowerPrompt.includes('segredo') || lowerPrompt.includes('truque')) {
        responseText = `👨‍🍳 Dicas do Chef Pense Lógico Sabores:\n\n1. Para Muamba perfeita: mantenha o fogo brando e use dendém puríssimo.\n2. Mufete autêntico: grelhe o cacusso em brasa de carvão sem pressa.\n3. Calulu saboroso: demolhe o peixe seco por 30min antes de cozinhar.\n4. Funje sem grumos: misture o fubá com água fria antes de levar ao fogo.\n5. Molho de cebola para Mufete: pique em cubos bem pequenos e deixe descansar 10min com limão.\n6. Cozinhar mandioca: coloque sal na água para ficar mais saborosa.\n7. Feijão de óleo de palma: adicione um pouco de água do cozimento para dar cremosidade.\n8. Conservar dendém: guarde em frasco escuro longe da luz para não oxidar.`;
      } else if (lowerPrompt.includes('historia') || lowerPrompt.includes('origem') || lowerPrompt.includes('tradicao') || lowerPrompt.includes('cultura')) {
        responseText = `📚 História e tradição da culinária angolana:\n\n• A Muamba é considerada o prato nacional de Angola, com raízes nas tribos do interior.\n• O Mufete é a especialidade da Ilha de Luanda, consumido há séculos pelos pescadores.\n• A Caldeirada de Cabrito vem da Huíla, onde o cabrito é criado solto no planalto.\n• O Choco é tradição da costa de Benguela, pescado e grelhado à beira-mar.\n• O Calulu do Bengo é um prato de influência portuguesa e africana.\n• A Kizaka é um prato do planalto central, com mandioca cultivada no Huambo.\n• A Múcua é símbolo da Angola rural, consumida há gerações.`;
      } else if (lowerPrompt.includes('tomate')) {
        responseText = 'O tomate é base da culinária angolana. Usamos tomate maduro fresco no Calulu, Muamba, Caldeirada e molhos. O melhor molho é o tomate de rama do Huambo, disponível no nosso Supermercado Gourmet. Para saladas, recomendamos o tomate italiano de Cabinda. Preço médio do tomate orgânico: Kz 850,00 AOA/kg no Supermercado.';
      } else if (lowerPrompt.includes('quanto') && (lowerPrompt.includes('tempo') || lowerPrompt.includes('minuto'))) {
        responseText = `⏱️ Tempos de preparo dos nossos pratos:\n\n• Muamba de Galinha: 35 minutos\n• Mufete de Cacusso: 25 minutos\n• Caldeirada de Cabrito: 40 minutos\n• Calulu de Peixe e Camarão: 50 minutos\n• Kizaka com Carne Seca: 30 minutos\n• Feijão de Óleo de Palma: 45 minutos\n• Arroz de Coco com Camarão: 35 minutos\n• Canja de Galinha: 50 minutos\n• Choco Grelhado: 18 minutos\n• Cocada Amarela: 15 minutos\n• Bolo de Fuba: 20 minutos\n\nO tempo pode variar conforme a quantidade e o método de cocção.`;
      } else if (lowerPrompt.includes('quanto custa') || lowerPrompt.includes('preco')) {
        responseText = `Todos os nossos preços são em Kwanzas (AOA). Alguns destaques:\n• Muamba de Galinha: Kz 14.500,00 AOA\n• Mufete de Cacusso: Kz 16.500,00 AOA\n• Caldeirada de Cabrito: Kz 18.500,00 AOA\n• Calulu de Peixe: Kz 17.500,00 AOA\n• Kizaka com Carne Seca: Kz 13.500,00 AOA\n• Feijão de Óleo de Palma: Kz 11.000,00 AOA\n• Arroz de Coco: Kz 19.000,00 AOA\n\nConsulte o cardápio completo para mais opções!`;
      } else if (lowerPrompt.includes('quero receita') || lowerPrompt.includes('me ensina') || lowerPrompt.includes('ensina fazer') || lowerPrompt.includes('receita de')) {
        responseText = `Claro! Temos receitas tradicionais angolanas deliciosas:\n\n• **Muamba de Galinha**: com dendém, quiabo e funje. 45min, 4pessoas.\n• **Mufete da Ilha**: cacusso grelhado com feijão de óleo de palma. 30min.\n• **Calulu de Peixe**: peixe seco, camarão, quiabo e berinjela. 55min.\n• **Mufete Vegano**: feijão, abacate, banana pão e molho de cebola. 25min.\n• **Canja de Galinha**: caldo reconfortante com arroz e coentros. 50min.\n• **Kizaka com Carne Seca**: farofa de amendoim e mandioca. 30min.\n• **Feijão de Ólio de Palma Vegano**: rico em proteínas, sem glúten. 45min.\n\nPeça a receita completa de qualquer uma!`;
      } else if (lowerPrompt.includes('ingredientes') && (lowerPrompt.includes('onde') || lowerPrompt.includes('comprar'))) {
        responseText = `Encontre os melhores ingredientes angolanos em Luanda:\n\n• **Mercado do Kinaxixe**: tomate fresco, quiabo, gindo, kizaka, múcua (quando em época).\n• **Mercado da Maianga**: mandioca, batata doce, banana pão, farinha de mandioca.\n• **Mercado da Ilha de Luanda**: cacusso fresco, camarão e marisco.\n• **Supermercado Kero e Shoprite**: óleo de palma, ginguba torrada, cerveja Cuca, vinho.\n• **Supermercado Gourmet Pense Lógico Sabores**: Kit Hortifruti do Huambo, temperos essenciais e produtos importados.\n• **Quinelas de Talatona e Alvalade**: especiarias, louro e condimentos secos.`;
      } else if (lowerPrompt.includes('pode') && (lowerPrompt.includes('comer') || lowerPrompt.includes('fazer') || lowerPrompt.includes('servir'))) {
        responseText = `Sugestões do dia baseadas no clima de Luanda:\n\n• Clima quente (acima de 28°C): Salada Tropical, Suco de Múcua, Kissangua gelada e Mufete.\n• Clima ameno (22°C a 27°C): Muamba de Galinha, Calulu ou Arroz de Coco.\n• Clima frio/chuva (abaixo de 22°C): Canja de Galinha, Caldeirada de Cabrito e Bolo de Fuba com café.\n• Para festa: Choco Grelhado, Cerveja Cuca e Cocada Amarela.\n• Para almoço rápido: Feijão de Óleo de Palma com funje.`;
      } else if (lowerPrompt.includes('quero saber') || lowerPrompt.includes('me explica') || lowerPrompt.includes('o que e')) {
        responseText = 'Kamba, posso explicar! A culinária angolana é rica, diversa e muito saborosa. Usamos muito o óleo de palma (dendém), a pimenta gindo, a mandioca (funje), o quiabo e o feijão preto. Os pratos mais famosos são a Muamba de Galinha, o Mufete da Ilha de Luanda, a Caldeirada de Cabrito e o Calulu do Bengo. Todos eles são acompanhados por arroz, funje ou farofa. Quer saber a receita de algum prato específico?';
      } else if (ragResult.chunks.length > 0) {
        responseText = `Encontrei informações relevantes nos documentos:\n\n${ragContextString.substring(0, 800)}${ragContextString.length > 800 ? '...' : ''}\n\n(Informação extraída dos documentos da base de conhecimento.)`;
      } else if (/comida|comer|cozinh[ae]r?|grelhad[ao]|assad[ao]|cozid[ao]|frit[ao]|peixe|carne|frango|marisco|sopa|salada|doce|sobremesa|lanche|almoc[oa]|jantar|petisco|tira[-\s]?gosto|porcao|acompanhamento|bebida|prato|menu|cardapio|culin[áa]ria|gastronomia|angolan[ao]/.test(lowerPrompt)) {
        const categories = [...new Set(INITIAL_MENU.map(m => m.category))];
        responseText = `🥘 **Culinária Angolana — Pense Lógico Sabores**\n\nTemos uma variedade incrível de pratos e produtos angolanos! Veja as categorias disponíveis:\n\n${categories.map(c => {
          const items = INITIAL_MENU.filter(m => m.category === c);
          return `• **${c.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}** (${items.length} itens): ${items.slice(0, 3).map(i => i.name.split(' ').slice(0, 4).join(' ') + '...').join(', ')}`;
        }).join('\n')}\n\n💰 Todos os preços em Kwanzas (AOA)\n\nPergunte-me sobre:\n• Uma receita específica (Muamba, Mufete, Calulu, Caldeirada...)\n• Onde encontrar ingredientes em Luanda\n• Tempo de preparo e dicas do chef\n• Harmonização de bebidas\n• Pratos veganos, vegetarianos e sem glúten\n• Histórias e tradições da gastronomia angolana\n\nDigite o nome de um prato ou ingrediente que quero ajudar! 🇦🇴`;
      } else {
        responseText = 'Kamba, não encontrei essa informação específica na minha base de conhecimento de culinária angolana. Posso ajudá-lo com:\n• Receitas tradicionais (Muamba, Mufete, Calulu, Caldeirada...)\n• Onde encontrar ingredientes em Luanda\n• Tempo de preparo e dicas do chef\n• Harmonização de bebidas\n• Pratos veganos, vegetarianos e sem glúten\n• Histórias e tradições da gastronomia angolana\n• Reservas, horários e preços em Kwanzas\n\nPergunte-me sobre qualquer um desses assuntos!';
      }

      let recipeCard = RECIPES_DATABASE.find(r => prompt.toLowerCase().includes(r.title.toLowerCase().split(' ')[0]) || prompt.toLowerCase().includes('receita'));
      let menuItemCard = INITIAL_MENU.find(m => prompt.toLowerCase().includes(m.name.toLowerCase().split(' ')[0]));

      res.json({ text: responseText, citations: ragResult.citations, recipeCard: recipeCard || undefined, menuItemCard: menuItemCard || undefined, weatherContext: weather, pipelineTrace: { pipelineName: 'Local_Responses_Angola', executionTimeMs: pipelineResult.durationMs, stepsExecuted: ['Angola Weather API', 'Vector RAG Storage', 'Kwanza Database Query', 'Local Knowledge Base'] } });
    } catch (error: any) {
      console.error('Chat API Error:', error);
      res.status(500).json({ error: error.message || 'Erro interno ao processar conversa.' });
    }
  });

  app.post('/api/tts', async (req, res) => {
    try {
      const { text } = req.body;
      if (!text) return res.status(400).json({ error: 'Texto é necessário para sintetizar áudio.' });
      res.json({ message: 'Use o recurso de síntese de voz do navegador (Web Speech API) para ouvir a resposta. O áudio nativo do navegador está disponível no botão "Ouvir resposta" em cada mensagem.' });
    } catch (error: any) {
      console.error('TTS Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  return app;
}

export async function startServer() {
  const app = await createApp();
  const PORT = parseInt(process.env.PORT || '3000', 10);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => res.sendFile(path.join(distPath, 'index.html')));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`====================================================`);
    console.log(`🇦🇴 Pense Lógico Sabores rodando na porta ${PORT}`);
    console.log(`====================================================`);
  });
}

// Inicia o servidor quando executado diretamente via tsx (não quando importado como módulo)
const isDirectRun = process.argv[1]?.endsWith('server.ts') || process.argv[1]?.endsWith('server.js');
if (isDirectRun) {
  startServer();
}

