export interface DocumentChunk {
  id: string;
  docId: string;
  docName: string;
  pageNumber?: number;
  text: string;
  tokensCount?: number;
}

export interface RAGDocument {
  id: string;
  name: string;
  type: 'pdf' | 'docx' | 'xlsx' | 'txt' | 'json' | 'csv';
  size: number;
  uploadDate: string;
  chunksCount: number;
  content: string;
  chunks: DocumentChunk[];
  isPreloaded?: boolean;
}

export interface MenuItem {
  id: string;
  category: 'entradas' | 'pratos_principais' | 'sobremesas' | 'bebidas' | 'supermercado_gourmet';
  name: string;
  description: string;
  price: number;
  ingredients: string[];
  allergens: string[];
  dietary: ('gluten_free' | 'lactose_free' | 'vegan' | 'vegetarian' | 'low_carb')[];
  pairing?: string;
  isDailySpecial?: boolean;
  isPromotion?: boolean;
  promotionDetails?: string;
  prepTimeMinutes?: number;
  calories?: number;
  imageUrl?: string;
}

export interface Recipe {
  id: string;
  title: string;
  category: string;
  description: string;
  prepTime: string;
  servings: string;
  chefTips: string;
  ingredients: string[];
  instructions: string[];
  allergens: string[];
  pairing: string;
}

export interface WeatherData {
  city: string;
  temperature: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  recommendation: string;
  suggestedDishes: string[];
}

export interface Reservation {
  id: string;
  customerName: string;
  customerPhone: string;
  date: string;
  time: string;
  guestsCount: number;
  specialRequests?: string;
  status: 'confirmada' | 'pendente' | 'cancelada';
  createdAt: string;
}

export interface Citation {
  docName: string;
  pageNumber?: number;
  snippet: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent' | 'system';
  text: string;
  timestamp: string;
  citations?: Citation[];
  recipeCard?: Recipe;
  menuItemCard?: MenuItem;
  pipelineTrace?: {
    pipelineName: string;
    executionTimeMs: number;
    stepsExecuted: string[];
  };
  weatherContext?: WeatherData;
  isAudioPlaying?: boolean;
  audioUrl?: string;
}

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

export interface IngredientGuide {
  id: string;
  name: string;
  nativeName: string;
  description: string;
  origin: string;
  dishesUsedIn: string[];
  healthBenefits: string;
}
