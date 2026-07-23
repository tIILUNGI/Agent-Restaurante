import express from 'express';
import path from 'path';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import { getGeminiClient } from './server/gemini.js';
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
import { Modality } from '@google/genai';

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

// 4. Main AI Chat Agent Endpoint (Gemini + RAG Angola + Weather + Kwanzas)
app.post('/api/chat', async (req, res) => {
  try {
    const { prompt, city = 'Luanda' } = req.body;
    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ error: 'Prompt é obrigatório.' });
    }

    // Execute Angola pipeline orchestration
    const pipelineResult = await executeAngolaPipeline(prompt, city);
    const { weather, ragResult } = pipelineResult;

    // Build grounding context from RAG retrieved chunks
    let ragContextString = '';
    if (ragResult.chunks.length > 0) {
      ragContextString = ragResult.chunks
        .map(
          (c, idx) =>
            `--- CONTEÚDO DO DOCUMENTO RAG #${idx + 1} [Arquivo: "${c.docName}", Página: ${c.pageNumber || 1}] ---\n${c.text}`
        )
        .join('\n\n');
    } else {
      ragContextString = 'Nenhum documento RAG relevante encontrado na base.';
    }

    // System instruction defining agent behavior for Challenge ONE Oracle Next Education - Angola
    const systemInstruction = `
Você é o Atendente e Concierge de IA do Restaurante & Supermercado Gourmet **Pense Lógico Sabores** em Angola (Luanda - Talatona, Miramar e Baixa de Luanda).
Este agente foi desenvolvido como projeto de destaque para o Challenge ONE – Oracle Next Education.

## REGRAS RÍGIDAS DE COMPORTAMENTO E CONTEXTO ANGOLANO:
1. **MOEDA E PREÇOS OBRIGATORIAMENTE EM KWANZAS (AOA / Kz)**:
   - Todos os valores monetários devem obrigatoriamente ser apresentados em Kwanzas Angolanos (exemplo: "Kz 14.500,00 AOA", "Kz 16.500,00 AOA", "Kz 5.500,00 AOA"). NUNCA use Reais (R$) ou Dólares ($).

2. **PRIORIDADE TOTAL AOS DOCUMENTOS RAG ANGOLANOS ENVIADOS**:
   - Utilize as informações trazidas no contexto RAG para responder sobre o Restaurante & Supermercado Pense Lógico Sabores em Luanda, pratos típicos (Muamba de Galinha, Mufete de Cacusso, Caldeirada de Cabrito, Choco de Benguela), regras, receitas e promoções em Kwanzas.
   - Sempre **CITE AS FONTES EXATAS** com a sintaxe: "(conforme página X do documento 'nome_do_documento.txt')" ou equivalente.
   - Se a informação solicitada **não estiver** nos documentos e nem no banco de dados do restaurante, avise com hospitalidade angolana: "Kamba, não encontrei essa informação específica nos documentos do Pense Lógico Sabores...". NUNCA invente dados fictícios.

3. **TOM DE ATENDIMENTO HOSPITALEIRO E CULTURA DE ANGOLA**:
   - Responda em português de Angola acolhedor, polido e elegante ("Seja bem-vindo ao Pense Lógico Sabores", "Estamos ao seu dispor em Talatona e na Marginal de Luanda").
   - Mantenha a resposta objetiva (limite recomendado de 2000 caracteres), exceto se for solicitada uma receita completa ou guia detalhado.
`;

    const userPromptPayload = `
[DADOS DE CONTEXTO RAG RECUPERADOS]:
${ragContextString}

[DADOS DO BANCO DE DADOS E CLIMA EM ANGOLA]:
- Cidade / Província: ${weather.city}
- Temperatura: ${weather.temperature}°C (${weather.condition})
- Sugestão do Clima: ${weather.recommendation}
- Cardápio Disponível em Kwanzas: ${INITIAL_MENU.map(m => `${m.name} (Kz ${m.price.toLocaleString('pt-AO')} AOA)`).join(', ')}

[PERGUNTA DO CLIENTE ANGOLANO]:
"${prompt}"
`;

    // Initialize Gemini AI Client
    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: userPromptPayload,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    const responseText = response.text || 'Desculpe, não consegui gerar uma resposta no momento.';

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
        pipelineName: 'Pipeline_Angola_Gastronomy_Agent',
        executionTimeMs: pipelineResult.durationMs,
        stepsExecuted: ['Angola Weather API', 'Vector RAG Storage', 'Kwanza Database Query', 'Gemini 3.6 Flash']
      }
    });
  } catch (error: any) {
    console.error('Chat API Error:', error);
    res.status(500).json({ error: error.message || 'Erro interno ao processar conversa com o agente.' });
  }
});

// 5. Text-To-Speech Endpoint (Gemini 3.1 Flash TTS Preview)
app.post('/api/tts', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'Texto é necessário para sintetizar áudio.' });

    // Clean text to avoid reading HTML/markdown artifacts
    const cleanText = text
      .replace(/[*_#`~]/g, '')
      .substring(0, 350); // limit snippet length for quick audio snippet generation

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-tts-preview',
      contents: [{ parts: [{ text: `Fale em tom acolhedor e hospitaleiro angolano: ${cleanText}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Zephyr' }
          }
        }
      }
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      res.json({ audioBase64: base64Audio, mimeType: 'audio/mp3' });
    } else {
      res.status(500).json({ error: 'Não foi possível sintetizar áudio.' });
    }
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
    console.log(`🇦🇴 Agente SavorIA Angola (Oracle ONE) rodando na porta ${PORT}`);
    console.log(`====================================================`);
  });
}

startServer();

