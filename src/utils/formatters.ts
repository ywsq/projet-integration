import { format, formatDistanceToNow, isToday, isTomorrow, isYesterday } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';

// Configuration des locales
const locales = {
  fr,
  en: enUS,
};

// Formatage des dates
export const formatDate = (
  date: Date | string,
  formatString: string = 'dd/MM/yyyy',
  language: 'fr' | 'en' = 'fr'
): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const locale = locales[language];
  
  try {
    return format(dateObj, formatString, { locale });
  } catch (error) {
    console.error('Erreur de formatage de date:', error);
    return 'Date invalide';
  }
};

// Formatage des heures
export const formatTime = (
  date: Date | string,
  language: 'fr' | 'en' = 'fr'
): string => {
  return formatDate(date, 'HH:mm', language);
};

// Formatage relatif des dates (ex: "il y a 5 minutes")
export const formatRelativeDate = (
  date: Date | string,
  language: 'fr' | 'en' = 'fr'
): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const locale = locales[language];
  
  try {
    return formatDistanceToNow(dateObj, { 
      addSuffix: true, 
      locale,
      includeSeconds: false 
    });
  } catch (error) {
    console.error('Erreur de formatage relatif:', error);
    return 'Date invalide';
  }
};

// Formatage intelligent des dates
export const formatSmartDate = (
  date: Date | string,
  language: 'fr' | 'en' = 'fr'
): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (isToday(dateObj)) {
    return language === 'fr' ? 'Aujourd\'hui' : 'Today';
  }
  
  if (isTomorrow(dateObj)) {
    return language === 'fr' ? 'Demain' : 'Tomorrow';
  }
  
  if (isYesterday(dateObj)) {
    return language === 'fr' ? 'Hier' : 'Yesterday';
  }
  
  return formatDate(dateObj, 'EEEE dd MMMM', language);
};

// Formatage des températures
export const formatTemperature = (
  temperature: number,
  unit: 'C' | 'F' = 'C',
  language: 'fr' | 'en' = 'fr'
): string => {
  const roundedTemp = Math.round(temperature);
  const unitSymbol = unit === 'C' ? '°C' : '°F';
  
  if (language === 'fr') {
    return `${roundedTemp}${unitSymbol}`;
  }
  
  return `${roundedTemp}${unitSymbol}`;
};

// Formatage de la vitesse du vent
export const formatWindSpeed = (
  speed: number,
  unit: 'km/h' | 'm/s' = 'km/h',
  language: 'fr' | 'en' = 'fr'
): string => {
  const roundedSpeed = Math.round(speed);
  
  if (language === 'fr') {
    return `${roundedSpeed} ${unit}`;
  }
  
  return `${roundedSpeed} ${unit}`;
};

// Formatage de l'humidité
export const formatHumidity = (
  humidity: number,
  language: 'fr' | 'en' = 'fr'
): string => {
  const roundedHumidity = Math.round(humidity);
  
  if (language === 'fr') {
    return `${roundedHumidity}%`;
  }
  
  return `${roundedHumidity}%`;
};

// Formatage de la pression
export const formatPressure = (
  pressure: number,
  unit: 'hPa' | 'mb' = 'hPa',
  language: 'fr' | 'en' = 'fr'
): string => {
  const roundedPressure = Math.round(pressure);
  
  if (language === 'fr') {
    return `${roundedPressure} ${unit}`;
  }
  
  return `${roundedPressure} ${unit}`;
};

// Formatage des délais de train
export const formatTrainDelay = (
  delay: number,
  language: 'fr' | 'en' = 'fr'
): string => {
  if (delay === 0) {
    return language === 'fr' ? 'À l\'heure' : 'On time';
  }
  
  if (delay < 0) {
    const absDelay = Math.abs(delay);
    return language === 'fr' ? `${absDelay} min en avance` : `${absDelay} min early`;
  }
  
  return language === 'fr' ? `${delay} min de retard` : `${delay} min late`;
};

// Formatage de la durée de trajet
export const formatDuration = (
  duration: string,
  language: 'fr' | 'en' = 'fr'
): string => {
  // Supposons que la durée est au format "00:15" (heures:minutes)
  const [hours, minutes] = duration.split(':').map(Number);
  
  if (hours === 0) {
    return language === 'fr' ? `${minutes} min` : `${minutes} min`;
  }
  
  if (minutes === 0) {
    return language === 'fr' ? `${hours}h` : `${hours}h`;
  }
  
  return language === 'fr' ? `${hours}h${minutes}` : `${hours}h${minutes}`;
};

// Formatage des numéros de plateforme
export const formatPlatform = (
  platform: string,
  language: 'fr' | 'en' = 'fr'
): string => {
  const prefix = language === 'fr' ? 'Voie' : 'Platform';
  return `${prefix} ${platform}`;
};

// Formatage des messages d'erreur
export const formatErrorMessage = (
  error: string | undefined,
  language: 'fr' | 'en' = 'fr'
): string => {
  const errorMessages: Record<string, Record<string, string>> = {
    fr: {
      'NETWORK_ERROR': 'Erreur de connexion réseau',
      'API_ERROR': 'Erreur de l\'API',
      'INVALID_DATA': 'Données invalides',
      'TIMEOUT': 'Délai d\'attente dépassé',
      'UNKNOWN': 'Erreur inconnue',
    },
    en: {
      'NETWORK_ERROR': 'Network connection error',
      'API_ERROR': 'API error',
      'INVALID_DATA': 'Invalid data',
      'TIMEOUT': 'Request timeout',
      'UNKNOWN': 'Unknown error',
    },
  };
  
  if (!error) {
    return errorMessages[language]?.['UNKNOWN'] || 'Erreur inconnue';
  }
  
  return errorMessages[language]?.[error] || errorMessages[language]?.['UNKNOWN'] || 'Erreur inconnue';
};

// Formatage des nombres avec séparateurs de milliers
export const formatNumber = (
  number: number,
  language: 'fr' | 'en' = 'fr'
): string => {
  if (language === 'fr') {
    return number.toLocaleString('fr-FR');
  }
  
  return number.toLocaleString('en-US');
};
