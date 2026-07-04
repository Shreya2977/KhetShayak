import { WeatherData } from '../types';
import { env } from './env';

/**
 * Fetches the current weather for a given district in India.
 * If the OPENWEATHER_API_KEY is not defined or the request fails,
 * it returns realistic mock weather data based on the district name.
 */
export async function getWeatherData(district: string): Promise<WeatherData> {
  const apiKey = env.openWeatherApiKey;

  if (!apiKey) {
    console.log(`[Weather] OPENWEATHER_API_KEY is missing. Generating mock weather for ${district}.`);
    return generateMockWeather(district);
  }

  try {
    const query = `${encodeURIComponent(district)},IN`;
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${query}&appid=${apiKey}&units=metric`;
    
    const response = await fetch(url, {
      next: { revalidate: 3600 } // cache weather for 1 hour
    });

    if (!response.ok) {
      throw new Error(`OpenWeatherMap returned status ${response.status}`);
    }

    const data = await response.json();
    
    return {
      temperature: Math.round(data.main.temp),
      description: data.weather[0]?.description || 'clear sky',
      humidity: data.main.humidity,
      rainfall: data.rain?.['1h'] || data.rain?.['3h'] || null,
    };
  } catch (error) {
    console.warn(`[Weather] Error fetching weather for ${district}:`, error);
    console.log('[Weather] Falling back to mock weather.');
    return generateMockWeather(district);
  }
}

function generateMockWeather(district: string): WeatherData {
  // Use character codes of district name to generate stable mock weather
  const charSum = district.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
  
  const weatherOptions = [
    { description: 'scattered clouds', hasRain: false },
    { description: 'clear sky', hasRain: false },
    { description: 'broken clouds', hasRain: false },
    { description: 'light rain', hasRain: true },
    { description: 'moderate rain', hasRain: true },
    { description: 'heavy intensity rain', hasRain: true },
    { description: 'few clouds', hasRain: false },
  ];

  const optionIndex = charSum % weatherOptions.length;
  const option = weatherOptions[optionIndex];
  
  // June weather averages: hot, monsoon starting
  const baseTemp = 28 + (charSum % 10); // 28 to 37 C
  const baseHumidity = 55 + (charSum % 36); // 55% to 90%
  const rainfall = option.hasRain ? parseFloat(((charSum % 15) + 1.5).toFixed(1)) : null;

  return {
    temperature: baseTemp,
    description: option.description,
    humidity: baseHumidity,
    rainfall: rainfall
  };
}
