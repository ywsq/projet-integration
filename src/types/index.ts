// Types globaux pour l'application

// Configuration de l'API météo OpenWeatherMap
export interface WeatherAPIResponse {
  coord: {
    lon: number
    lat: number
  }
  weather: Array<{
    id: number
    main: string
    description: string
    icon: string
  }>
  base: string
  main: {
    temp: number
    feels_like: number
    temp_min: number
    temp_max: number
    pressure: number
    humidity: number
  }
  visibility: number
  wind: {
    speed: number
    deg: number
  }
  clouds: {
    all: number
  }
  dt: number
  sys: {
    type: number
    id: number
    country: string
    sunrise: number
    sunset: number
  }
  timezone: number
  id: number
  name: string
  cod: number
}

// Configuration de l'API iRail
export interface iRailResponse {
  connection: Array<{
    departure: {
      time: string
      platform: string
      delay: number
      canceled: boolean
      station: string
    }
    arrival: {
      time: string
      platform: string
      delay: number
      canceled: boolean
      station: string
    }
    duration: string
    vehicle: string
  }>
}

// Composant de base pour tous les widgets
export interface WidgetProps {
  className?: string
  children?: React.ReactNode
}

// État de chargement
export interface LoadingState {
  isLoading: boolean
  error: string | null
}

// Configuration du thème
export interface ThemeConfig {
  primary: string
  secondary: string
  background: string
  text: string
  accent: string
}

// Configuration de l'affichage
export interface DisplaySettings {
  autoRefresh: boolean
  refreshInterval: number
  theme: 'light' | 'dark'
  showSeconds: boolean
  language: 'fr' | 'en'
}
