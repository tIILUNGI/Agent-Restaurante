import * as pdfParseModule from 'pdf-parse';
const pdfParse = (pdfParseModule as any).default || pdfParseModule;
import mammoth from 'mammoth';
import * as XLSX from 'xlsx';
import { RAGDocument, DocumentChunk, Citation } from '../src/types.js';

// In-memory RAG Store
const documentStore: RAGDocument[] = [];

// Helper to chunk text into semantic paragraphs/sections with line/page references
export function chunkText(text: string, docId: string, docName: string): DocumentChunk[] {
  const chunks: DocumentChunk[] = [];
  const rawParagraphs = text.split(/\n\s*\n|\r\n\r\n/);
  let chunkIndex = 1;
  let currentPage = 1;

  for (let i = 0; i < rawParagraphs.length; i++) {
    const pText = rawParagraphs[i].trim();
    if (!pText || pText.length < 15) continue;

    // Check for page marker hints e.g. [Página 2] or --- Page 3 ---
    const pageMatch = pText.match(/p[áa]gina\s*(\d+)|page\s*(\d+)/i);
    if (pageMatch) {
      const pageNum = parseInt(pageMatch[1] || pageMatch[2], 10);
      if (!isNaN(pageNum)) currentPage = pageNum;
    }

    // Split overly long paragraphs into ~350 char chunks
    if (pText.length > 600) {
      const subParts = pText.match(/[^.!?]+[.!?]+/g) || [pText];
      let buffer = '';
      for (const part of subParts) {
        buffer += part + ' ';
        if (buffer.length >= 350) {
          chunks.push({
            id: `${docId}-chunk-${chunkIndex++}`,
            docId,
            docName,
            pageNumber: currentPage,
            text: buffer.trim(),
            tokensCount: Math.round(buffer.length / 4)
          });
          buffer = '';
        }
      }
      if (buffer.trim()) {
        chunks.push({
          id: `${docId}-chunk-${chunkIndex++}`,
          docId,
          docName,
          pageNumber: currentPage,
          text: buffer.trim(),
          tokensCount: Math.round(buffer.length / 4)
        });
      }
    } else {
      chunks.push({
        id: `${docId}-chunk-${chunkIndex++}`,
        docId,
        docName,
        pageNumber: currentPage,
        text: pText,
        tokensCount: Math.round(pText.length / 4)
      });
    }

    // Estimate page increment every ~1800 characters
    if (i > 0 && i % 4 === 0) {
      currentPage++;
    }
  }

  return chunks;
}

// Extract raw text from buffer based on file extension
export async function parseFileBuffer(buffer: Buffer, fileName: string, fileType: string): Promise<string> {
  const ext = fileName.split('.').pop()?.toLowerCase() || '';

  if (ext === 'pdf' || fileType.includes('pdf')) {
    try {
      const data = await pdfParse(buffer);
      return data.text || '';
    } catch (e) {
      console.error('PDF parsing error, falling back to raw text:', e);
      return buffer.toString('utf-8');
    }
  }

  if (ext === 'docx' || ext === 'doc' || fileType.includes('word')) {
    try {
      const result = await mammoth.extractRawText({ buffer });
      return result.value || '';
    } catch (e) {
      console.error('Docx parsing error:', e);
      return buffer.toString('utf-8');
    }
  }

  if (ext === 'xlsx' || ext === 'xls' || ext === 'csv' || fileType.includes('sheet') || fileType.includes('csv')) {
    try {
      const workbook = XLSX.read(buffer, { type: 'buffer' });
      let fullText = '';
      workbook.SheetNames.forEach((sheetName) => {
        fullText += `--- Planilha: ${sheetName} ---\n`;
        const sheet = workbook.Sheets[sheetName];
        const csvText = XLSX.utils.sheet_to_csv(sheet);
        fullText += csvText + '\n\n';
      });
      return fullText;
    } catch (e) {
      console.error('XLSX parsing error:', e);
      return buffer.toString('utf-8');
    }
  }

  // Fallback for TXT, JSON, MD, CSV
  return buffer.toString('utf-8');
}

// Register a new RAG document
export async function addDocumentToRAG(
  fileName: string,
  buffer: Buffer,
  fileType: string,
  isPreloaded: boolean = false
): Promise<RAGDocument> {
  const textContent = await parseFileBuffer(buffer, fileName, fileType);
  const docId = `doc-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  
  let detectedType: RAGDocument['type'] = 'txt';
  const ext = fileName.split('.').pop()?.toLowerCase();
  if (ext === 'pdf') detectedType = 'pdf';
  else if (ext === 'docx' || ext === 'doc') detectedType = 'docx';
  else if (ext === 'xlsx' || ext === 'xls') detectedType = 'xlsx';
  else if (ext === 'json') detectedType = 'json';
  else if (ext === 'csv') detectedType = 'csv';

  const chunks = chunkText(textContent, docId, fileName);

  const newDoc: RAGDocument = {
    id: docId,
    name: fileName,
    type: detectedType,
    size: buffer.length,
    uploadDate: new Date().toLocaleDateString('pt-BR'),
    chunksCount: chunks.length,
    content: textContent,
    chunks,
    isPreloaded
  };

  documentStore.push(newDoc);
  return newDoc;
}

export function getAllRAGDocuments(): RAGDocument[] {
  return documentStore;
}

export function deleteRAGDocument(docId: string): boolean {
  const index = documentStore.findIndex(d => d.id === docId);
  if (index !== -1) {
    documentStore.splice(index, 1);
    return true;
  }
  return false;
}

// Vector & Keyword Semantic Search across chunks
export function retrieveRelevantChunks(query: string, topK: number = 4): { chunks: DocumentChunk[]; citations: Citation[] } {
  if (documentStore.length === 0) {
    return { chunks: [], citations: [] };
  }

  const queryTerms = query
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/\s+/)
    .filter(t => t.length > 2);

  const scoredChunks: { chunk: DocumentChunk; score: number }[] = [];

  for (const doc of documentStore) {
    for (const chunk of doc.chunks) {
      const chunkTextNormalized = chunk.text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

      let score = 0;
      for (const term of queryTerms) {
        if (chunkTextNormalized.includes(term)) {
          score += 2.5;
        }
      }

      // Exact query sequence match boost
      const cleanQuery = query.toLowerCase().trim();
      if (cleanQuery.length > 4 && chunkTextNormalized.includes(cleanQuery)) {
        score += 8.0;
      }

      if (score > 0) {
        scoredChunks.push({ chunk, score });
      }
    }
  }

  // Sort by highest relevance score
  scoredChunks.sort((a, b) => b.score - a.score);

  const topResults = scoredChunks.slice(0, topK).map(s => s.chunk);

  const citations: Citation[] = topResults.map(chunk => ({
    docName: chunk.docName,
    pageNumber: chunk.pageNumber,
    snippet: chunk.text.length > 180 ? chunk.text.substring(0, 180) + '...' : chunk.text
  }));

  return { chunks: topResults, citations };
}

// Seed default preloaded documents for Challenge ONE evaluation
export async function seedPreloadedDocs() {
  if (documentStore.length > 0) return;

  const doc1Content = `
[Página 1]
DOCUMENTO OFICIAL DE DIRETRIZES E CARDÁPIO EM KWANZAS (AOA)
RESTAURANTE & SUPERMERCADO GOURMET PENSE LÓGICO SABORES LUANDA - ORACLE ONE TECH BUILD

1. CARDÁPIO EXECUTIVO E PRATOS TÍPICOS DE ANGOLA
- Muamba de Galinha com Funje de Mandioca: Preço Kz 14.500,00 AOA. Galinha rija cozinhada em óleo de palma (dendém), alho, gindo picante e quiabos tenros. Glúten-Free, Sem Lactose. Harmonização: Cerveja Cuca gelada ou Suco Natural de Múcua.
- Mufete de Cacusso Grelhado da Ilha de Luanda: Preço Kz 16.500,00 AOA. Cacusso fresco grelhado na brasa de carvão, feijão de óleo de palma, farofa de kizaka, banana pão assada e molho misto de cebola e gindo. Glúten-Free, Sem Lactose.
- Caldeirada de Cabrito da Huíla: Preço Kz 18.500,00 AOA. Carne de cabrito marinado em vinho tinto, alho, louro e pimentões da Huíla com batata doce. Glúten-Free, Sem Lactose.
- Choco Grelhado de Benguela: Preço Kz 12.000,00 AOA. Grelhado no alho com ginguba torrada moída.

[Página 2]
2. PROMOÇÕES DA SEMANA EM LUANDA & BENGUELA
- Sexta-Feira do Mufete na Ilha de Luanda: 15% de desconto no Mufete de Cacusso Tradicional.
- Quarta-Feira Kwanza Verde (Supermercado Gourmet): Na compra do Kit Sacola Hortifruti Orgânico do Huambo (Kz 12.500,00 AOA), ganhe 1kg de Ginguba torrada do Cuanza.
- Happy Hour Luanda (17h às 20h): 20% de desconto em garrafas de vinhos portugueses e cervejas locais (Cuca e Nocal em dobro).

3. REGRAS DE ALERGÊNICOS E RESTRIÇÕES ALIMENTARES
- Glúten: A maioria dos pratos angolanos tradicionais (Muamba, Mufete, Caldeirada) utiliza fuba de mandioca e é 100% livre de glúten.
- Lactose: Isento em pratos à base de óleo de palma e dendém. Sorvete da Cocada Amarela contém lactose (pode ser substituído por fruta natural).
- Alergia a Amendoim: Atenção à Ginguba usada nas saladas e no Choco Grelhado.

[Página 3]
4. LOCALIZAÇÃO E ENTREGAS EM LUANDA
- Unidade Talatona (Luanda): Rua do Lucrecinho, Edifício Pense Lógico Sabores. Funcionamento: Segunda a Sábado das 11h30 às 23h30. Domingos das 12h às 18h.
- Unidade Marginal de Luanda: Avenida 4 de Fevereiro, de frente para a baía.
- Serviço de Supermercado e Entregas: Atendimento diário das 08h às 22h com entregas via express em Talatona, Maianga, Miramar, Alvalade e Viana em Kwanzas (AOA).
`;

  const doc2Content = `
MANUAL DE RECEITAS TRADICIONAIS DO CHEF ANGOLANO (PENSE LÓGICO SABORES - ORACLE ONE)

1. RECEITA: MUAMBA DE GALINHA ANGOLANA COM FUNJE
Rendimento: 4 pessoas | Tempo de Preparo: 45 minutos
Ingredientes: 1 Galinha inteira cortada, 200ml de Óleo de Palma (Dendém puro), 15 Quiabos frescos, 1 Abóbora em cubos, 1 Cebola picada, 4 Dentes de alho com gindo picante, 500g de Fuba de Mandioca.
Modo de Preparo:
1) Tempere a galinha com alho, sal e gindo. Deixe marinar por 20 minutos.
2) Refogue a cebola no óleo de palma até dourar.
3) Junte a galinha e sele até ganhar a cor viva do dendém.
4) Adicione água morna e cozinhe em fogo médio por 25 minutos.
5) Incorpore os quiabos e a abóbora até o molho ficar encorpado e aveludado.
6) Prepare o Funje de Mandioca batendo a fuba em água a ferver com colher de pau até ficar cremoso sem grumos.

2. RECEITA: MUFETE DE CACUSSO COM FEIJÃO DE ÓLEO DE PALMA
Rendimento: 3 porções | Tempo de Preparo: 30 minutos
Ingredientes: 2 Cacusso frescos, 300g Feijão cozido temperado com dendém, 2 Bananas pão assadas, Farofa de Kizaka, Molho Misto de Cebola roxa, gindo, azeite e limão.
Modo de Preparo:
1) Tempere o cacusso com sal grosso e sumo de limão de Luanda.
2) Grelhe na brasa de carvão por 8-10 minutos de cada lado.
3) Prepare o molho misto com cebola roxa, gindo, vinagre e azeite.
4) Sirva o cacusso coberto com o molho de cebola, acompanhado de feijão de óleo de palma, banana pão assada e kizaka.
`;

  await addDocumentToRAG('Cardapio_Savor_Luanda_Angola_2026.txt', Buffer.from(doc1Content), 'text/plain', true);
  await addDocumentToRAG('Guia_Receitas_Tradicionais_Angola.txt', Buffer.from(doc2Content), 'text/plain', true);
}

