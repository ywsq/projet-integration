'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { motion } from 'framer-motion';
import NoiseChart from './charts/NoiseChart';
import CO2Chart from './charts/CO2Chart';
import TemperatureChart from './charts/TemperatureChart';
import HumidityChart from './charts/HumidityChart';
import SummaryCards from './charts/SummaryCards';

interface AirData {
  created_at: string;
  device_id: string;
  co2: number | null;
  temperature: number | null;
  humidity: number | null;
  noise_db: number | null;
}

type TimeRange = '1h' | '6h' | '24h' | '7d' | '30d';

export default function StatisticsDashboard() {
  const [data, setData] = useState<AirData[]>([]);
  const [timeRange, setTimeRange] = useState<TimeRange>('24h');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Calculer la date de début basée sur la plage de temps
  const getStartDate = (range: TimeRange): Date => {
    const now = new Date();
    switch (range) {
      case '1h':
        return new Date(now.getTime() - 60 * 60 * 1000);
      case '6h':
        return new Date(now.getTime() - 6 * 60 * 60 * 1000);
      case '24h':
        return new Date(now.getTime() - 24 * 60 * 60 * 1000);
      case '7d':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      case '30d':
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      default:
        return new Date(now.getTime() - 24 * 60 * 60 * 1000);
    }
  };

  // Récupérer les données depuis Supabase
  const fetchData = async (range: TimeRange) => {
    try {
      setLoading(true);
      setError(null);
      
      const startDate = getStartDate(range);
      
      const { data: fetchedData, error: fetchError } = await supabase
        .from('air_readings')
        .select('created_at, device_id, co2, temperature, humidity, noise_db')
        .gte('created_at', startDate.toISOString())
        .order('created_at', { ascending: true });

      if (fetchError) {
        throw fetchError;
      }

      if (fetchedData) {
        setData(fetchedData);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la récupération des données');
    } finally {
      setLoading(false);
    }
  };

  // Charger les données au changement de plage de temps
  useEffect(() => {
    fetchData(timeRange);
  }, [timeRange]);

  // Mise à jour automatique des données (toutes les 5 minutes)
  useEffect(() => {
    const interval = setInterval(() => {
      fetchData(timeRange);
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [timeRange]);

  if (loading && data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Chargement des données...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 text-center">
        <div className="text-red-600 dark:text-red-400 text-lg mb-2">⚠️ Erreur</div>
        <p className="text-red-600 dark:text-red-400">{error}</p>
        <button
          onClick={() => fetchData(timeRange)}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Sélecteur de plage de temps */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Plage de temps
          </h2>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {data.length} lectures
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {(['1h', '6h', '24h', '7d', '30d'] as TimeRange[]).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                timeRange === range
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {range === '1h' && '1 heure'}
              {range === '6h' && '6 heures'}
              {range === '24h' && '24 heures'}
              {range === '7d' && '7 jours'}
              {range === '30d' && '30 jours'}
            </button>
          ))}
        </div>
      </div>

      {/* Cartes de résumé */}
      <SummaryCards data={data} />

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Graphique du bruit */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            📊 Évolution du Bruit
          </h3>
          <NoiseChart data={data} timeRange={timeRange} />
        </motion.div>

        {/* Graphique du CO2 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            ☁️ Évolution du CO2
          </h3>
          <CO2Chart data={data} timeRange={timeRange} />
        </motion.div>

        {/* Graphique de la température */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            🌡️ Évolution de la Température
          </h3>
          <TemperatureChart data={data} timeRange={timeRange} />
        </motion.div>

        {/* Graphique de l'humidité */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            💧 Évolution de l'Humidité
          </h3>
          <HumidityChart data={data} timeRange={timeRange} />
        </motion.div>
      </div>

      {/* Informations sur les données */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          ℹ️ Informations sur les données
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 dark:text-gray-400">
          <div>
            <strong>Période :</strong> {timeRange === '1h' ? '1 heure' : 
              timeRange === '6h' ? '6 heures' : 
              timeRange === '24h' ? '24 heures' : 
              timeRange === '7d' ? '7 jours' : '30 jours'}
          </div>
          <div>
            <strong>Total lectures :</strong> {data.length}
          </div>
          <div>
            <strong>Dernière mise à jour :</strong> {new Date().toLocaleTimeString('fr-FR')}
          </div>
        </div>
      </div>
    </div>
  );
}
