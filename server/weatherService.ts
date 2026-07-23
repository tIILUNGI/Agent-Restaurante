import { WeatherData } from '../src/types.js';

export async function fetchLiveWeather(city: string = 'Luanda'): Promise<WeatherData> {
  try {
    // City coordinates lookup table for key Angolan cities
    const cityCoords: Record<string, { lat: number; lon: number; name: string }> = {
      'luanda': { lat: -8.83, lon: 13.23, name: 'Luanda' },
      'benguela': { lat: -12.57, lon: 13.40, name: 'Benguela' },
      'huambo': { lat: -12.77, lon: 15.73, name: 'Huambo' },
      'lubango': { lat: -14.91, lon: 13.49, name: 'Lubango' },
      'cabinda': { lat: -5.55, lon: 12.20, name: 'Cabinda' },
      'malanje': { lat: -9.54, lon: 16.34, name: 'Malanje' },
      'namibe': { lat: -15.19, lon: 12.15, name: 'Namibe' }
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

    let condition = 'Ensolarado e Calor Tropical';
    if (weatherCode >= 1 && weatherCode <= 3) condition = 'Parcialmente Nublado';
    if (weatherCode >= 45 && weatherCode <= 48) condition = 'Nevoeiro Matinal';
    if (weatherCode >= 51 && weatherCode <= 67) condition = 'Chuva Tropical Leve';
    if (weatherCode >= 80) condition = 'Chuvoso';

    let recommendation = '';
    let suggestedDishes: string[] = [];

    if (temp <= 22) {
      recommendation = `Clima ameno em ${coords.name} (${temp}°C)! Perfeito para saborear uma bem quente Caldeirada de Cabrito da Huíla ou Muamba de Galinha com Funje.`;
      suggestedDishes = ['Caldeirada de Cabrito da Huíla', 'Muamba de Galinha com Funje', 'Vinho Português Reserva'];
    } else if (temp >= 29) {
      recommendation = `Dia bem quente na cidade de ${coords.name} (${temp}°C)! Recomendamos um Mufete de Cacusso grelhado na Ilha de Luanda com Cuca trincando de gelada ou Suco Natural de Múcua.`;
      suggestedDishes = ['Mufete de Cacusso Grelhado', 'Choco Grelhado de Benguela', 'Cerveja Cuca Gelada / Suco de Múcua'];
    } else {
      recommendation = `Clima agradável em ${coords.name} (${temp}°C, ${condition}). Excelente para o Nosso Mufete de Cacusso ou Kit Sacola Hortifruti Orgânico.`;
      suggestedDishes = ['Mufete de Cacusso Grelhado', 'Salada Tropical de Abacate', 'Kit Sacola Hortifruti do Huambo'];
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
    console.error('Error fetching live weather from OpenMeteo:', error);
    // Fallback if network issue occurs
    return {
      city,
      temperature: 28,
      condition: 'Ensolarado e Agradável em Luanda',
      humidity: 70,
      windSpeed: 12,
      recommendation: `Clima tropical em ${city} (28°C). Recomendamos nosso Mufete de Cacusso grelhado e Muamba de Galinha com Cuca gelada.`,
      suggestedDishes: ['Mufete de Cacusso Grelhado', 'Muamba de Galinha com Funje', 'Cerveja Cuca Gelada']
    };
  }
}

