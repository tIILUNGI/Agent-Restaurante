import express from 'express';
import path from 'path';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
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

const app = express();
const PORT = 3000;

// Express json & urlencoded
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Multer in-memory storage for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 } // 15MB limit
});

// Seed preloaded RAG documents on startup
seedPreloadedDocs().catch(err => console.error('Error seeding initial RAG docs:', err));

// ===================================
// API ROUTES
// ===================================

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Pense Lógico Sabores - Restaurante & Supermercado Gourmet', timestamp: new Date().toISOString() });
});

// 1. RAG Document Management Routes
app.get('/api/rag/documents', (req, res) => {
  const docs = getAllRAGDocuments();
  res.json({
    documents: docs.map(d => ({
      id: d.id,
      name: d.name,
      type: d.type,
      size: d.size,
      uploadDate: d.uploadDate,
      chunksCount: d.chunksCount,
      isPreloaded: d.isPreloaded
    }))
  });
});

app.post('/api/rag/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhum arquivo enviado.' });
    }

    const newDoc = await addDocumentToRAG(
      req.file.originalname,
      req.file.buffer,
      req.file.mimetype || 'application/octet-stream'
    );

    res.json({
      message: 'Documento indexado no RAG com sucesso!',
      document: {
        id: newDoc.id,
        name: newDoc.name,
        type: newDoc.type,
        chunksCount: newDoc.chunksCount,
        uploadDate: newDoc.uploadDate
      }
    });
  } catch (error: any) {
    console.error('RAG Upload Error:', error);
    res.status(500).json({ error: error.message || 'Falha ao processar e indexar documento.' });
  }
});

app.delete('/api/rag/documents/:id', (req, res) => {
  const success = deleteRAGDocument(req.params.id);
  if (success) {
    res.json({ message: 'Documento removido com sucesso.' });
  } else {
    res.status(404).json({ error: 'Documento não encontrado.' });
  }
});

// 2. Weather API Endpoint
app.post('/api/weather', async (req, res) => {
  const city = req.body?.city || 'Luanda';
  const data = await fetchLiveWeather(city);
  res.json(data);
});

// 3. Database Endpoints
app.get('/api/db/menu', (req, res) => {
  res.json(INITIAL_MENU);
});

app.get('/api/db/recipes', (req, res) => {
  res.json(RECIPES_DATABASE);
});

app.get('/api/db/reservations', (req, res) => {
  res.json(RESERVATIONS_DB);
});

app.post('/api/db/reservations', (req, res) => {
  try {
    const { customerName, customerPhone, date, time, guestsCount, specialRequests } = req.body;
    if (!customerName || !customerPhone || !date || !time || !guestsCount) {
      return res.status(400).json({ error: 'Preencha todos os campos obrigatórios da reserva.' });
    }

    const newRes = addReservation({
      customerName,
      customerPhone,
      date,
      time,
      guestsCount: Number(guestsCount),
      specialRequests
    });

    res.json({ message: 'Reserva realizada e confirmada no banco de dados com sucesso!', reservation: newRes });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 4. Chat Endpoint (Local Responses + RAG Angola + Weather + Kwanzas)
app.post('/api/chat', async (req, res) => {
  try {
    const { prompt, city = 'Luanda' } = req.body;
    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ error: 'Prompt é obrigatório.' });
    }

    const lowerPrompt = prompt.toLowerCase();

    // Execute Angola pipeline orchestration
    const pipelineResult = await executeAngolaPipeline(prompt, city);
    const { weather, ragResult } = pipelineResult;

    // Build grounding context from RAG retrieved chunks
    let ragContextString = '';
    if (ragResult.chunks.length > 0) {
      ragContextString = ragResult.chunks
        .map(
          (c, idx) =>
            `--- DOCUMENTO RAG #${idx + 1} [Arquivo: "${c.docName}", Página: ${c.pageNumber || 1}] ---\n${c.text}`
        )
        .join('\n\n');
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
    } else if (lowerPrompt.includes('horário') || lowerPrompt.includes('funciona') || lowerPrompt.includes('aberto')) {
      responseText = 'O Pense Lógico Sabores funciona todos os dias da semana. O atendimento é das 11h00 às 23h00 em Talatona e Marginal de Luanda.';
    } else if (lowerPrompt.includes('localização') || lowerPrompt.includes('onde') || lowerPrompt.includes('endereço')) {
      responseText = 'Estamos localizados em Luanda, Angola, com atendimento em Talatona, Miramar e Baixa de Luanda. Visite-nos para uma experiência gastronômica inesquecível!';
    } else if (lowerPrompt.includes('preço') || lowerPrompt.includes('quanto custa') || lowerPrompt.includes('kwanzas')) {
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
    } else if (lowerPrompt.includes('promoção') || lowerPrompt.includes('desconto')) {
      const promos = INITIAL_MENU.filter(m => m.isPromotion);
      if (promos.length > 0) {
        responseText = '🎉 Promoções em destaque:\n' + promos.map(p => `• ${p.name}: ${p.promotionDetails || `Kz ${p.price.toLocaleString('pt-AO')},00 AOA`}`).join('\n');
      } else {
        responseText = 'No momento não há promoções ativas, mas acompanhe nosso cardápio que sempre temos novidades!';
      }
    } else if (lowerPrompt.includes('supermercado')) {
      responseText = 'Nosso Supermercado Gourmet oferece hortifruti do Huambo, produtos importados, vinhos, queijos artesanais, sucos naturais e muito mais. Visite a aba "Cardápio AOA" para ver todos os produtos!';
    } else if (lowerPrompt.includes('pagamento') || lowerPrompt.includes('cartão') || lowerPrompt.includes('dinheiro')) {
      responseText = 'Aceitamos pagamentos em Dinheiro (Kwanza), Multicaixa, Transferência Bancária e Cartões de Crédito/Débito.';
    } else if (lowerPrompt.includes('entrega')) {
      responseText = 'Fazemos entregas em Talatona, Maianga, Alvalade e Miramar. O tempo médio de entrega é de 40 a 60 minutos.';
    } else if (lowerPrompt.includes('vegetariano') || lowerPrompt.includes('vegano') || lowerPrompt.includes('glúten') || lowerPrompt.includes('dieta')) {
      responseText = 'Temos opções para todas as dietas! Temos pratos vegetarianos, veganos, sem glúten e low carb. Consulte a aba "Cardápio AOA" e use os filtros de restrição alimentar para encontrar o que melhor se adapta a você.';
    } else if (lowerPrompt.includes('obrigado') || lowerPrompt.includes('obrigada') || lowerPrompt.includes('valeu')) {
      responseText = 'Obrigado pela preferência! Estamos à disposição para qualquer outra dúvida. Kamba, volte sempre!';
    } else if (lowerPrompt.includes('bom dia')) {
      responseText = 'Bom dia! Seja bem-vindo ao Pense Lógico Sabores. Como posso ajudá-lo hoje?';
    } else if (lowerPrompt.includes('boa tarde')) {
      responseText = 'Boa tarde! Kamba, seja bem-vindo. Como posso ajudá-lo hoje?';
    } else if (lowerPrompt.includes('boa noite')) {
      responseText = 'Boa noite! Seja bem-vindo ao Pense Lógico Sabores. Estamos à disposição!';
    } else if (ragResult.chunks.length > 0) {
      responseText = `Encontrei informações relevantes nos documentos:\n\n${ragContextString.substring(0, 800)}${ragContextString.length > 800 ? '...' : ''}\n\n(Informação extraída dos documentos da base de conhecimento.)`;
    } else {
      responseText = 'Kamba, não encontrei essa informação específica. Posso ajudá-lo com:\n• Cardápio completo em Kwanzas (AOA)\n• Receitas tradicionais angolanas\n• Reservas de mesa\n• Horário e localização\n• Promoções\n• Clima em Luanda e províncias\n\nPergunte-me sobre qualquer um desses assuntos!';
    }

    // Check if prompt matches a specific recipe or menu item card to render visually
    let recipeCard = RECIPES_DATABASE.find(r =>
      prompt.toLowerCase().includes(r.title.toLowerCase().split(' ')[0]) ||
      prompt.toLowerCase().includes('receita')
    );

    let menuItemCard = INITIAL_MENU.find(m =>
      prompt.toLowerCase().includes(m.name.toLowerCase().split(' ')[0])
    );

    res.json({
      text: responseText,
      citations: ragResult.citations,
      recipeCard: recipeCard || undefined,
      menuItemCard: menuItemCard || undefined,
      weatherContext: weather,
      pipelineTrace: {
        pipelineName: 'Local_Responses_Angola',
        executionTimeMs: pipelineResult.durationMs,
        stepsExecuted: ['Angola Weather API', 'Vector RAG Storage', 'Kwanza Database Query', 'Local Knowledge Base']
      }
    });
  } catch (error: any) {
    console.error('Chat API Error:', error);
    res.status(500).json({ error: error.message || 'Erro interno ao processar conversa.' });
  }
});

// 5. Text-To-Speech Endpoint (Browser-based fallback)
app.post('/api/tts', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'Texto é necessário para sintetizar áudio.' });

    res.json({
      message: 'Use o recurso de síntese de voz do navegador (Web Speech API) para ouvir a resposta. O áudio nativo do navegador está disponível no botão "Ouvir agente" em cada mensagem.'
    });
  } catch (error: any) {
    console.error('TTS Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ===================================
// VITE / STATIC SERVING
// ===================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`====================================================`);
    console.log(`🇦🇴 Pense Lógico Sabores rodando na porta ${PORT}`);
    console.log(`====================================================`);
  });
}

startServer();