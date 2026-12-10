import type { WeatherData } from '../types/app';
import { StorageService } from './storage';

export interface CitySearchResult {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
}

export function describeWmoCode(code: number): string {
  if (code === 0) return 'Clear Sky';
  if (code === 1) return 'Mainly Clear';
  if (code === 2) return 'Partly Cloudy';
  if (code === 3) return 'Overcast';
  if (code >= 45 && code <= 48) return 'Foggy';
  if (code >= 51 && code <= 55) return 'Drizzle';
  if (code >= 61 && code <= 65) return 'Rain';
  if (code >= 71 && code <= 77) return 'Snow';
  if (code >= 80 && code <= 82) return 'Heavy Showers';
  if (code >= 95 && code <= 99) return 'Thunderstorm';
  return 'Fair';
}

export async function searchCities(query: string): Promise<CitySearchResult[]> {
  try {
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=en&format=json`
    );
    if (!res.ok) return [];
    const data = await res.json();
    return data.results || [];
  } catch {
    return [];
  }
}

async function reverseGeocode(lat: number, lon: number): Promise<string> {
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
    );
    if (res.ok) {
      const data = await res.json();
      return data.city || data.locality || data.principalSubdivision || 'Local';
    }
  } catch {
    // ignore
  }
  return 'Local';
}

export async function fetchWeatherForCoords(
  lat: number,
  lon: number,
  cityName: string,
  unit: 'c' | 'f'
): Promise<WeatherData> {
  const tempParam = unit === 'f' ? '&temperature_unit=fahrenheit' : '';
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,weather_code,apparent_temperature,wind_speed_10m` +
    `&hourly=temperature_2m,weather_code&forecast_days=6` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,precipitation_probability_max,sunrise,sunset` +
    `&timezone=auto${tempParam}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();

  // Extract next 6 hours starting from current hour
  const hourly: WeatherData['hourly'] = [];
  const nowIsoHour = new Date().toISOString().slice(0, 13);
  if (Array.isArray(data?.hourly?.time)) {
    const startIdx = Math.max(
      0,
      (data.hourly.time as string[]).findIndex((t) => t.slice(0, 13) >= nowIsoHour)
    );
    for (let i = startIdx; i < Math.min(startIdx + 6, data.hourly.time.length); i++) {
      hourly.push({
        time: String(data.hourly.time[i]),
        temp: Math.round(data.hourly.temperature_2m[i]),
        code: Number(data.hourly.weather_code[i] ?? 1)
      });
    }
  }

  // Extract 5-day daily forecast
  const daily: WeatherData['daily'] = [];
  if (Array.isArray(data?.daily?.time)) {
    for (let i = 0; i < Math.min(5, data.daily.time.length); i++) {
      daily.push({
        date: String(data.daily.time[i]),
        code: Number(data.daily.weather_code[i] ?? 1),
        max: Math.round(data.daily.temperature_2m_max[i]),
        min: Math.round(data.daily.temperature_2m_min[i]),
        precipChance: data.daily.precipitation_probability_max?.[i],
        uvMax: data.daily.uv_index_max?.[i]
      });
    }
  }

  const weatherObj: WeatherData = {
    city: cityName,
    temp: Math.round(data.current.temperature_2m),
    feelsLike: Math.round(data.current.apparent_temperature),
    code: data.current.weather_code,
    humidity: data.current.relative_humidity_2m,
    wind: Math.round(data.current.wind_speed_10m),
    unit: unit === 'f' ? '°F' : '°C',
    uvIndex: data.daily?.uv_index_max?.[0] !== undefined ? Math.round(data.daily.uv_index_max[0]) : undefined,
    sunrise: data.daily?.sunrise?.[0] ? String(data.daily.sunrise[0]).slice(11, 16) : undefined,
    sunset: data.daily?.sunset?.[0] ? String(data.daily.sunset[0]).slice(11, 16) : undefined,
    hourly,
    daily,
    timestamp: Date.now()
  };
  await StorageService.set({ cachedWeather: weatherObj });
  return weatherObj;
}

export async function detectAndFetchWeather(unit: 'c' | 'f'): Promise<WeatherData | null> {
  const saved = await StorageService.get<{ customLocation?: { lat: number; lon: number; name: string }; cachedWeather?: WeatherData }>([
    'customLocation',
    'cachedWeather'
  ]);

  if (saved.customLocation) {
    try {
      return await fetchWeatherForCoords(
        saved.customLocation.lat,
        saved.customLocation.lon,
        saved.customLocation.name,
        unit
      );
    } catch {
      return saved.cachedWeather || null;
    }
  }

  // Try IP geolocation providers cleanly
  const ipEndpoints = ['https://ipapi.co/json/', 'https://get.geojs.io/v1/ip/geo.json', 'https://ipwho.is/'];
  for (const endpoint of ipEndpoints) {
    try {
      const res = await fetch(endpoint);
      if (res.ok) {
        const data = await res.json();
        if (data?.latitude && data?.longitude) {
          const city = data.city || data.region || 'Local';
          return await fetchWeatherForCoords(parseFloat(data.latitude), parseFloat(data.longitude), city, unit);
        }
      }
    } catch {
      // try next
    }
  }

  // Fallback to browser geolocation
  if ('geolocation' in navigator) {
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const name = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
            resolve(await fetchWeatherForCoords(pos.coords.latitude, pos.coords.longitude, name, unit));
          } catch {
            resolve(saved.cachedWeather || null);
          }
        },
        () => resolve(saved.cachedWeather || null),
        { timeout: 5000, maximumAge: 600000 }
      );
    });
  }

  return saved.cachedWeather || null;
}
