// Constantes de l'application

// Configuration des APIs
export const API_CONFIG = {
  WEATHER: {
    BASE_URL: 'https://api.openweathermap.org/data/2.5',
    REFRESH_INTERVAL: 300000, // 5 minutes
    CITY: 'Ottignies-Louvain-la-Neuve',
    COUNTRY_CODE: 'BE',
    UNITS: 'metric',
  },
  TRAIN: {
    BASE_URL: 'https://api.irail.be',
    REFRESH_INTERVAL: 30000, // 30 secondes
    DEPARTURE_STATION: 'LLN', // Louvain-la-Neuve
    ARRIVAL_STATION: 'OTT',   // Ottignies
    MAX_CONNECTIONS: 5,
  },
} as const;

// Configuration de l'affichage
export const DISPLAY_CONFIG = {
  REFRESH_INTERVAL: 30000, // 30 secondes
  THEME: {
    LIGHT: 'light',
    DARK: 'dark',
  },
  LANGUAGE: {
    FR: 'fr',
    EN: 'en',
  },
  ANIMATION_DURATION: 300,
} as const;

// Configuration des couleurs
export const COLORS = {
  WEATHER: {
    SUNNY: '#fbbf24',
    CLOUDY: '#9ca3af',
    RAINY: '#60a5fa',
    STORMY: '#7c3aed',
  },
  TRANSPORT: {
    ON_TIME: '#10b981',
    DELAYED: '#f59e0b',
    CANCELLED: '#ef4444',
  },
  THEME: {
    LIGHT: {
      BACKGROUND: '#ffffff',
      SURFACE: '#f8fafc',
      TEXT: '#1e293b',
      PRIMARY: '#3b82f6',
      ACCENT: '#8b5cf6',
    },
    DARK: {
      BACKGROUND: '#1f2937',
      SURFACE: '#374151',
      TEXT: '#f8fafc',
      PRIMARY: '#60a5fa',
      ACCENT: '#a78bfa',
    },
  },
} as const;

// Configuration des messages d'erreur
export const ERROR_MESSAGES = {
  WEATHER: {
    FETCH_FAILED: 'Impossible de récupérer les données météo',
    INVALID_DATA: 'Données météo invalides',
  },
  TRAIN: {
    FETCH_FAILED: 'Impossible de récupérer les horaires de train',
    INVALID_DATA: 'Données de transport invalides',
    NO_CONNECTIONS: 'Aucune connexion disponible',
  },
  GENERAL: {
    NETWORK_ERROR: 'Erreur de connexion réseau',
    UNKNOWN_ERROR: 'Une erreur inattendue s\'est produite',
  },
} as const;

// Configuration des formats de date
export const DATE_FORMATS = {
  TIME: 'HH:mm',
  DATE: 'dd/MM/yyyy',
  DATETIME: 'dd/MM/yyyy HH:mm',
  RELATIVE: 'relative',
} as const;

// Configuration des icônes
export const ICONS = {
  WEATHER: {
    SUNNY: '☀️',
    CLOUDY: '☁️',
    RAINY: '🌧️',
    STORMY: '⛈️',
    SNOWY: '❄️',
    FOGGY: '🌫️',
  },
  TRANSPORT: {
    TRAIN: '🚆',
    ON_TIME: '✅',
    DELAYED: '⏰',
    CANCELLED: '❌',
  },
} as const;
