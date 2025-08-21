'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface AirData {
  created_at: string;
  device_id: string;
  co2: number | null;
  temperature: number | null;
  humidity: number | null;
  noise_db: number | null;
}

interface LiveNoiseProps {
  onDataUpdate?: (data: { co2: number | null; airQuality: 'good' | 'moderate' | 'poor' | null }) => void;
}

export default function LiveNoise({ onDataUpdate }: LiveNoiseProps) {
  const [rows, setRows] = useState<AirData[]>([]);
  const [latestReading, setLatestReading] = useState<AirData | null>(null);

  useEffect(() => {
    supabase.from('air_readings')
      .select('created_at, device_id, co2, temperature, humidity, noise_db')
      .order('created_at', { ascending: false })
      .limit(100)
      .then(({ data }) => {
        if (data) {
          const reversedData = data.reverse();
          setRows(reversedData);
          setLatestReading(reversedData[reversedData.length - 1] || null);
        }
      });

    const ch = supabase.channel('air_readings')
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'air_readings',
      }, (payload) => {
        const newData = payload.new as AirData;
        setRows(prev => [...prev, newData].slice(-300));
        setLatestReading(newData);
      })
      .subscribe();

    return () => { supabase.removeChannel(ch); };
  }, []);

  useEffect(() => {
    if (latestReading && onDataUpdate) {
      const airQuality = latestReading.co2 ? getAirQualityFromCO2(latestReading.co2) : null;
      onDataUpdate({ co2: latestReading.co2, airQuality });
    }
  }, [latestReading, onDataUpdate]);

  const getNoiseLevel = (db: number) => {
    if (db < 30) return { level: 'Très calme', color: 'text-green-500', bg: 'bg-green-100', icon: '🔇' };
    if (db < 50) return { level: 'Calme',      color: 'text-blue-500',  bg: 'bg-blue-100',  icon: '🔈' };
    if (db < 70) return { level: 'Modéré',     color: 'text-yellow-500',bg: 'bg-yellow-100',icon: '🔉' };
    if (db < 90) return { level: 'Élevé',      color: 'text-orange-500',bg: 'bg-orange-100',icon: '🔊' };
    return             { level: 'Très élevé',  color: 'text-red-500',   bg: 'bg-red-100',   icon: '🔊' };
  };

  const getAirQuality = (co2: number) => {
    if (co2 < 400)  return { quality: 'Excellente', color: 'text-green-500',  bg: 'bg-green-100',  icon: '🟢' };
    if (co2 < 1000) return { quality: 'Bonne',      color: 'text-blue-500',   bg: 'bg-blue-100',   icon: '🔵' };
    if (co2 < 2000) return { quality: 'Modérée',    color: 'text-yellow-500', bg: 'bg-yellow-100', icon: '🟡' };
    if (co2 < 5000) return { quality: 'Mauvaise',   color: 'text-orange-500', bg: 'bg-orange-100', icon: '🟠' };
    return                 { quality: 'Très mauvaise', color: 'text-red-500', bg: 'bg-red-100',    icon: '🔴' };
  };

  const getAirQualityFromCO2 = (co2: number): 'good' | 'moderate' | 'poor' => {
    if (co2 < 1000) return 'good';
    if (co2 < 2000) return 'moderate';
    return 'poor';
  };

  const formatTime = (dateString: string) =>
    new Date(dateString).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  const noiseInfo = latestReading?.noise_db ? getNoiseLevel(latestReading.noise_db) : null;
  const airQualityInfo = latestReading?.co2 ? getAirQuality(latestReading.co2) : null;

  return (
    <div className="w-full bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl border border-blue-200 dark:border-blue-700 p-4 md:p-8 overflow-x-hidden">
      <div className="w-full max-w-7xl mx-auto text-center px-2 sm:px-4">
        {/*<div className="text-5xl md:text-6xl mb-4 md:mb-6">🌬️</div>
        <h2 className="text-2xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6 md:mb-8">
          Qualité de l&apos;Air &amp; Son
        </h2>*/}

        {latestReading && (
          <div className="mb-6 md:mb-8">
            {/*<h3 className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white mb-4 md:mb-6">
              Mesures actuelles
            </h3>*/}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 max-w-6xl mx-auto">
              {latestReading.noise_db !== null && (
                <div className={`${noiseInfo?.bg} dark:bg-gray-800/60 rounded-2xl p-5 md:p-8 text-center shadow-lg border border-gray-200 dark:border-gray-700`}>
                  <div className="text-5xl md:text-6xl mb-3 md:mb-4">{noiseInfo?.icon}</div>
                  <div className={`text-3xl md:text-4xl font-bold ${noiseInfo?.color} mb-2 md:mb-3`}>
                    {latestReading.noise_db} dB
                  </div>
                  <div className={`text-lg md:text-xl font-semibold ${noiseInfo?.color} mb-1 md:mb-2`}>
                    {noiseInfo?.level}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mt-2 md:mt-3 font-medium">
                    Niveau sonore
                  </div>
                </div>
              )}

              {latestReading.co2 !== null && (
                <div className={`${airQualityInfo?.bg} dark:bg-gray-800/60 rounded-2xl p-5 md:p-8 text-center shadow-lg border border-gray-200 dark:border-gray-700`}>
                  <div className="text-5xl md:text-6xl mb-3 md:mb-4">{airQualityInfo?.icon}</div>
                  <div className={`text-3xl md:text-4xl font-bold ${airQualityInfo?.color} mb-2 md:mb-3`}>
                    {Math.round(latestReading.co2)} ppm
                  </div>
                  <div className={`text-lg md:text-xl font-semibold ${airQualityInfo?.color} mb-1 md:mb-2`}>
                    {airQualityInfo?.quality}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mt-2 md:mt-3 font-medium">
                    Qualité air (CO2)
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {latestReading && (
          <div className="mb-6 md:mb-8">
            <h3 className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white mb-4 md:mb-6">
              Données environnementales
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 max-w-6xl mx-auto">
              {latestReading.temperature !== null && (
                <div className="bg-white/60 dark:bg-gray-800/60 rounded-2xl p-5 text-center shadow-lg border border-gray-200 dark:border-gray-700">
                  <div className="text-3xl md:text-4xl mb-2 md:mb-3">🌡️</div>
                  <div className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-1 md:mb-2">
                    {latestReading.temperature.toFixed(1)}°C
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">Température</div>
                </div>
              )}

              {latestReading.humidity !== null && (
                <div className="bg-white/60 dark:bg-gray-800/60 rounded-2xl p-5 text-center shadow-lg border border-gray-200 dark:border-gray-700">
                  <div className="text-3xl md:text-4xl mb-2 md:mb-3">💧</div>
                  <div className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-1 md:mb-2">
                    {latestReading.humidity.toFixed(1)}%
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">Humidité</div>
                </div>
              )}

              {latestReading.co2 !== null && (
                <div className="bg-white/60 dark:bg-gray-800/60 rounded-2xl p-5 text-center shadow-lg border border-gray-200 dark:border-gray-700">
                  <div className="text-3xl md:text-4xl mb-2 md:mb-3">☁️</div>
                  <div className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-1 md:mb-2">
                    {Math.round(latestReading.co2)} ppm
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">Dioxyde de carbone</div>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="mb-6 md:mb-8">
          <h3 className="text-lg md:text-xl font-semibold text-gray-900 dark:text-white mb-3 md:mb-4">
            Informations système
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 max-w-md mx-auto">
            <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 text-center shadow-lg border border-gray-200 dark:border-gray-700">
              <div className="text-2xl md:text-3xl mb-2">📊</div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1 md:mb-2 font-medium">Total lectures</p>
              <p className="text-lg md:text-xl font-bold text-gray-900 dark:text-white">{rows.length}</p>
            </div>

            <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 text-center shadow-lg border border-gray-200 dark:border-gray-700">
              <div className="text-2xl md:text-3xl mb-2">🆔</div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1 md:mb-2 font-medium">Capteur</p>
              <p className="text-lg md:text-xl font-bold text-gray-900 dark:text-white">
                {latestReading?.device_id || '--'}
              </p>
            </div>
          </div>
        </div>

        {latestReading && (
          <div className="mt-4 md:mt-6 text-center">
            <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">
              Dernière lecture: {formatTime(latestReading.created_at)}
            </div>
          </div>
        )}

        <div className="mt-6 md:mt-8 flex items-center justify-center space-x-3">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
          <span className="text-sm text-green-600 dark:text-green-400 font-medium">
            Connexion temps réel active
          </span>
        </div>
      </div>
    </div>
  );
}
