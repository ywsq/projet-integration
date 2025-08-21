import { API_CONFIG, ERROR_MESSAGES } from '@/utils/constants';
import { WeatherAPIResponse, iRailResponse } from '@/types';

// Service API pour la météo
export class WeatherService {
  private static async makeRequest<T>(url: string): Promise<T> {
    try {
      // Supprimons les headers pour éviter la requête preflight CORS
      const response = await fetch(url, {
        method: 'GET',
        // Pas de headers pour éviter CORS preflight
        next: { revalidate: 300 }, // Cache de 5 minutes
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Erreur lors de la requête météo:', error);
      throw new Error(ERROR_MESSAGES.WEATHER.FETCH_FAILED);
    }
  }

  static async getCurrentWeather(city: string = API_CONFIG.WEATHER.CITY): Promise<WeatherAPIResponse> {
    // Utilisons notre route API locale pour éviter les problèmes CORS
    const url = `/api/weather?city=${encodeURIComponent(city)}`;
    
    return this.makeRequest<WeatherAPIResponse>(url);
  }

  static async getWeatherForecast(city: string = API_CONFIG.WEATHER.CITY): Promise<any> {
    const apiKey = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY;
    
    if (!apiKey) {
      throw new Error('Clé API OpenWeatherMap manquante');
    }

    // Ajoutons le paramètre lang=fr pour la cohérence
    const url = `${API_CONFIG.WEATHER.BASE_URL}/forecast?q=${encodeURIComponent(city)},${API_CONFIG.WEATHER.COUNTRY_CODE}&units=${API_CONFIG.WEATHER.UNITS}&lang=fr&appid=${apiKey}`;
    
    return this.makeRequest(url);
  }
}

// Service API pour les transports
export class TransportService {
  private static async makeRequest<T>(url: string): Promise<T> {
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'LouvainLaNeuve-Display/1.0',
        },
        next: { revalidate: 30 }, // Cache de 30 secondes
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Erreur lors de la requête transport:', error);
      throw new Error(ERROR_MESSAGES.TRAIN.FETCH_FAILED);
    }
  }

  static async getTrainConnections(
    from: string = "Louvain-la-Neuve-Université",
    to: string = "Ottignies",
    maxConnections: number = 3
  ): Promise<iRailResponse> {
    // Utilisons notre route API locale pour éviter les problèmes CORS
    const url = `/api/trains?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&results=${maxConnections}`;
    
    return this.makeRequest<iRailResponse>(url);
  }

  static async getStationInfo(stationCode: string): Promise<any> {
    const url = `${API_CONFIG.TRAIN.BASE_URL}/stations/?format=json&lang=fr`;
    
    const response = await this.makeRequest<any>(url);
    
    // Filtrer pour trouver la station demandée
    const station = response.station?.find((s: any) => s.id === stationCode);
    
    if (!station) {
      throw new Error(`Station ${stationCode} non trouvée`);
    }
    
    return station;
  }

  static async getLiveBoard(stationCode: string): Promise<any> {
    const url = `${API_CONFIG.TRAIN.BASE_URL}/liveboard/?station=${stationCode}&format=json&lang=fr`;
    
    return this.makeRequest(url);
  }
}

// Service API pour Supabase
export class SupabaseService {
  static async saveWeatherData(weatherData: any): Promise<void> {
    try {
      const { supabase } = await import('./supabase');
      
      const { error } = await supabase
        .from('weather_data')
        .insert({
          temperature: weatherData.main.temp,
          description: weatherData.weather[0]?.description || 'Météo',
          icon: weatherData.weather[0]?.icon || '01d',
          humidity: weatherData.main.humidity,
          wind_speed: Math.round(weatherData.wind.speed * 3.6), // Conversion m/s vers km/h
          pressure: weatherData.main.pressure,
        });

      if (error) {
        console.error('Erreur lors de la sauvegarde des données météo:', error);
        throw error;
      }
    } catch (error) {
      console.error('Erreur lors de la sauvegarde Supabase:', error);
      // Ne pas faire échouer l'application si Supabase est indisponible
    }
  }

  static async saveTrainData(trainData: any): Promise<void> {
    try {
      const { supabase } = await import('./supabase');
      
      const { error } = await supabase
        .from('train_data')
        .insert({
          departure_time: trainData.departure.time,
          arrival_time: trainData.arrival.time,
          platform: trainData.departure.platform,
          delay: trainData.departure.delay,
          status: trainData.departure.canceled ? 'cancelled' : 
                  trainData.departure.delay > 0 ? 'delayed' : 'on_time',
        });

      if (error) {
        console.error('Erreur lors de la sauvegarde des données de train:', error);
        throw error;
      }
    } catch (error) {
      console.error('Erreur lors de la sauvegarde Supabase:', error);
      // Ne pas faire échouer l'application si Supabase est indisponible
    }
  }

  static async getDisplayConfig(): Promise<any> {
    try {
      const { supabase } = await import('./supabase');
      
      const { data, error } = await supabase
        .from('display_config')
        .select('*')
        .limit(1)
        .single();

      if (error) {
        console.error('Erreur lors de la récupération de la config:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Erreur lors de la récupération Supabase:', error);
      return null;
    }
  }

  static async updateDisplayConfig(config: any): Promise<void> {
    try {
      const { supabase } = await import('./supabase');
      
      const { error } = await supabase
        .from('display_config')
        .upsert({
          ...config,
          updated_at: new Date().toISOString(),
        });

      if (error) {
        console.error('Erreur lors de la mise à jour de la config:', error);
        throw error;
      }
    } catch (error) {
      console.error('Erreur lors de la mise à jour Supabase:', error);
      // Ne pas faire échouer l'application si Supabase est indisponible
    }
  }
}

// Service de cache local pour améliorer les performances
export class CacheService {
  private static cache = new Map<string, { data: any; timestamp: number; ttl: number }>();

  static set(key: string, data: any, ttl: number = 300000): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  }

  static get(key: string): any | null {
    const cached = this.cache.get(key);
    
    if (!cached) {
      return null;
    }

    const isExpired = Date.now() - cached.timestamp > cached.ttl;
    
    if (isExpired) {
      this.cache.delete(key);
      return null;
    }

    return cached.data;
  }

  static clear(): void {
    this.cache.clear();
  }

  static has(key: string): boolean {
    return this.get(key) !== null;
  }
}
