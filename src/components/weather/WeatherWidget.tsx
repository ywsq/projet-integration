'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { WeatherService } from '@/lib/api';
import { WeatherAPIResponse } from '@/types';
import { ICONS, COLORS, ERROR_MESSAGES } from '@/utils/constants';
import { LoadingSpinner, ErrorMessage } from '@/components/common';

interface WeatherWidgetProps {
  className?: string;
  city?: string;
  refreshInterval?: number;
}

export default function WeatherWidget({ 
  className = '', 
  city = 'Ottignies-Louvain-la-Neuve',
  refreshInterval = 300000 // 5 minutes par défaut
}: WeatherWidgetProps) {
  const [weatherData, setWeatherData] = useState<WeatherAPIResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const fetchWeatherData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔄 Récupération des données météo pour:', city);
      const data = await WeatherService.getCurrentWeather(city);
      console.log('✅ Données météo reçues:', data);
      setWeatherData(data);
      setLastUpdate(new Date());
    } catch (err) {
      console.error('❌ Erreur lors de la récupération de la météo:', err);
      setError(err instanceof Error ? err.message : ERROR_MESSAGES.WEATHER.FETCH_FAILED);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeatherData();
    
    const interval = setInterval(fetchWeatherData, refreshInterval);
    
    return () => clearInterval(interval);
  }, [city, refreshInterval]);

  const getWeatherIcon = (condition: string) => {
    const conditionLower = condition.toLowerCase();
    
    if (conditionLower.includes('soleil') || conditionLower.includes('clear')) return ICONS.WEATHER.SUNNY;
    if (conditionLower.includes('nuage') || conditionLower.includes('cloud')) return ICONS.WEATHER.CLOUDY;
    if (conditionLower.includes('pluie') || conditionLower.includes('rain')) return ICONS.WEATHER.RAINY;
    if (conditionLower.includes('orage') || conditionLower.includes('thunder')) return ICONS.WEATHER.STORMY;
    if (conditionLower.includes('neige') || conditionLower.includes('snow')) return ICONS.WEATHER.SNOWY;
    if (conditionLower.includes('brouillard') || conditionLower.includes('fog')) return ICONS.WEATHER.FOGGY;
    
    return ICONS.WEATHER.CLOUDY; // Par défaut
  };

  const getWeatherColor = (condition: string) => {
    const conditionLower = condition.toLowerCase();
    
    if (conditionLower.includes('soleil') || conditionLower.includes('clear')) return COLORS.WEATHER.SUNNY;
    if (conditionLower.includes('nuage') || conditionLower.includes('cloud')) return COLORS.WEATHER.CLOUDY;
    if (conditionLower.includes('pluie') || conditionLower.includes('rain')) return COLORS.WEATHER.RAINY;
    if (conditionLower.includes('orage') || conditionLower.includes('thunder')) return COLORS.WEATHER.STORMY;
    
    return COLORS.WEATHER.CLOUDY;
  };

  if (loading && !weatherData) {
    return (
      <div className={`bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl border border-blue-200 dark:border-blue-700 p-6 shadow-lg ${className}`}>
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-lg">
            <span className="text-2xl">🌤️</span>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Météo actuelle
          </h2>
        </div>
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 rounded-xl border border-red-200 dark:border-red-700 p-6 shadow-lg ${className}`}>
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-red-100 dark:bg-red-900/50 rounded-lg">
            <span className="text-2xl">⚠️</span>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Météo actuelle
          </h2>
        </div>
        <ErrorMessage message={error} onRetry={fetchWeatherData} />
      </div>
    );
  }

  if (!weatherData) {
    console.log('⚠️ Aucune donnée météo disponible');
    return null;
  }

  console.log('🎯 Affichage des données météo:', weatherData);

  const weatherIcon = getWeatherIcon(weatherData.weather[0]?.description || '');
  const weatherColor = getWeatherColor(weatherData.weather[0]?.description || '');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl border border-blue-200 dark:border-blue-700 p-6 shadow-lg ${className}`}
    >
      {/* En-tête du widget */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-lg">
            <span className="text-2xl">{weatherIcon}</span>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Météo actuelle
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {city}
            </p>
          </div>
        </div>
        
        {/* Indicateur de mise à jour */}
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-xs text-gray-600 dark:text-gray-400">
            {lastUpdate ? `Mis à jour à ${lastUpdate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}` : 'En cours...'}
          </span>
        </div>
      </div>

      {/* Informations météo principales */}
      <div className="text-center mb-6">
        <div className="text-6xl font-bold text-blue-600 dark:text-blue-400 mb-2">
          {Math.round(weatherData.main.temp)}°C
        </div>
        <p className="text-lg text-gray-700 dark:text-gray-300 mb-2">
          {weatherData.weather[0]?.description || 'Météo'}
        </p>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Ressenti {Math.round(weatherData.main.feels_like)}°C
        </p>
      </div>

      {/* Détails météo */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white/50 dark:bg-gray-800/50 rounded-lg p-3">
          <div className="flex items-center space-x-2">
            <span className="text-lg">💨</span>
            <div>
              <p className="text-xs text-gray-600 dark:text-gray-400">Vent</p>
              <p className="font-semibold text-gray-900 dark:text-white">
                {Math.round(weatherData.wind.speed * 3.6)} km/h
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white/50 dark:bg-gray-800/50 rounded-lg p-3">
          <div className="flex items-center space-x-2">
            <span className="text-lg">💧</span>
            <div>
              <p className="text-xs text-gray-600 dark:text-gray-400">Humidité</p>
              <p className="font-semibold text-gray-900 dark:text-white">
                {weatherData.main.humidity}%
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white/50 dark:bg-gray-800/50 rounded-lg p-3">
          <div className="flex items-center space-x-2">
            <span className="text-lg">🌡️</span>
            <div>
              <p className="text-xs text-gray-600 dark:text-gray-400">Pression</p>
              <p className="font-semibold text-gray-900 dark:text-white">
                {weatherData.main.pressure} hPa
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white/50 dark:bg-gray-800/50 rounded-lg p-3">
          <div className="flex items-center space-x-2">
            <span className="text-lg">🕐</span>
            <div>
              <p className="text-xs text-gray-600 dark:text-gray-400">Dernière MAJ</p>
              <p className="font-semibold text-gray-900 dark:text-white">
                {new Date(weatherData.dt * 1000).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bouton de rafraîchissement manuel */}
      <div className="mt-4 text-center">
        <button
          onClick={fetchWeatherData}
          disabled={loading}
          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white rounded-lg text-sm font-medium transition-colors duration-200"
        >
          {loading ? 'Actualisation...' : 'Actualiser'}
        </button>
      </div>
    </motion.div>
  );
}
