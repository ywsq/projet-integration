'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { WeatherService } from '@/lib/api';
import { WeatherAPIResponse } from '@/types';
import { ICONS, COLORS, ERROR_MESSAGES } from '@/utils/constants';
import { LoadingSpinner, ErrorMessage } from '@/components/common';

interface WeatherWidgetTVProps {
  className?: string;
  city?: string;
  refreshInterval?: number;
  weatherData?: any;
}

export default function WeatherWidgetTV({
  className = '',
  city = 'Ottignies-Louvain-la-Neuve',
  refreshInterval = 300000,
  weatherData: parentWeatherData
}: WeatherWidgetTVProps) {
  const [weatherData, setWeatherData] = useState<WeatherAPIResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const fetchWeatherData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await WeatherService.getCurrentWeather(city);
      setWeatherData(data);
      setLastUpdate(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : ERROR_MESSAGES.WEATHER.FETCH_FAILED);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (parentWeatherData) {
      setWeatherData(parentWeatherData);
      setLastUpdate(new Date());
      setLoading(false);
    } else {
      fetchWeatherData();
      const interval = setInterval(fetchWeatherData, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [city, refreshInterval, parentWeatherData]);

  const getWeatherIcon = (condition: string) => {
    const c = condition.toLowerCase();
    if (c.includes('soleil') || c.includes('clear')) return ICONS.WEATHER.SUNNY;
    if (c.includes('nuage') || c.includes('cloud')) return ICONS.WEATHER.CLOUDY;
    if (c.includes('pluie') || c.includes('rain')) return ICONS.WEATHER.RAINY;
    if (c.includes('orage') || c.includes('thunder')) return ICONS.WEATHER.STORMY;
    if (c.includes('neige') || c.includes('snow')) return ICONS.WEATHER.SNOWY;
    if (c.includes('brouillard') || c.includes('fog')) return ICONS.WEATHER.FOGGY;
    return ICONS.WEATHER.CLOUDY;
  };

  const getWeatherColor = (condition: string) => {
    const c = condition.toLowerCase();
    if (c.includes('soleil') || c.includes('clear')) return COLORS.WEATHER.SUNNY;
    if (c.includes('nuage') || c.includes('cloud')) return COLORS.WEATHER.CLOUDY;
    if (c.includes('pluie') || c.includes('rain')) return COLORS.WEATHER.RAINY;
    if (c.includes('orage') || c.includes('thunder')) return COLORS.WEATHER.STORMY;
    return COLORS.WEATHER.CLOUDY;
  };

  if (loading && !weatherData) {
    return (
      <div className="w-full min-h-[320px] flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl border border-blue-200 dark:border-blue-700 p-6 md:p-8 overflow-x-hidden">
        <div className="text-center">
          <div className="text-5xl md:text-6xl mb-4 md:mb-6">🌤️</div>
          <h2 className="text-2xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3 md:mb-4">Météo actuelle</h2>
          <LoadingSpinner />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full min-h-[320px] flex items-center justify-center bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 rounded-xl border border-red-200 dark:border-red-700 p-6 md:p-8 overflow-x-hidden">
        <div className="text-center">
          <div className="text-5xl md:text-6xl mb-4 md:mb-6">⚠️</div>
          <h2 className="text-2xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3 md:mb-4">Météo actuelle</h2>
          <ErrorMessage message={error} onRetry={fetchWeatherData} />
        </div>
      </div>
    );
  }

  if (!weatherData) return null;

  const weatherIcon = getWeatherIcon(weatherData.weather[0]?.description || '');
  const weatherColor = getWeatherColor(weatherData.weather[0]?.description || '');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`w-full bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl border border-blue-200 dark:border-blue-700 p-4 md:p-8 overflow-x-hidden ${className}`}
    >
      {/* Header */}
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col gap-4 sm:gap-6 sm:flex-row sm:items-center sm:justify-between mb-6 md:mb-8">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="p-2 md:p-3 bg-blue-100 dark:bg-blue-900/50 rounded-xl">
              <span className="text-4xl md:text-5xl" aria-hidden>{weatherIcon}</span>
            </div>
            <div className="min-w-0">
              <h2 className="text-2xl md:text-4xl font-bold text-gray-900 dark:text-white leading-tight">
                Météo actuelle
              </h2>
              <p className="text-base md:text-xl text-gray-600 dark:text-gray-400 truncate">{city}</p>
            </div>
          </div>

          {/* Indicateur de mise à jour */}
          <div className="flex items-center gap-2 md:gap-3">
            <div className={`w-3 h-3 rounded-full ${parentWeatherData ? 'bg-blue-500' : 'bg-green-500'} animate-pulse`} />
            <span className="text-sm md:text-lg text-gray-600 dark:text-gray-400">
              {lastUpdate
                ? `Mis à jour à ${lastUpdate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
                : 'En cours...'}
            </span>
          </div>
        </div>

        {/* Valeur principale */}
        <div className="text-center mb-6 md:mb-8">
          <div className="text-6xl md:text-8xl font-bold text-blue-600 dark:text-blue-400 mb-2 md:mb-4">
            {Math.round(weatherData.main.temp)}°C
          </div>
          <p className="text-lg md:text-2xl text-gray-700 dark:text-gray-300 mb-2 md:mb-3 capitalize">
            {weatherData.weather[0]?.description || 'Météo'}
          </p>
          <p className="text-base md:text-xl text-gray-600 dark:text-gray-400">
            Ressenti {Math.round(weatherData.main.feels_like)}°C
          </p>
        </div>

        {/* Détails */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
          <div className="bg-white/70 dark:bg-gray-800/70 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl md:text-3xl">💨</span>
              <div>
                <p className="text-sm md:text-lg text-gray-600 dark:text-gray-400">Vent</p>
                <p className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white">
                  {Math.round(weatherData.wind.speed * 3.6)} km/h
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white/70 dark:bg-gray-800/70 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl md:text-3xl">💧</span>
              <div>
                <p className="text-sm md:text-lg text-gray-600 dark:text-gray-400">Humidité</p>
                <p className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white">
                  {weatherData.main.humidity}%
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white/70 dark:bg-gray-800/70 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl md:text-3xl">🌡️</span>
              <div>
                <p className="text-sm md:text-lg text-gray-600 dark:text-gray-400">Pression</p>
                <p className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white">
                  {weatherData.main.pressure} hPa
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white/70 dark:bg-gray-800/70 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl md:text-3xl">🕐</span>
              <div>
                <p className="text-sm md:text-lg text-gray-600 dark:text-gray-400">Dernière MAJ</p>
                <p className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white">
                  {parentWeatherData
                    ? lastUpdate?.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
                    : new Date(weatherData.dt * 1000).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bouton */}
        <div className="mt-6 md:mt-8 text-center">
          <button
            onClick={fetchWeatherData}
            disabled={loading}
            className="px-5 md:px-6 py-2.5 md:py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white rounded-lg text-base md:text-lg font-medium transition-colors"
          >
            {loading ? 'Actualisation...' : 'Actualiser'}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
