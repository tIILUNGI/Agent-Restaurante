var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// server/ragEngine.ts
function chunkText(text, docId, docName) {
  const chunks = [];
  const rawParagraphs = text.split(/\n\s*\n|\r\n\r\n/);
  let chunkIndex = 1;
  let currentPage = 1;
  for (let i = 0; i < rawParagraphs.length; i++) {
    const pText = rawParagraphs[i].trim();
    if (!pText || pText.length < 15) continue;
    const pageMatch = pText.match(/p[áa]gina\s*(\d+)|page\s*(\d+)/i);
    if (pageMatch) {
      const pageNum = parseInt(pageMatch[1] || pageMatch[2], 10);
      if (!isNaN(pageNum)) currentPage = pageNum;
    }
    if (pText.length > 600) {
      const subParts = pText.match(/[^.!?]+[.!?]+/g) || [pText];
      let buffer = "";
      for (const part of subParts) {
        buffer += part + " ";
        if (buffer.length >= 350) {
          chunks.push({
            id: `${docId}-chunk-${chunkIndex++}`,
            docId,
            docName,
            pageNumber: currentPage,
            text: buffer.trim(),
            tokensCount: Math.round(buffer.length / 4)
          });
          buffer = "";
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
    if (i > 0 && i % 4 === 0) {
      currentPage++;
    }
  }
  return chunks;
}
async function parseFileBuffer(buffer, fileName, fileType) {
  const ext = fileName.split(".").pop()?.toLowerCase() || "";
  if (ext === "pdf" || fileType.includes("pdf")) {
    try {
      const data = await pdfParse(buffer);
      return data.text || "";
    } catch (e) {
      console.error("PDF parsing error, falling back to raw text:", e);
      return buffer.toString("utf-8");
    }
  }
  if (ext === "docx" || ext === "doc" || fileType.includes("word")) {
    try {
      const result = await import_mammoth.default.extractRawText({ buffer });
      return result.value || "";
    } catch (e) {
      console.error("Docx parsing error:", e);
      return buffer.toString("utf-8");
    }
  }
  if (ext === "xlsx" || ext === "xls" || ext === "csv" || fileType.includes("sheet") || fileType.includes("csv")) {
    try {
      const workbook = XLSX.read(buffer, { type: "buffer" });
      let fullText = "";
      workbook.SheetNames.forEach((sheetName) => {
        fullText += `--- Planilha: ${sheetName} ---
`;
        const sheet = workbook.Sheets[sheetName];
        const csvText = XLSX.utils.sheet_to_csv(sheet);
        fullText += csvText + "\n\n";
      });
      return fullText;
    } catch (e) {
      console.error("XLSX parsing error:", e);
      return buffer.toString("utf-8");
    }
  }
  return buffer.toString("utf-8");
}
async function addDocumentToRAG(fileName, buffer, fileType, isPreloaded = false) {
  const textContent = await parseFileBuffer(buffer, fileName, fileType);
  const docId = `doc-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  let detectedType = "txt";
  const ext = fileName.split(".").pop()?.toLowerCase();
  if (ext === "pdf") detectedType = "pdf";
  else if (ext === "docx" || ext === "doc") detectedType = "docx";
  else if (ext === "xlsx" || ext === "xls") detectedType = "xlsx";
  else if (ext === "json") detectedType = "json";
  else if (ext === "csv") detectedType = "csv";
  const chunks = chunkText(textContent, docId, fileName);
  const newDoc = {
    id: docId,
    name: fileName,
    type: detectedType,
    size: buffer.length,
    uploadDate: (/* @__PURE__ */ new Date()).toLocaleDateString("pt-BR"),
    chunksCount: chunks.length,
    content: textContent,
    chunks,
    isPreloaded
  };
  documentStore.push(newDoc);
  return newDoc;
}
function getAllRAGDocuments() {
  return documentStore;
}
function deleteRAGDocument(docId) {
  const index = documentStore.findIndex((d) => d.id === docId);
  if (index !== -1) {
    documentStore.splice(index, 1);
    return true;
  }
  return false;
}
function retrieveRelevantChunks(query, topK = 4) {
  if (documentStore.length === 0) {
    return { chunks: [], citations: [] };
  }
  const queryTerms = query.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/\s+/).filter((t) => t.length > 2);
  const scoredChunks = [];
  for (const doc of documentStore) {
    for (const chunk of doc.chunks) {
      const chunkTextNormalized = chunk.text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      let score = 0;
      for (const term of queryTerms) {
        if (chunkTextNormalized.includes(term)) {
          score += 2.5;
        }
      }
      const cleanQuery = query.toLowerCase().trim();
      if (cleanQuery.length > 4 && chunkTextNormalized.includes(cleanQuery)) {
        score += 8;
      }
      if (score > 0) {
        scoredChunks.push({ chunk, score });
      }
    }
  }
  scoredChunks.sort((a, b) => b.score - a.score);
  const topResults = scoredChunks.slice(0, topK).map((s) => s.chunk);
  const citations = topResults.map((chunk) => ({
    docName: chunk.docName,
    pageNumber: chunk.pageNumber,
    snippet: chunk.text.length > 180 ? chunk.text.substring(0, 180) + "..." : chunk.text
  }));
  return { chunks: topResults, citations };
}
async function seedPreloadedDocs() {
  if (documentStore.length > 0) return;
  const doc1Content = `
[P\xE1gina 1]
DOCUMENTO OFICIAL DE DIRETRIZES E CARD\xC1PIO EM KWANZAS (AOA)
RESTAURANTE & SUPERMERCADO GOURMET PENSE L\xD3GICO SABORES LUANDA - ORACLE ONE TECH BUILD

1. CARD\xC1PIO EXECUTIVO E PRATOS T\xCDPICOS DE ANGOLA
- Muamba de Galinha com Funje de Mandioca: Pre\xE7o Kz 14.500,00 AOA. Galinha rija cozinhada em \xF3leo de palma (dend\xE9m), alho, gindo picante e quiabos tenros. Gl\xFAten-Free, Sem Lactose. Harmoniza\xE7\xE3o: Cerveja Cuca gelada ou Suco Natural de M\xFAcua.
- Mufete de Cacusso Grelhado da Ilha de Luanda: Pre\xE7o Kz 16.500,00 AOA. Cacusso fresco grelhado na brasa de carv\xE3o, feij\xE3o de \xF3leo de palma, farofa de kizaka, banana p\xE3o assada e molho misto de cebola e gindo. Gl\xFAten-Free, Sem Lactose.
- Caldeirada de Cabrito da Hu\xEDla: Pre\xE7o Kz 18.500,00 AOA. Carne de cabrito marinado em vinho tinto, alho, louro e piment\xF5es da Hu\xEDla com batata doce. Gl\xFAten-Free, Sem Lactose.
- Choco Grelhado de Benguela: Pre\xE7o Kz 12.000,00 AOA. Grelhado no alho com ginguba torrada mo\xEDda.

[P\xE1gina 2]
2. PROMO\xC7\xD5ES DA SEMANA EM LUANDA & BENGUELA
- Sexta-Feira do Mufete na Ilha de Luanda: 15% de desconto no Mufete de Cacusso Tradicional.
- Quarta-Feira Kwanza Verde (Supermercado Gourmet): Na compra do Kit Sacola Hortifruti Org\xE2nico do Huambo (Kz 12.500,00 AOA), ganhe 1kg de Ginguba torrada do Cuanza.
- Happy Hour Luanda (17h \xE0s 20h): 20% de desconto em garrafas de vinhos portugueses e cervejas locais (Cuca e Nocal em dobro).

3. REGRAS DE ALERG\xCANICOS E RESTRI\xC7\xD5ES ALIMENTARES
- Gl\xFAten: A maioria dos pratos angolanos tradicionais (Muamba, Mufete, Caldeirada) utiliza fuba de mandioca e \xE9 100% livre de gl\xFAten.
- Lactose: Isento em pratos \xE0 base de \xF3leo de palma e dend\xE9m. Sorvete da Cocada Amarela cont\xE9m lactose (pode ser substitu\xEDdo por fruta natural).
- Alergia a Amendoim: Aten\xE7\xE3o \xE0 Ginguba usada nas saladas e no Choco Grelhado.

[P\xE1gina 3]
4. LOCALIZA\xC7\xC3O E ENTREGAS EM LUANDA
- Unidade Talatona (Luanda): Rua do Lucrecinho, Edif\xEDcio Pense L\xF3gico Sabores. Funcionamento: Segunda a S\xE1bado das 11h30 \xE0s 23h30. Domingos das 12h \xE0s 18h.
- Unidade Marginal de Luanda: Avenida 4 de Fevereiro, de frente para a ba\xEDa.
- Servi\xE7o de Supermercado e Entregas: Atendimento di\xE1rio das 08h \xE0s 22h com entregas via express em Talatona, Maianga, Miramar, Alvalade e Viana em Kwanzas (AOA).
`;
  const doc2Content = `
MANUAL DE RECEITAS TRADICIONAIS DO CHEF ANGOLANO (PENSE L\xD3GICO SABORES - ORACLE ONE)

1. RECEITA: MUAMBA DE GALINHA ANGOLANA COM FUNJE
Rendimento: 4 pessoas | Tempo de Preparo: 45 minutos
Ingredientes: 1 Galinha inteira cortada, 200ml de \xD3leo de Palma (Dend\xE9m puro), 15 Quiabos frescos, 1 Ab\xF3bora em cubos, 1 Cebola picada, 4 Dentes de alho com gindo picante, 500g de Fuba de Mandioca.
Modo de Preparo:
1) Tempere a galinha com alho, sal e gindo. Deixe marinar por 20 minutos.
2) Refogue a cebola no \xF3leo de palma at\xE9 dourar.
3) Junte a galinha e sele at\xE9 ganhar a cor viva do dend\xE9m.
4) Adicione \xE1gua morna e cozinhe em fogo m\xE9dio por 25 minutos.
5) Incorpore os quiabos e a ab\xF3bora at\xE9 o molho ficar encorpado e aveludado.
6) Prepare o Funje de Mandioca batendo a fuba em \xE1gua a ferver com colher de pau at\xE9 ficar cremoso sem grumos.

2. RECEITA: MUFETE DE CACUSSO COM FEIJ\xC3O DE \xD3LEO DE PALMA
Rendimento: 3 por\xE7\xF5es | Tempo de Preparo: 30 minutos
Ingredientes: 2 Cacusso frescos, 300g Feij\xE3o cozido temperado com dend\xE9m, 2 Bananas p\xE3o assadas, Farofa de Kizaka, Molho Misto de Cebola roxa, gindo, azeite e lim\xE3o.
Modo de Preparo:
1) Tempere o cacusso com sal grosso e sumo de lim\xE3o de Luanda.
2) Grelhe na brasa de carv\xE3o por 8-10 minutos de cada lado.
3) Prepare o molho misto com cebola roxa, gindo, vinagre e azeite.
4) Sirva o cacusso coberto com o molho de cebola, acompanhado de feij\xE3o de \xF3leo de palma, banana p\xE3o assada e kizaka.
`;
  await addDocumentToRAG("Cardapio_Savor_Luanda_Angola_2026.txt", Buffer.from(doc1Content), "text/plain", true);
  await addDocumentToRAG("Guia_Receitas_Tradicionais_Angola.txt", Buffer.from(doc2Content), "text/plain", true);
}
var pdfParseModule, import_mammoth, XLSX, pdfParse, documentStore;
var init_ragEngine = __esm({
  "server/ragEngine.ts"() {
    pdfParseModule = __toESM(require("pdf-parse"), 1);
    import_mammoth = __toESM(require("mammoth"), 1);
    XLSX = __toESM(require("xlsx"), 1);
    pdfParse = pdfParseModule.default || pdfParseModule;
    documentStore = [];
  }
});

// server/weatherService.ts
async function fetchLiveWeather(city = "Luanda") {
  try {
    const cityCoords = {
      "luanda": { lat: -8.83, lon: 13.23, name: "Luanda" },
      "benguela": { lat: -12.57, lon: 13.4, name: "Benguela" },
      "huambo": { lat: -12.77, lon: 15.73, name: "Huambo" },
      "lubango": { lat: -14.91, lon: 13.49, name: "Lubango" },
      "cabinda": { lat: -5.55, lon: 12.2, name: "Cabinda" },
      "malanje": { lat: -9.54, lon: 16.34, name: "Malanje" },
      "namibe": { lat: -15.19, lon: 12.15, name: "Namibe" }
    };
    const normalizedCity = city.toLowerCase().trim();
    const coords = cityCoords[normalizedCity] || { lat: -8.83, lon: 13.23, name: city };
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current_weather=true&relativehumidity_2m=true`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Weather API returned status ${response.status}`);
    }
    const data = await response.json();
    const temp = Math.round(data.current_weather?.temperature ?? 27);
    const wind = Math.round(data.current_weather?.windspeed ?? 14);
    const weatherCode = data.current_weather?.weathercode ?? 0;
    let condition = "Ensolarado e Calor Tropical";
    if (weatherCode >= 1 && weatherCode <= 3) condition = "Parcialmente Nublado";
    if (weatherCode >= 45 && weatherCode <= 48) condition = "Nevoeiro Matinal";
    if (weatherCode >= 51 && weatherCode <= 67) condition = "Chuva Tropical Leve";
    if (weatherCode >= 80) condition = "Chuvoso";
    let recommendation = "";
    let suggestedDishes = [];
    if (temp <= 22) {
      recommendation = `Clima ameno em ${coords.name} (${temp}\xB0C)! Perfeito para saborear uma bem quente Caldeirada de Cabrito da Hu\xEDla ou Muamba de Galinha com Funje.`;
      suggestedDishes = ["Caldeirada de Cabrito da Hu\xEDla", "Muamba de Galinha com Funje", "Vinho Portugu\xEAs Reserva"];
    } else if (temp >= 29) {
      recommendation = `Dia bem quente na cidade de ${coords.name} (${temp}\xB0C)! Recomendamos um Mufete de Cacusso grelhado na Ilha de Luanda com Cuca trincando de gelada ou Suco Natural de M\xFAcua.`;
      suggestedDishes = ["Mufete de Cacusso Grelhado", "Choco Grelhado de Benguela", "Cerveja Cuca Gelada / Suco de M\xFAcua"];
    } else {
      recommendation = `Clima agrad\xE1vel em ${coords.name} (${temp}\xB0C, ${condition}). Excelente para o Nosso Mufete de Cacusso ou Kit Sacola Hortifruti Org\xE2nico.`;
      suggestedDishes = ["Mufete de Cacusso Grelhado", "Salada Tropical de Abacate", "Kit Sacola Hortifruti do Huambo"];
    }
    return {
      city: coords.name,
      temperature: temp,
      condition,
      humidity: 72,
      windSpeed: wind,
      recommendation,
      suggestedDishes
    };
  } catch (error) {
    console.error("Error fetching live weather from OpenMeteo:", error);
    return {
      city,
      temperature: 28,
      condition: "Ensolarado e Agrad\xE1vel em Luanda",
      humidity: 70,
      windSpeed: 12,
      recommendation: `Clima tropical em ${city} (28\xB0C). Recomendamos nosso Mufete de Cacusso grelhado e Muamba de Galinha com Cuca gelada.`,
      suggestedDishes: ["Mufete de Cacusso Grelhado", "Muamba de Galinha com Funje", "Cerveja Cuca Gelada"]
    };
  }
}
var init_weatherService = __esm({
  "server/weatherService.ts"() {
  }
});

// server/database.ts
function addReservation(res) {
  const newRes = {
    ...res,
    id: `res-${Math.floor(1e3 + Math.random() * 9e3)}`,
    status: "confirmada",
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  RESERVATIONS_DB.push(newRes);
  return newRes;
}
var INITIAL_MENU, RECIPES_DATABASE, RESERVATIONS_DB;
var init_database = __esm({
  "server/database.ts"() {
    INITIAL_MENU = [
      {
        id: "item-1",
        category: "pratos_principais",
        name: "Muamba de Galinha com Funje de Mandioca e Okra",
        description: "Prato nacional de Angola com galinha rija tenra cozinhada em \xF3leo de palma puro, dend\xE9m, alho, gindo picante e quiabos tenros, servida com funje de mandioca tradicional aveludado.",
        price: 14500,
        ingredients: ["Galinha Rija Angolana", "\xD3leo de Palma (Dend\xE9m)", "Funje de Mandioca", "Quiabos (Okra)", "Alho", "Gindo Picante"],
        allergens: [],
        dietary: ["gluten_free", "lactose_free"],
        pairing: "Cerveja Cuca gelada ou Suco Natural de M\xFAcua.",
        isDailySpecial: true,
        prepTimeMinutes: 35,
        calories: 680,
        imageUrl: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&auto=format&fit=crop&q=80"
      },
      {
        id: "item-2",
        category: "pratos_principais",
        name: "Mufete de Cacusso Grelhado \xE0 Moda da Ilha de Luanda",
        description: "Peixe cacusso fresco grelhado no carv\xE3o com sal grosso, acompanhado de feij\xE3o de \xF3leo de palma, farofa de kizaka, banana p\xE3o assada e molho de cebola com gindo.",
        price: 16500,
        ingredients: ["Cacusso Fresco de Luanda", "Feij\xE3o de \xD3leo de Palma", "Farofa de Kizaka", "Banana P\xE3o Assada", "Molho Misto de Cebola"],
        allergens: ["Peixe"],
        dietary: ["gluten_free", "lactose_free", "low_carb"],
        pairing: "Vinho Branco Seco de Portugal ou Cerveja Nocal bem fresca.",
        isPromotion: true,
        promotionDetails: "Sexta-Feira da Ilha de Luanda: 15% de desconto no Mufete Tradicional!",
        prepTimeMinutes: 25,
        calories: 550,
        imageUrl: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=600&auto=format&fit=crop&q=80"
      },
      {
        id: "item-3",
        category: "pratos_principais",
        name: "Caldeirada de Cabrito da Hu\xEDla com Batata Doce e Vinho",
        description: "Suculenta caldeirada de cabrito marinado em vinho tinto, alho, louro, tomate natural, piment\xF5es da Hu\xEDla e batata doce, cozinhado lentamente.",
        price: 18500,
        ingredients: ["Carne de Cabrito da Hu\xEDla", "Vinho Tinto Reserva", "Batata Doce", "Piment\xF5es", "Tomate Maduro", "Louro e Alho"],
        allergens: [],
        dietary: ["gluten_free", "lactose_free"],
        pairing: "Vinho Tinto Alentejano ou D\xE3o Reserva.",
        prepTimeMinutes: 40,
        calories: 720,
        imageUrl: "https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?w=600&auto=format&fit=crop&q=80"
      },
      {
        id: "item-4",
        category: "pratos_principais",
        name: "Calulu de Peixe e Camar\xE3o do Bengo",
        description: "Prato tradicional do Bengo com peixe seco, camar\xE3o fresco, quiabo, berinjela, tomate e \xF3leo de palma, servido com arroz branco soltinho.",
        price: 17500,
        ingredients: ["Peixe Seco do Bengo", "Camar\xE3o Fresco", "Quiabo", "Berinjela", "Tomate Maduro", "\xD3leo de Palma", "Arroz Branco"],
        allergens: ["Peixe", "Camar\xE3o"],
        dietary: ["gluten_free", "lactose_free"],
        pairing: "Cerveja Cuca ou Vinho Verde.",
        prepTimeMinutes: 50,
        calories: 650,
        imageUrl: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=600&auto=format&fit=crop&q=80"
      },
      {
        id: "item-5",
        category: "pratos_principais",
        name: "Kizaka com Carne Seca e Farofa de Amendoim",
        description: "Folhas tenras de mandioca (kizaka) refogadas com carne seca desfiada, cebola, alho e farofa crocante de amendoim torrado.",
        price: 13500,
        ingredients: ["Kizaka Fresca", "Carne Seca de Vaca", "Amendoim Torrado", "Cebola", "Alho", "\xD3leo de Palma"],
        allergens: ["Amendoim"],
        dietary: ["gluten_free", "lactose_free", "low_carb"],
        pairing: "Funje de Milho ou Arroz Branco.",
        prepTimeMinutes: 30,
        calories: 520,
        imageUrl: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&auto=format&fit=crop&q=80"
      },
      {
        id: "item-6",
        category: "pratos_principais",
        name: "Feij\xE3o de \xD3leo de Palma com Arroz e Farofa",
        description: "Feij\xE3o preto cozinhado lentamente com dend\xE9m, cebola, tomate e especiarias, servido com arroz branco soltinho e farofa de kizaka.",
        price: 11e3,
        ingredients: ["Feij\xE3o Preto", "\xD3leo de Palma", "Arroz Branco", "Cebola", "Tomate", "Farinha de Mandioca"],
        allergens: [],
        dietary: ["vegan", "vegetarian", "gluten_free", "lactose_free"],
        pairing: "Suco de Abacaxi ou Cerveja.",
        prepTimeMinutes: 45,
        calories: 480,
        imageUrl: "https://images.unsplash.com/photo-1547592166-23ac45744b5d?w=600&auto=format&fit=crop&q=80"
      },
      {
        id: "item-7",
        category: "pratos_principais",
        name: "Arroz de Coco com Camar\xE3o",
        description: "Arroz cremoso de coco com camar\xF5es frescos grelhados, piment\xF5es e coentros. Prato t\xEDpico da costa de Angola.",
        price: 19e3,
        ingredients: ["Arroz Branco", "Coco Fresco", "Camar\xE3o Fresco", "Piment\xF5es", "Coentros", "Alho"],
        allergens: ["Camar\xE3o"],
        dietary: ["gluten_free", "lactose_free"],
        pairing: "Vinho Branco Seco ou Cerveja.",
        prepTimeMinutes: 35,
        calories: 620,
        imageUrl: "https://images.unsplash.com/photo-1565557623262-b51c2513a7e0?w=600&auto=format&fit=crop&q=80"
      },
      {
        id: "item-8",
        category: "pratos_principais",
        name: "Pir\xE3o de Mandioca com Carne de Porco",
        description: "Pir\xE3o cremoso de mandioca servido com carne de porco desfiada e molho de tomate caseiro.",
        price: 14e3,
        ingredients: ["Mandioca Fresca", "Carne de Porco", "Tomate Maduro", "Cebola", "Alho", "\xD3leo de Palma"],
        allergens: [],
        dietary: ["gluten_free", "lactose_free"],
        pairing: "Cerveja Cuca ou Vinho Tinto.",
        prepTimeMinutes: 40,
        calories: 580,
        imageUrl: "https://images.unsplash.com/photo-1511690656952-34342d5c71df?w=600&auto=format&fit=crop&q=80"
      },
      {
        id: "item-9",
        category: "entradas",
        name: "Choco Grelhado de Benguela com Molho Misto e Ginguba",
        description: "Choco fresco das costas de Benguela temperado com lim\xE3o e alho, grelhado na brasa e salpicado com ginguba torrada mo\xEDda.",
        price: 12e3,
        ingredients: ["Choco Fresco de Benguela", "Ginguba Torrada", "Lim\xE3o Taiti", "Alho", "Azeite Virgem"],
        allergens: ["Molusco", "Amendoim"],
        dietary: ["gluten_free", "lactose_free", "low_carb"],
        pairing: "Drink Kissangua Tradicional ou Vinho Verde.",
        isDailySpecial: true,
        prepTimeMinutes: 18,
        calories: 310,
        imageUrl: "https://images.unsplash.com/photo-1535399831218-d5bd36d1a6b3?w=600&auto=format&fit=crop&q=80"
      },
      {
        id: "item-10",
        category: "entradas",
        name: "Salada Tropical de Abacate e Frutas de Cabinda",
        description: "Mix de folhas frescas, abacate cremoso de Cabinda, manga, ginguba torrada crocante e vinagrete de m\xFAcua refrescante.",
        price: 8500,
        ingredients: ["Abacate de Cabinda", "Manga Fresca", "Ginguba Torrada", "Vinagrete de M\xFAcua", "Folhas Selecionadas"],
        allergens: ["Amendoim"],
        dietary: ["vegan", "vegetarian", "gluten_free", "lactose_free"],
        pairing: "Suco Natural de Maracuj\xE1 ou \xC1gua Mineral de Serra da Chela.",
        prepTimeMinutes: 12,
        calories: 240,
        imageUrl: "https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=600&auto=format&fit=crop&q=80"
      },
      {
        id: "item-11",
        category: "entradas",
        name: "Kissangua de Milho com Ginguba",
        description: "Bebida tradicional angolana fermentada de milho, servida gelada com um toque de amendoim torrado. Refrescante e nutritiva.",
        price: 4500,
        ingredients: ["Milho Branco", "Ginguba Torrada", "A\xE7\xFAcar Mascavo", "\xC1gua Mineral"],
        allergens: ["Amendoim"],
        dietary: ["vegan", "vegetarian", "gluten_free", "lactose_free"],
        pairing: "Acompanha Mufete e Pratos da Costa.",
        prepTimeMinutes: 5,
        calories: 120,
        imageUrl: "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600&auto=format&fit=crop&q=80"
      },
      {
        id: "item-12",
        category: "sobremesas",
        name: "Cocada Amarela de Luanda com Sorvete Artesanal de M\xFAcua",
        description: "Doce tradicional angolano feito com coco ralado fresco, gemas de ovo, a\xE7\xFAcar e canela, servido morno com bola de sorvete refrescante de m\xFAcua.",
        price: 5500,
        ingredients: ["Coco Ralado Fresco", "Gemas de Ovos", "M\xFAcua (Fruto do Baob\xE1)", "Leite", "Canela em P\xF3"],
        allergens: ["Ovo", "Lactose"],
        dietary: ["vegetarian"],
        pairing: "Caf\xE9 de Amboim (Cuanza Sul) ou Licor de M\xFAcua.",
        prepTimeMinutes: 15,
        calories: 390,
        imageUrl: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&auto=format&fit=crop&q=80"
      },
      {
        id: "item-13",
        category: "sobremesas",
        name: "Bolo de Fuba de Mandioca com M\xFAcua",
        description: "Bolo fofo de fuba de mandioca com polpa de m\xFAcua, coco e amendoim. Perfeito para acompanhar caf\xE9 angolano.",
        price: 4e3,
        ingredients: ["Fuba de Mandioca", "Polpa de M\xFAcua", "Coco Ralado", "Amendoim", "Ovos", "A\xE7\xFAcar"],
        allergens: ["Ovo", "Amendoim", "Gl\xFAten (se usar farinha mista)"],
        dietary: ["vegetarian"],
        pairing: "Caf\xE9 de Amboim ou Ch\xE1 de M\xFAcua.",
        prepTimeMinutes: 20,
        calories: 280,
        imageUrl: "https://images.unsplash.com/photo-1606313564200-e75d5e304760?w=600&auto=format&fit=crop&q=80"
      },
      {
        id: "item-14",
        category: "supermercado_gourmet",
        name: "Kit Sacola Hortifruti Org\xE2nico do Huambo (Supermercado)",
        description: "Cesta semanal com produtos colhidos no planalto do Huambo: mandioca fresca, batata doce, banana p\xE3o, tomate de rama e farinha de mandioca fuba fina.",
        price: 12500,
        ingredients: ["Mandioca do Huambo", "Batata Doce Amarela", "Banana P\xE3o", "Tomate Org\xE2nico", "Fuba de Mandioca"],
        allergens: [],
        dietary: ["vegan", "vegetarian", "gluten_free", "lactose_free"],
        pairing: "Perfeito para preparar almo\xE7os t\xEDpicos angolanos em fam\xEDlia.",
        isPromotion: true,
        promotionDetails: "Quarta-Feira Kwanza Verde: Compre o Kit e ganhe 1kg de Ginguba torrada!",
        imageUrl: "https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=600&auto=format&fit=crop&q=80"
      },
      {
        id: "item-15",
        category: "supermercado_gourmet",
        name: "Combo Temperos Angolanos Essenciais",
        description: "Kit com pimenta gindo mo\xEDda, sal grosso, alho seco, louro, \xF3leo de palma 500ml e colher de pau tradicional para preparar pratos aut\xEAnticos.",
        price: 8500,
        ingredients: ["Pimenta Gindo Mo\xEDda", "Sal Grosso", "Alho Seco", "Louro", "\xD3leo de Palma 500ml"],
        allergens: [],
        dietary: ["vegan", "vegetarian", "gluten_free", "lactose_free"],
        pairing: "Essencial para Muamba, Mufete e Caldeirada.",
        prepTimeMinutes: 0,
        imageUrl: "https://images.unsplash.com/photo-1596040033227-a4f6f528f3d3?w=600&auto=format&fit=crop&q=80"
      },
      {
        id: "item-16",
        category: "supermercado_gourmet",
        name: "Cerveja Cuca Gelada 6-Pack",
        description: "Cerveja angolana mais amada, gelada e refrescante. Combina perfeitamente com Mufete, Muamba e Choco.",
        price: 7500,
        ingredients: ["\xC1gua", "Malte", "L\xFApulo", "Fermento"],
        allergens: ["Gl\xFAten"],
        dietary: [],
        pairing: "Combina com todos os pratos principais.",
        isPromotion: true,
        promotionDetails: "Happy Hour: Leve 6 pague 5!",
        imageUrl: "https://images.unsplash.com/photo-1608270586620-c24800f26089?w=600&auto=format&fit=crop&q=80"
      },
      {
        id: "item-17",
        category: "bebidas",
        name: "Suco Natural de M\xFAcua e Maracuj\xE1",
        description: "Suco refrescante de m\xFAcua (fruto do baob\xE1) e maracuj\xE1, rico em vitamina C. Sem conservantes.",
        price: 3500,
        ingredients: ["Polpa de M\xFAcua", "Maracuj\xE1", "\xC1gua Mineral", "Mel"],
        allergens: [],
        dietary: ["vegan", "vegetarian", "gluten_free", "lactose_free"],
        pairing: "Acompanha Muamba e Pratos do Planalto.",
        prepTimeMinutes: 5,
        calories: 90,
        imageUrl: "https://images.unsplash.com/photo-1600271886742-f049ecd451fe?w=600&auto=format&fit=crop&q=80"
      },
      {
        id: "item-18",
        category: "bebidas",
        name: "Caf\xE9 de Amboim (Cuanza Sul)",
        description: "Caf\xE9 robusta angolano de Amboim, torrado artesanalmente. Corpo encorpado e aroma intenso.",
        price: 2500,
        ingredients: ["Gr\xE3os de Caf\xE9 Robusta de Amboim"],
        allergens: [],
        dietary: ["vegan", "vegetarian", "gluten_free", "lactose_free"],
        pairing: "Cocada e Bolo de Fuba.",
        prepTimeMinutes: 3,
        calories: 5,
        imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefee?w=600&auto=format&fit=crop&q=80"
      }
    ];
    RECIPES_DATABASE = [
      {
        id: "rec-1",
        title: "Receita Tradicional de Muamba de Galinha Angolana",
        category: "Prato T\xEDpico de Angola",
        description: "Saiba como preparar a aut\xEAntica Muamba de Galinha com Funje de Mandioca e Molho de Dend\xE9m arom\xE1tico.",
        prepTime: "45 minutos",
        servings: "4 pessoas",
        chefTips: "Mantenha o fogo brando para o \xF3leo de palma incorporar perfeitamente com os quiabos e soltar o aroma caracter\xEDstico.",
        ingredients: [
          "1 Galinha inteira cortada em peda\xE7os",
          "200ml de \xD3leo de Palma (Dend\xE9m pur\xEDssimo)",
          "15 Quiabos frescos cortados ao meio",
          "1 Ab\xF3bora pequena cortada em cubos (opcional)",
          "1 Cebola grande bem picada",
          "4 Dentes de alho amassados com sal e gindo",
          "500g de Fuba de Mandioca para o Funje",
          "1 Litro de \xE1gua fervente para o Funje"
        ],
        instructions: [
          "Tempere a galinha com o alho, sal e gindo mo\xEDdo. Deixe marinar por 20 minutos.",
          "Numa panela de ferro, refogue a cebola no \xF3leo de palma at\xE9 dourar suavemente.",
          "Junte os peda\xE7os de galinha e deixe selar at\xE9 ganhar cor avermelhada do dend\xE9m.",
          "Adicione \xE1gua morna suficiente e deixe cozinhar em fogo m\xE9dio por 25 minutos.",
          "Junte os quiabos e os cubos de ab\xF3bora. Deixe apurar at\xE9 o molho ficar espesso e aveludado.",
          "Para o Funje: numa panela com \xE1gua a ferver, v\xE1 vertendo a fuba de mandioca aos poucos, batendo vigorosamente com a colher de pau at\xE9 obter um creme firme e sem grumos.",
          "Sirva a Muamba bem quente regada sobre o Funje numa travessa de barro."
        ],
        allergens: [],
        pairing: "Cerveja Cuca bem gelada ou Suco de M\xFAcua natural."
      },
      {
        id: "rec-2",
        title: "Receita do Mufete da Ilha de Luanda",
        category: "Especialidade Praiana de Luanda",
        description: "O verdadeiro Mufete com peixe cacusso grelhado no carv\xE3o, feij\xE3o de \xF3leo de palma e molho de cebola picante.",
        prepTime: "30 minutos",
        servings: "2 a 3 pessoas",
        chefTips: "D\xEA cortes diagonais no peixe cacusso antes de ir ao carv\xE3o para absorver bem o sal grosso e o lim\xE3o.",
        ingredients: [
          "2 Peixes Cacusso frescos limpos",
          "300g de Feij\xE3o cozido temperado com \xF3leo de palma e alho",
          "2 Bananas p\xE3o assadas na brasa",
          "200g de Farofa de Kizaka temperada",
          "1 Cebola roxa picada em cubinhos",
          "2 Pimentas gindo picadas",
          "Sumo de 2 lim\xF5es de Luanda e azeite"
        ],
        instructions: [
          "Tempere os cacussos com sal grosso, alho e sumo de lim\xE3o.",
          "Grelhe na brasa de carv\xE3o quente por 8 a 10 minutos de cada lado at\xE9 a pele ficar crocante.",
          "Para o molho misto: misture a cebola roxa picada, gindo, azeite, vinagre, lim\xE3o e uma pitada de sal.",
          "Aque\xE7a o feij\xE3o com \xF3leo de palma at\xE9 ficar bem cremoso.",
          "Sirva o cacusso na travessa com o feij\xE3o de \xF3leo de palma, a banana p\xE3o assada, a kizaka e cubra o peixe com o molho de cebola."
        ],
        allergens: ["Peixe"],
        pairing: "Cerveja Nocal ou Vinho Branco gelado."
      },
      {
        id: "rec-3",
        title: "Calulu de Peixe e Camar\xE3o do Bengo",
        category: "Prato Tradicional do Bengo",
        description: "Calulu saud\xE1vel e saboroso com peixe seco, camar\xE3o fresco, quiabo, berinjela e molho de dend\xE9m.",
        prepTime: "55 minutos",
        servings: "6 pessoas",
        chefTips: "Demolhe o peixe seco em \xE1gua morna por 30 minutos antes de cozinhar para reduzir o sal e amolecer a carne.",
        ingredients: [
          "500g de Peixe seco do Bengo (cherne ou carpa)",
          "300g de Camar\xE3o fresco",
          "200g de Quiabo fresco",
          "1 Berinjela grande",
          "3 Tomates maduros picados",
          "1 Cebola grande",
          "4 Dentes de alho",
          "150ml de \xD3leo de Palma",
          "\xC1gua e sal a gosto"
        ],
        instructions: [
          "Demolhe o peixe seco em \xE1gua morna por 30 minutos. Escorra bem.",
          "Refogue a cebola e o alho no \xF3leo de palma at\xE9 dourar.",
          "Junte o tomate e deixe apurar por 5 minutos.",
          "Adicione o peixe seco, o camar\xE3o, a berinjela em rodelas e o quiabo.",
          "Junte \xE1gua suficiente para cobrir os ingredientes.",
          "Deixe cozinhar em fogo m\xE9dio por 45 minutos at\xE9 o molho ficar espesso.",
          "Sirva com arroz branco soltinho ou funje de milho."
        ],
        allergens: ["Peixe", "Camar\xE3o"],
        pairing: "Arroz branco e suco de maracuj\xE1."
      },
      {
        id: "rec-4",
        title: "Mufete Vegano de Feij\xE3o e Abacate",
        category: "Receita Vegana Angolana",
        description: "Vers\xE3o vegana do cl\xE1ssico Mufete com feij\xE3o de \xF3leo de palma, banana p\xE3o assada, abacate cremoso e molho de cebola sem ingredientes de origem animal.",
        prepTime: "25 minutos",
        servings: "2 pessoas",
        chefTips: "Use abacate bem maduro para dar cremosidade e substituir o \u201Cpeixe\u201D sem perder a tradi\xE7\xE3o.",
        ingredients: [
          "400g de Feij\xE3o preto cozido temperado com dend\xE9m",
          "200g de Farofa de Kizaka",
          "2 Bananas p\xE3o assadas",
          "1 Abacate grande bem maduro",
          "1 Cebola roxa picada",
          "2 Pimentas gindo",
          "Sumo de lim\xE3o e azeite"
        ],
        instructions: [
          "Prepare o feij\xE3o com \xF3leo de palma, alho e cebola.",
          "Grelhe as bananas p\xE3o at\xE9 ficarem douradas.",
          "Fa\xE7a uma farofa com kizaka, amendoim torrado e farinha de mandioca.",
          "Prepare o molho misto com cebola, gindo, azeite e lim\xE3o.",
          "Corte o abacate em fatias grossas.",
          "Monte o prato com feij\xE3o, banana p\xE3o, farofa, abacate e molho por cima."
        ],
        allergens: ["Amendoim"],
        pairing: "Suco de manga ou \xE1gua de coco."
      },
      {
        id: "rec-5",
        title: "Canja de Galinha Tradicional Angolana",
        category: "Sopa e Canja",
        description: "Canja reconfortante de galinha caipira com arroz, cenoura, coentros e um toque de gingo. Ideal para noites frias ou convalescen\xE7a.",
        prepTime: "50 minutos",
        servings: "4 pessoas",
        chefTips: "Use galinha caipira angolana para um caldo mais encorpado e nutritivo.",
        ingredients: [
          "1 Galinha inteira",
          "1 Ch\xE1vena de arroz branco",
          "2 Cenouras m\xE9dias",
          "1 Cebola grande",
          "3 Dentes de alho",
          "Coentros frescos",
          "Sal e gingo a gosto"
        ],
        instructions: [
          "Cozinhe a galinha em \xE1gua com sal, cebola e alho por 40 minutos.",
          "Retire a galinha, desfie a carne e reserve o caldo.",
          "Junte o arroz ao caldo e deixe cozinhar at\xE9 ficar cremoso.",
          "Adicione a cenoura em cubos e deixe cozinhar por mais 10 minutos.",
          "Volte a colocar o frango desfiado.",
          "Tempere com sal, gingo e polvilhe coentros frescos picados."
        ],
        allergens: [],
        pairing: "P\xE3o de milho fresco ou bolo de fuba."
      },
      {
        id: "rec-6",
        title: "Arroz de Coco com Camar\xE3o",
        category: "Prato da Costa Angolana",
        description: "Arroz cremoso de coco com camar\xF5es frescos grelhados, piment\xF5es e coentros. Perfeito para jantares especiais.",
        prepTime: "35 minutos",
        servings: "4 pessoas",
        chefTips: "Use leite de coco fresco para um sabor mais aut\xEAntico e cremoso.",
        ingredients: [
          "2 Ch\xE1venas de arroz branco",
          "400ml de leite de coco fresco",
          "300g de Camar\xE3o fresco m\xE9dio",
          "1 Piment\xE3o vermelho",
          "1 Piment\xE3o amarelo",
          "Coentros frescos",
          "Alho, cebola e azeite"
        ],
        instructions: [
          "Refogue o arroz no azeite com cebola e alho picados.",
          "Junte o leite de coco e a mesma quantidade de \xE1gua.",
          "Deixe cozinhar em fogo baixo at\xE9 o arroz ficar cremoso.",
          "Grelhe os camar\xF5es temperados com sal, lim\xE3o e piment\xE3o.",
          "Finalize o arroz com coentros picados e cubra com os camar\xF5es grelhados."
        ],
        allergens: ["Camar\xE3o"],
        pairing: "Vinho branco seco ou cerveja gelada."
      },
      {
        id: "rec-7",
        title: "Funje de Milho com Molho de Tomate",
        category: "Acompanhamento Tradicional",
        description: "Funje cremoso de milho servido com molho de tomate caseiro, cebola e coentros. O acompanhamento ideal para qualquer prato angolano.",
        prepTime: "20 minutos",
        servings: "4 pessoas",
        chefTips: "Misture o fub\xE1 de milho com \xE1gua fria antes de levar ao fogo para evitar grumos.",
        ingredients: [
          "500g de Fub\xE1 de Milho fino",
          "1 Litro de \xE1gua fervente",
          "4 Tomates maduros",
          "1 Cebola grande",
          "Coentros frescos",
          "Sal e \xF3leo de palma"
        ],
        instructions: [
          "Misture o fub\xE1 com \xE1gua fria at\xE9 ficar homog\xE9neo.",
          "Leve ao fogo mexendo sempre at\xE9 ferver e engrossar.",
          "Para o molho: refogue a cebola no \xF3leo de palma, junte os tomates picados e deixe apurar.",
          "Ajuste o sal e finalize com coentros.",
          "Sirva o funje com o molho por cima."
        ],
        allergens: [],
        pairing: "Qualquer prato principal angolano."
      },
      {
        id: "rec-8",
        title: "Mufete Vegano de Feij\xE3o e Abacate",
        category: "Receita Vegana Angolana",
        description: "Vers\xE3o vegana do cl\xE1ssico Mufete com feij\xE3o de \xF3leo de palma, banana p\xE3o assada, abacate cremoso e molho de cebola sem ingredientes de origem animal.",
        prepTime: "25 minutos",
        servings: "2 pessoas",
        chefTips: "Use abacate bem maduro para dar cremosidade e substituir o \u201Cpeixe\u201D sem perder a tradi\xE7\xE3o.",
        ingredients: [
          "400g de Feij\xE3o preto cozido temperado com dend\xE9m",
          "200g de Farofa de Kizaka",
          "2 Bananas p\xE3o assadas",
          "1 Abacate grande bem maduro",
          "1 Cebola roxa picada",
          "2 Pimentas gindo",
          "Sumo de lim\xE3o e azeite"
        ],
        instructions: [
          "Prepare o feij\xE3o com \xF3leo de palma, alho e cebola.",
          "Grelhe as bananas p\xE3o at\xE9 ficarem douradas.",
          "Fa\xE7a uma farofa com kizaka, amendoim torrado e farinha de mandioca.",
          "Prepare o molho misto com cebola, gindo, azeite e lim\xE3o.",
          "Corte o abacate em fatias grossas.",
          "Monte o prato com feij\xE3o, banana p\xE3o, farofa, abacate e molho por cima."
        ],
        allergens: ["Amendoim"],
        pairing: "Suco de manga ou \xE1gua de coco."
      },
      {
        id: "rec-9",
        title: "Kizaka com Carne Seca e Farofa de Amendoim",
        category: "Prato do Planalto Central",
        description: "Folhas tenras de mandioca refogadas com carne seca desfiada, cebola e farofa crocante de amendoim.",
        prepTime: "30 minutos",
        servings: "4 pessoas",
        chefTips: "Tempere a carne seca com alho e lim\xE3o antes de refogar para dar mais sabor.",
        ingredients: [
          "500g de Kizaka fresca",
          "300g de Carne seca dessalgada e desfiada",
          "100g de Amendoim torrado",
          "1 Cebola grande",
          "Alho e \xF3leo de palma"
        ],
        instructions: [
          "Refogue a cebola e o alho no \xF3leo de palma.",
          "Adicione a carne seca e deixe dourar.",
          "Junte a kizaka e mexa bem.",
          "Deixe cozinhar por 5 minutos em fogo baixo.",
          "Fa\xE7a uma farofa com amendoim torrado e farinha de milho.",
          "Sirva a kizaka com a farofa por cima."
        ],
        allergens: ["Amendoim"],
        pairing: "Funje de milho ou arroz branco."
      },
      {
        id: "rec-10",
        title: "Feij\xE3o de \xD3leo de Palma Vegano",
        category: "Receita Vegana",
        description: "Feij\xE3o preto cozinhado lentamente com dend\xE9m, cebola, alho e tomate. Rico em prote\xEDnas e sabor aut\xEAntico.",
        prepTime: "45 minutos",
        servings: "6 pessoas",
        chefTips: "Adicione um pouco de \xE1gua de cozimento do feij\xE3o para dar cremosidade ao molho.",
        ingredients: [
          "500g de Feij\xE3o preto",
          "200ml de \xD3leo de Palma",
          "3 Tomates maduros",
          "1 Cebola grande",
          "4 Dentes de alho",
          "Sal e pimenta a gosto"
        ],
        instructions: [
          "Cozinhe o feij\xE3o em \xE1gua e sal at\xE9 ficar macio.",
          "Refogue a cebola e o alho no \xF3leo de palma.",
          "Junte os tomates picados e deixe apurar.",
          "Adicione o feij\xE3o cozido e deixe apurar por 15 minutos.",
          "Ajuste o sal e sirva com arroz ou funje."
        ],
        allergens: [],
        pairing: "Arroz branco e salada de abacate."
      }
    ];
    RESERVATIONS_DB = [
      {
        id: "res-101",
        customerName: "Mateus Manuel Domingos",
        customerPhone: "+244 923 456 789",
        date: "2026-07-25",
        time: "20:00",
        guestsCount: 4,
        specialRequests: "Mesa na esplanada virada para a Marginal de Luanda.",
        status: "confirmada",
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      }
    ];
  }
});

// server/angolaPipeline.ts
async function executeAngolaPipeline(userQuery, city = "Luanda") {
  const startTime = Date.now();
  const weather = await fetchLiveWeather(city);
  const menuItems = INITIAL_MENU;
  const ragResult = retrieveRelevantChunks(userQuery, 4);
  const durationMs = Date.now() - startTime;
  return {
    durationMs,
    weather,
    ragResult,
    menuItems
  };
}
var init_angolaPipeline = __esm({
  "server/angolaPipeline.ts"() {
    init_weatherService();
    init_database();
    init_ragEngine();
  }
});

// server.ts
var server_exports = {};
__export(server_exports, {
  createApp: () => createApp,
  startServer: () => startServer
});
async function createApp() {
  const app = (0, import_express.default)();
  app.use(import_express.default.json({ limit: "20mb" }));
  app.use(import_express.default.urlencoded({ extended: true, limit: "20mb" }));
  const upload = (0, import_multer.default)({
    storage: import_multer.default.memoryStorage(),
    limits: { fileSize: 15 * 1024 * 1024 }
  });
  seedPreloadedDocs().catch((err) => console.error("Error seeding initial RAG docs:", err));
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", service: "Pense L\xF3gico Sabores - Restaurante & Supermercado Gourmet", timestamp: (/* @__PURE__ */ new Date()).toISOString() });
  });
  app.get("/api/rag/documents", (req, res) => {
    const docs = getAllRAGDocuments();
    res.json({ documents: docs.map((d) => ({ id: d.id, name: d.name, type: d.type, size: d.size, uploadDate: d.uploadDate, chunksCount: d.chunksCount, isPreloaded: d.isPreloaded })) });
  });
  app.post("/api/rag/upload", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ error: "Nenhum arquivo enviado." });
      const newDoc = await addDocumentToRAG(req.file.originalname, req.file.buffer, req.file.mimetype || "application/octet-stream");
      res.json({ message: "Documento indexado no RAG com sucesso!", document: { id: newDoc.id, name: newDoc.name, type: newDoc.type, chunksCount: newDoc.chunksCount, uploadDate: newDoc.uploadDate } });
    } catch (error) {
      console.error("RAG Upload Error:", error);
      res.status(500).json({ error: error.message || "Falha ao processar e indexar documento." });
    }
  });
  app.delete("/api/rag/documents/:id", (req, res) => {
    const success = deleteRAGDocument(req.params.id);
    if (success) res.json({ message: "Documento removido com sucesso." });
    else res.status(404).json({ error: "Documento n\xE3o encontrado." });
  });
  app.post("/api/weather", async (req, res) => {
    const city = req.body?.city || "Luanda";
    const data = await fetchLiveWeather(city);
    res.json(data);
  });
  app.get("/api/db/menu", (req, res) => res.json(INITIAL_MENU));
  app.get("/api/db/recipes", (req, res) => res.json(RECIPES_DATABASE));
  app.get("/api/db/reservations", (req, res) => res.json(RESERVATIONS_DB));
  app.post("/api/db/reservations", (req, res) => {
    try {
      const { customerName, customerPhone, date, time, guestsCount, specialRequests } = req.body;
      if (!customerName || !customerPhone || !date || !time || !guestsCount) return res.status(400).json({ error: "Preencha todos os campos obrigat\xF3rios da reserva." });
      const newRes = addReservation({ customerName, customerPhone, date, time, guestsCount: Number(guestsCount), specialRequests });
      res.json({ message: "Reserva realizada e confirmada no banco de dados com sucesso!", reservation: newRes });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app.post("/api/chat", async (req, res) => {
    try {
      const { prompt, city = "Luanda" } = req.body;
      if (!prompt || typeof prompt !== "string") return res.status(400).json({ error: "Prompt \xE9 obrigat\xF3rio." });
      const lowerPrompt = prompt.toLowerCase();
      const pipelineResult = await executeAngolaPipeline(prompt, city);
      const { weather, ragResult } = pipelineResult;
      let ragContextString = "";
      if (ragResult.chunks.length > 0) {
        ragContextString = ragResult.chunks.map((c, idx) => `--- DOCUMENTO RAG #${idx + 1} [Arquivo: "${c.docName}", P\xE1gina: ${c.pageNumber || 1}] ---
${c.text}`).join("\n\n");
      } else {
        ragContextString = "Nenhum documento RAG relevante encontrado na base.";
      }
      let responseText = "";
      const foundMenu = INITIAL_MENU.find((m) => lowerPrompt.includes(m.name.toLowerCase()));
      const foundRecipe = RECIPES_DATABASE.find((r) => lowerPrompt.includes(r.title.toLowerCase().split(" ")[0]) || lowerPrompt.includes("receita"));
      if (foundMenu) {
        responseText = `\u{1F4CB} **${foundMenu.name}**
Pre\xE7o: Kz ${foundMenu.price.toLocaleString("pt-AO")},00 AOA

${foundMenu.description}

Tempo de preparo: ${foundMenu.prepTimeMinutes || 15} minutos.`;
      } else if (foundRecipe) {
        responseText = `\u{1F468}\u200D\u{1F373} **${foundRecipe.title}**
${foundRecipe.description}

**Ingredientes:**
${foundRecipe.ingredients.map((i) => `- ${i}`).join("\n")}

**Modo de Preparo:**
${foundRecipe.instructions.map((step, i) => `${i + 1}. ${step}`).join("\n")}

Dica do chef: ${foundRecipe.chefTips}`;
      } else if (lowerPrompt.includes("reserva") || lowerPrompt.includes("mesa")) {
        responseText = 'Para reservar uma mesa no Pense L\xF3gico Sabores, acesse a aba "Reservas Luanda" no menu superior e preencha o formul\xE1rio com seu nome, telefone, data, hora e n\xFAmero de pessoas. A confirma\xE7\xE3o \xE9 imediata!';
      } else if (lowerPrompt.includes("horario") || lowerPrompt.includes("funciona") || lowerPrompt.includes("aberto")) {
        responseText = "O Pense L\xF3gico Sabores funciona todos os dias da semana. O atendimento \xE9 das 11h00 \xE0s 23h00 em Talatona e Marginal de Luanda.";
      } else if (lowerPrompt.includes("localizacao") || lowerPrompt.includes("onde") || lowerPrompt.includes("endereco")) {
        responseText = "Estamos localizados em Luanda, Angola, com atendimento em Talatona, Miramar e Baixa de Luanda. Visite-nos para uma experi\xEAncia gastron\xF4mica inesquec\xEDvel!";
      } else if (lowerPrompt.includes("preco") || lowerPrompt.includes("quanto custa") || lowerPrompt.includes("kwanzas")) {
        responseText = `Todos os nossos pre\xE7os s\xE3o em Kwanzas (AOA). O card\xE1pio completo inclui:
${INITIAL_MENU.slice(0, 6).map((m) => `\u2022 ${m.name}: Kz ${m.price.toLocaleString("pt-AO")},00 AOA`).join("\n")}

Consulte o card\xE1pio completo para mais op\xE7\xF5es!`;
      } else if (lowerPrompt.includes("clima") || lowerPrompt.includes("temperatura")) {
        responseText = `Em ${weather.city}, a temperatura atual \xE9 de ${weather.temperature}\xB0C com ${weather.condition}. ${weather.recommendation}`;
      } else if (lowerPrompt.includes("muamba")) {
        responseText = "A Muamba de Galinha \xE9 um prato tradicional angolano preparado com galinha, quiabo, dend\xE9m e farinha de mandioca. Acompanha funje cremoso. Pre\xE7o: Kz 14.500,00 AOA.";
      } else if (lowerPrompt.includes("mufete") || lowerPrompt.includes("cacusso")) {
        responseText = "O Mufete de Cacusso \xE9 um prato da Ilha de Luanda com peixe grelhado, feij\xE3o de palma, banana-p\xE3o, batata cozida e gindungo. Pre\xE7o: Kz 16.500,00 AOA.";
      } else if (lowerPrompt.includes("caldeirada")) {
        responseText = "A Caldeirada de Cabrito da Hu\xEDla \xE9 um prato reconfortante com cabrito marinado em vinho tinto, alho, louro, piment\xE3o e batata doce. Pre\xE7o: Kz 18.500,00 AOA.";
      } else if (lowerPrompt.includes("choco")) {
        responseText = "O Choco Grelhado com Molho Misto e Ginguba Torrada \xE9 uma especialidade da costa de Benguela. Pre\xE7o: Kz 12.000,00 AOA.";
      } else if (lowerPrompt.includes("promocao") || lowerPrompt.includes("desconto")) {
        const promos = INITIAL_MENU.filter((m) => m.isPromotion);
        if (promos.length > 0) {
          responseText = "\u{1F389} Promo\xE7\xF5es em destaque:\n" + promos.map((p) => `\u2022 ${p.name}: ${p.promotionDetails || `Kz ${p.price.toLocaleString("pt-AO")},00 AOA`}`).join("\n");
        } else {
          responseText = "No momento n\xE3o h\xE1 promo\xE7\xF5es ativas, mas acompanhe nosso card\xE1pio que sempre temos novidades!";
        }
      } else if (lowerPrompt.includes("supermercado")) {
        responseText = 'Nosso Supermercado Gourmet oferece hortifruti do Huambo, produtos importados, vinhos, queijos artesanais, sucos naturais e muito mais. Visite a aba "Card\xE1pio AOA" para ver todos os produtos!';
      } else if (lowerPrompt.includes("pagamento") || lowerPrompt.includes("cartao") || lowerPrompt.includes("dinheiro")) {
        responseText = "Aceitamos pagamentos em Dinheiro (Kwanza), Multicaixa, Transfer\xEAncia Banc\xE1ria e Cart\xF5es de Cr\xE9dito/D\xE9bito.";
      } else if (lowerPrompt.includes("entrega")) {
        responseText = "Fazemos entregas em Talatona, Maianga, Alvalade e Miramar. O tempo m\xE9dio de entrega \xE9 de 40 a 60 minutos.";
      } else if (lowerPrompt.includes("vegetariano") || lowerPrompt.includes("vegano") || lowerPrompt.includes("gluten") || lowerPrompt.includes("dieta")) {
        responseText = 'Temos op\xE7\xF5es para todas as dietas! Temos pratos vegetarianos, veganos, sem gl\xFAten e low carb. Consulte a aba "Card\xE1pio AOA" e use os filtros de restri\xE7\xE3o alimentar para encontrar o que melhor se adapta a voc\xEA.';
      } else if (lowerPrompt.includes("obrigado") || lowerPrompt.includes("obrigada") || lowerPrompt.includes("valeu")) {
        responseText = "Obrigado pela prefer\xEAncia! Estamos \xE0 disposi\xE7\xE3o para qualquer outra d\xFAvida. Kamba, volte sempre!";
      } else if (lowerPrompt.includes("bom dia")) {
        responseText = "Bom dia! Seja bem-vindo ao Pense L\xF3gico Sabores. Como posso ajud\xE1-lo hoje?";
      } else if (lowerPrompt.includes("boa tarde")) {
        responseText = "Boa tarde! Kamba, seja bem-vindo. Como posso ajud\xE1-lo hoje?";
      } else if (lowerPrompt.includes("boa noite")) {
        responseText = "Boa noite! Seja bem-vindo ao Pense L\xF3gico Sabores. Estamos \xE0 disposi\xE7\xE3o!";
      } else if (lowerPrompt.includes("receita") || lowerPrompt.includes("como fazer") || lowerPrompt.includes("preparar")) {
        responseText = `Temos v\xE1rias receitas tradicionais angolanas dispon\xEDveis! Algumas delas:

\u2022 Muamba de Galinha: prato nacional, preparado com galinha, dend\xE9m e quiabo. Pre\xE7o: Kz 14.500,00 AOA.
\u2022 Mufete de Cacusso: peixe grelhado com feij\xE3o de \xF3leo de palma e banana p\xE3o. Pre\xE7o: Kz 16.500,00 AOA.
\u2022 Calulu de Peixe e Camar\xE3o: prato do Bengo com peixe seco e quiabo. Pre\xE7o: Kz 17.500,00 AOA.
\u2022 Mufete Vegano de Feij\xE3o: vers\xE3o 100% vegetal com abacate e farofa. Pre\xE7o: Kz 13.500,00 AOA.
\u2022 Canja de Galinha Tradicional: reconfortante e nutritiva. Pre\xE7o: Kz 6.500,00 AOA.

Pe\xE7a mais detalhes sobre qualquer uma delas!`;
      } else if (lowerPrompt.includes("onde") && (lowerPrompt.includes("comprar") || lowerPrompt.includes("encontrar") || lowerPrompt.includes("tem") || lowerPrompt.includes("adquirir"))) {
        responseText = `\u{1F345} Ingredientes t\xEDpicos e onde encontrar em Luanda:

\u2022 Tomate fresco: Mercado do Kinaxixe, Mercado da Maianga e Supermercado Kero.
\u2022 \xD3leo de palma (dend\xE9m): Supermercado Kero, Shoprite e Supermercado P\xE3o de A\xE7\xFAcar.
\u2022 Quiabo e kizaka: Mercado do Kinaxixe e Mercado Municipal de Talatona.
\u2022 Cacusso fresco (peixe): Mercado da Ilha de Luanda e Mercado do Corimba.
\u2022 M\xFAcua (fruto do baob\xE1): Mercado do Kinaxixe na \xE9poca da fruta (agosto a outubro).
\u2022 Ginguba torrada: Supermercados e quinquelarias em Talatona.
\u2022 Fub\xE1 de mandioca e milho: Mercado do Huambo (no Supermercado Gourmet) e Mercado de Viana.
\u2022 Cerveja Cuca e refrescos: Qualquer supermercado, boteco ou loja de conveni\xEAncia em Luanda.`;
      } else if (lowerPrompt.includes("tempo") || lowerPrompt.includes("demora") || lowerPrompt.includes("preparo") || lowerPrompt.includes("minuto")) {
        responseText = `\u23F1\uFE0F Tempos de preparo dos nossos pratos:

\u2022 Muamba de Galinha: 35 minutos
\u2022 Mufete de Cacusso: 25 minutos
\u2022 Caldeirada de Cabrito: 40 minutos
\u2022 Calulu de Peixe e Camar\xE3o: 50 minutos
\u2022 Kizaka com Carne Seca: 30 minutos
\u2022 Feij\xE3o de \xD3leo de Palma: 45 minutos
\u2022 Arroz de Coco com Camar\xE3o: 35 minutos
\u2022 Canja de Galinha: 50 minutos
\u2022 Choco Grelhado: 18 minutos
\u2022 Cocada Amarela: 15 minutos
\u2022 Bolo de Fuba: 20 minutos

O tempo pode variar conforme a quantidade e o m\xE9todo de coc\xE7\xE3o.`;
      } else if (lowerPrompt.includes("ingrediente") || lowerPrompt.includes("tem") || lowerPrompt.includes("o que e") || lowerPrompt.includes("qual")) {
        responseText = `\u{1F958} Ingredientes tradicionais angolanos que usamos no Pense L\xF3gico Sabores:

\u2022 Dend\xE9m: \xF3leo de palma que d\xE1 cor e sabor \xE0 Muamba e ao Feij\xE3o.
\u2022 Gindo: pimenta angolana t\xEDpica, usada em molhos e temperos.
\u2022 Quiabo: vegetal fresco usado no Calulu e na Muamba.
\u2022 Funje: massa de mandioca ou milho, acompanhamento nacional.
\u2022 Kizaka: folhas de mandioca refogadas com carne seca ou peixe.
\u2022 M\xFAcua: fruto do baob\xE1, usado em sucos, doces e sorvetes.
\u2022 Ginguba: amendoim torrado, usado em farofas e molhos.
\u2022 Banana p\xE3o: banana da terra assada, acompanha Mufete.
\u2022 Cacusso: peixe t\xEDpico da costa de Luanda.
\u2022 Feij\xE3o preto: base para feij\xE3o de \xF3leo de palma e calulu.`;
      } else if (lowerPrompt.includes("harmoniza") || lowerPrompt.includes("bebida") || lowerPrompt.includes("cerveja") || lowerPrompt.includes("vinho")) {
        responseText = `\u{1F37B} Harmoniza\xE7\xF5es recomendadas:

\u2022 Muamba de Galinha \u2192 Cerveja Cuca bem gelada ou Suco de M\xFAcua.
\u2022 Mufete de Cacusso \u2192 Vinho Branco Seco ou Cerveja Nocal.
\u2022 Caldeirada de Cabrito \u2192 Vinho Tinto Reserva (Alentejano).
\u2022 Calulu de Peixe \u2192 Cerveja Cuca ou Vinho Verde.
\u2022 Choco Grelhado \u2192 Drink Kissangua ou Vinho Verde.
\u2022 Arroz de Coco com Camar\xE3o \u2192 Vinho Branco Seco.
\u2022 Kizaka com Carne Seca \u2192 Cerveja ou Vinho Tinto jovem.
\u2022 Feij\xE3o de \xD3leo de Palma \u2192 Suco de Abacaxi ou Cerveja.`;
      } else if (lowerPrompt.includes("dica") || lowerPrompt.includes("chef") || lowerPrompt.includes("segredo") || lowerPrompt.includes("truque")) {
        responseText = `\u{1F468}\u200D\u{1F373} Dicas do Chef Pense L\xF3gico Sabores:

1. Para Muamba perfeita: mantenha o fogo brando e use dend\xE9m pur\xEDssimo.
2. Mufete aut\xEAntico: grelhe o cacusso em brasa de carv\xE3o sem pressa.
3. Calulu saboroso: demolhe o peixe seco por 30min antes de cozinhar.
4. Funje sem grumos: misture o fub\xE1 com \xE1gua fria antes de levar ao fogo.
5. Molho de cebola para Mufete: pique em cubos bem pequenos e deixe descansar 10min com lim\xE3o.
6. Cozinhar mandioca: coloque sal na \xE1gua para ficar mais saborosa.
7. Feij\xE3o de \xF3leo de palma: adicione um pouco de \xE1gua do cozimento para dar cremosidade.
8. Conservar dend\xE9m: guarde em frasco escuro longe da luz para n\xE3o oxidar.`;
      } else if (lowerPrompt.includes("historia") || lowerPrompt.includes("origem") || lowerPrompt.includes("tradicao") || lowerPrompt.includes("cultura")) {
        responseText = `\u{1F4DA} Hist\xF3ria e tradi\xE7\xE3o da culin\xE1ria angolana:

\u2022 A Muamba \xE9 considerada o prato nacional de Angola, com ra\xEDzes nas tribos do interior.
\u2022 O Mufete \xE9 a especialidade da Ilha de Luanda, consumido h\xE1 s\xE9culos pelos pescadores.
\u2022 A Caldeirada de Cabrito vem da Hu\xEDla, onde o cabrito \xE9 criado solto no planalto.
\u2022 O Choco \xE9 tradi\xE7\xE3o da costa de Benguela, pescado e grelhado \xE0 beira-mar.
\u2022 O Calulu do Bengo \xE9 um prato de influ\xEAncia portuguesa e africana.
\u2022 A Kizaka \xE9 um prato do planalto central, com mandioca cultivada no Huambo.
\u2022 A M\xFAcua \xE9 s\xEDmbolo da Angola rural, consumida h\xE1 gera\xE7\xF5es.`;
      } else if (lowerPrompt.includes("tomate")) {
        responseText = "O tomate \xE9 base da culin\xE1ria angolana. Usamos tomate maduro fresco no Calulu, Muamba, Caldeirada e molhos. O melhor molho \xE9 o tomate de rama do Huambo, dispon\xEDvel no nosso Supermercado Gourmet. Para saladas, recomendamos o tomate italiano de Cabinda. Pre\xE7o m\xE9dio do tomate org\xE2nico: Kz 850,00 AOA/kg no Supermercado.";
      } else if (lowerPrompt.includes("quanto") && (lowerPrompt.includes("tempo") || lowerPrompt.includes("minuto"))) {
        responseText = `\u23F1\uFE0F Tempos de preparo dos nossos pratos:

\u2022 Muamba de Galinha: 35 minutos
\u2022 Mufete de Cacusso: 25 minutos
\u2022 Caldeirada de Cabrito: 40 minutos
\u2022 Calulu de Peixe e Camar\xE3o: 50 minutos
\u2022 Kizaka com Carne Seca: 30 minutos
\u2022 Feij\xE3o de \xD3leo de Palma: 45 minutos
\u2022 Arroz de Coco com Camar\xE3o: 35 minutos
\u2022 Canja de Galinha: 50 minutos
\u2022 Choco Grelhado: 18 minutos
\u2022 Cocada Amarela: 15 minutos
\u2022 Bolo de Fuba: 20 minutos

O tempo pode variar conforme a quantidade e o m\xE9todo de coc\xE7\xE3o.`;
      } else if (lowerPrompt.includes("quanto custa") || lowerPrompt.includes("preco")) {
        responseText = `Todos os nossos pre\xE7os s\xE3o em Kwanzas (AOA). Alguns destaques:
\u2022 Muamba de Galinha: Kz 14.500,00 AOA
\u2022 Mufete de Cacusso: Kz 16.500,00 AOA
\u2022 Caldeirada de Cabrito: Kz 18.500,00 AOA
\u2022 Calulu de Peixe: Kz 17.500,00 AOA
\u2022 Kizaka com Carne Seca: Kz 13.500,00 AOA
\u2022 Feij\xE3o de \xD3leo de Palma: Kz 11.000,00 AOA
\u2022 Arroz de Coco: Kz 19.000,00 AOA

Consulte o card\xE1pio completo para mais op\xE7\xF5es!`;
      } else if (lowerPrompt.includes("quero receita") || lowerPrompt.includes("me ensina") || lowerPrompt.includes("ensina fazer") || lowerPrompt.includes("receita de")) {
        responseText = `Claro! Temos receitas tradicionais angolanas deliciosas:

\u2022 **Muamba de Galinha**: com dend\xE9m, quiabo e funje. 45min, 4pessoas.
\u2022 **Mufete da Ilha**: cacusso grelhado com feij\xE3o de \xF3leo de palma. 30min.
\u2022 **Calulu de Peixe**: peixe seco, camar\xE3o, quiabo e berinjela. 55min.
\u2022 **Mufete Vegano**: feij\xE3o, abacate, banana p\xE3o e molho de cebola. 25min.
\u2022 **Canja de Galinha**: caldo reconfortante com arroz e coentros. 50min.
\u2022 **Kizaka com Carne Seca**: farofa de amendoim e mandioca. 30min.
\u2022 **Feij\xE3o de \xD3lio de Palma Vegano**: rico em prote\xEDnas, sem gl\xFAten. 45min.

Pe\xE7a a receita completa de qualquer uma!`;
      } else if (lowerPrompt.includes("ingredientes") && (lowerPrompt.includes("onde") || lowerPrompt.includes("comprar"))) {
        responseText = `Encontre os melhores ingredientes angolanos em Luanda:

\u2022 **Mercado do Kinaxixe**: tomate fresco, quiabo, gindo, kizaka, m\xFAcua (quando em \xE9poca).
\u2022 **Mercado da Maianga**: mandioca, batata doce, banana p\xE3o, farinha de mandioca.
\u2022 **Mercado da Ilha de Luanda**: cacusso fresco, camar\xE3o e marisco.
\u2022 **Supermercado Kero e Shoprite**: \xF3leo de palma, ginguba torrada, cerveja Cuca, vinho.
\u2022 **Supermercado Gourmet Pense L\xF3gico Sabores**: Kit Hortifruti do Huambo, temperos essenciais e produtos importados.
\u2022 **Quinelas de Talatona e Alvalade**: especiarias, louro e condimentos secos.`;
      } else if (lowerPrompt.includes("pode") && (lowerPrompt.includes("comer") || lowerPrompt.includes("fazer") || lowerPrompt.includes("servir"))) {
        responseText = `Sugest\xF5es do dia baseadas no clima de Luanda:

\u2022 Clima quente (acima de 28\xB0C): Salada Tropical, Suco de M\xFAcua, Kissangua gelada e Mufete.
\u2022 Clima ameno (22\xB0C a 27\xB0C): Muamba de Galinha, Calulu ou Arroz de Coco.
\u2022 Clima frio/chuva (abaixo de 22\xB0C): Canja de Galinha, Caldeirada de Cabrito e Bolo de Fuba com caf\xE9.
\u2022 Para festa: Choco Grelhado, Cerveja Cuca e Cocada Amarela.
\u2022 Para almo\xE7o r\xE1pido: Feij\xE3o de \xD3leo de Palma com funje.`;
      } else if (lowerPrompt.includes("quero saber") || lowerPrompt.includes("me explica") || lowerPrompt.includes("o que e")) {
        responseText = "Kamba, posso explicar! A culin\xE1ria angolana \xE9 rica, diversa e muito saborosa. Usamos muito o \xF3leo de palma (dend\xE9m), a pimenta gindo, a mandioca (funje), o quiabo e o feij\xE3o preto. Os pratos mais famosos s\xE3o a Muamba de Galinha, o Mufete da Ilha de Luanda, a Caldeirada de Cabrito e o Calulu do Bengo. Todos eles s\xE3o acompanhados por arroz, funje ou farofa. Quer saber a receita de algum prato espec\xEDfico?";
      } else if (ragResult.chunks.length > 0) {
        responseText = `Encontrei informa\xE7\xF5es relevantes nos documentos:

${ragContextString.substring(0, 800)}${ragContextString.length > 800 ? "..." : ""}

(Informa\xE7\xE3o extra\xEDda dos documentos da base de conhecimento.)`;
      } else if (/comida|comer|cozinh[ae]r?|grelhad[ao]|assad[ao]|cozid[ao]|frit[ao]|peixe|carne|frango|marisco|sopa|salada|doce|sobremesa|lanche|almoc[oa]|jantar|petisco|tira[-\s]?gosto|porcao|acompanhamento|bebida|prato|menu|cardapio|culin[áa]ria|gastronomia|angolan[ao]/.test(lowerPrompt)) {
        const categories = [...new Set(INITIAL_MENU.map((m) => m.category))];
        responseText = `\u{1F958} **Culin\xE1ria Angolana \u2014 Pense L\xF3gico Sabores**

Temos uma variedade incr\xEDvel de pratos e produtos angolanos! Veja as categorias dispon\xEDveis:

${categories.map((c) => {
          const items = INITIAL_MENU.filter((m) => m.category === c);
          return `\u2022 **${c.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}** (${items.length} itens): ${items.slice(0, 3).map((i) => i.name.split(" ").slice(0, 4).join(" ") + "...").join(", ")}`;
        }).join("\n")}

\u{1F4B0} Todos os pre\xE7os em Kwanzas (AOA)

Pergunte-me sobre:
\u2022 Uma receita espec\xEDfica (Muamba, Mufete, Calulu, Caldeirada...)
\u2022 Onde encontrar ingredientes em Luanda
\u2022 Tempo de preparo e dicas do chef
\u2022 Harmoniza\xE7\xE3o de bebidas
\u2022 Pratos veganos, vegetarianos e sem gl\xFAten
\u2022 Hist\xF3rias e tradi\xE7\xF5es da gastronomia angolana

Digite o nome de um prato ou ingrediente que quero ajudar! \u{1F1E6}\u{1F1F4}`;
      } else {
        responseText = "Kamba, n\xE3o encontrei essa informa\xE7\xE3o espec\xEDfica na minha base de conhecimento de culin\xE1ria angolana. Posso ajud\xE1-lo com:\n\u2022 Receitas tradicionais (Muamba, Mufete, Calulu, Caldeirada...)\n\u2022 Onde encontrar ingredientes em Luanda\n\u2022 Tempo de preparo e dicas do chef\n\u2022 Harmoniza\xE7\xE3o de bebidas\n\u2022 Pratos veganos, vegetarianos e sem gl\xFAten\n\u2022 Hist\xF3rias e tradi\xE7\xF5es da gastronomia angolana\n\u2022 Reservas, hor\xE1rios e pre\xE7os em Kwanzas\n\nPergunte-me sobre qualquer um desses assuntos!";
      }
      let recipeCard = RECIPES_DATABASE.find((r) => prompt.toLowerCase().includes(r.title.toLowerCase().split(" ")[0]) || prompt.toLowerCase().includes("receita"));
      let menuItemCard = INITIAL_MENU.find((m) => prompt.toLowerCase().includes(m.name.toLowerCase().split(" ")[0]));
      res.json({ text: responseText, citations: ragResult.citations, recipeCard: recipeCard || void 0, menuItemCard: menuItemCard || void 0, weatherContext: weather, pipelineTrace: { pipelineName: "Local_Responses_Angola", executionTimeMs: pipelineResult.durationMs, stepsExecuted: ["Angola Weather API", "Vector RAG Storage", "Kwanza Database Query", "Local Knowledge Base"] } });
    } catch (error) {
      console.error("Chat API Error:", error);
      res.status(500).json({ error: error.message || "Erro interno ao processar conversa." });
    }
  });
  app.post("/api/tts", async (req, res) => {
    try {
      const { text } = req.body;
      if (!text) return res.status(400).json({ error: "Texto \xE9 necess\xE1rio para sintetizar \xE1udio." });
      res.json({ message: 'Use o recurso de s\xEDntese de voz do navegador (Web Speech API) para ouvir a resposta. O \xE1udio nativo do navegador est\xE1 dispon\xEDvel no bot\xE3o "Ouvir resposta" em cada mensagem.' });
    } catch (error) {
      console.error("TTS Error:", error);
      res.status(500).json({ error: error.message });
    }
  });
  return app;
}
async function startServer() {
  const app = await createApp();
  const PORT = parseInt(process.env.PORT || "3000", 10);
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: "spa" });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => res.sendFile(import_path.default.join(distPath, "index.html")));
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`====================================================`);
    console.log(`\u{1F1E6}\u{1F1F4} Pense L\xF3gico Sabores rodando na porta ${PORT}`);
    console.log(`====================================================`);
  });
}
var import_express, import_path, import_multer, isDirectRun;
var init_server = __esm({
  "server.ts"() {
    import_express = __toESM(require("express"), 1);
    import_path = __toESM(require("path"), 1);
    import_multer = __toESM(require("multer"), 1);
    init_ragEngine();
    init_weatherService();
    init_database();
    init_angolaPipeline();
    isDirectRun = process.argv[1]?.endsWith("server.ts") || process.argv[1]?.endsWith("server.js");
    if (isDirectRun) {
      startServer();
    }
  }
});

// netlify/functions/api.ts
var api_exports = {};
__export(api_exports, {
  handler: () => handler
});
module.exports = __toCommonJS(api_exports);
var import_serverless_http = __toESM(require("serverless-http"), 1);
var import_express2 = __toESM(require("express"), 1);
var import_path2 = __toESM(require("path"), 1);
var cachedHandler = null;
async function bootstrap() {
  const { createApp: createApp2 } = await Promise.resolve().then(() => (init_server(), server_exports));
  const app = await createApp2();
  const distPath = import_path2.default.join(process.cwd(), "dist");
  app.use(import_express2.default.static(distPath));
  app.get("*", (req, res) => {
    res.sendFile(import_path2.default.join(distPath, "index.html"));
  });
  cachedHandler = (0, import_serverless_http.default)(app);
}
var handler = async (event, context) => {
  if (!cachedHandler) {
    await bootstrap();
  }
  return await cachedHandler(event, context);
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  handler
});
//# sourceMappingURL=api.js.map
