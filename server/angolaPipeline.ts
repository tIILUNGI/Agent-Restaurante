import { WeatherData } from '../src/types.js';
import { fetchLiveWeather } from './weatherService.js';
import { INITIAL_MENU } from './database.js';
import { retrieveRelevantChunks } from './ragEngine.js';

export async function executeAngolaPipeline(
  userQuery: string,
  city: string = 'Luanda'
): Promise<{
  durationMs: number;
  weather: WeatherData;
  ragResult: ReturnType<typeof retrieveRelevantChunks>;
  menuItems: typeof INITIAL_MENU;
}> {
  const startTime = Date.now();

  // Step 1: Weather API Call (Luanda / Angolan Provinces)
  const weather = await fetchLiveWeather(city);

  // Step 2: Database Query (Kwanza AOA Priced Menu)
  const menuItems = INITIAL_MENU;

  // Step 3: RAG Vector Retrieve
  const ragResult = retrieveRelevantChunks(userQuery, 4);

  const durationMs = Date.now() - startTime;

  return {
    durationMs,
    weather,
    ragResult,
    menuItems
  };
}
