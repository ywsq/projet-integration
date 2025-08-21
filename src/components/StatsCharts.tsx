'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, GridLineOptions } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { DateTime } from 'luxon';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

type HourRow = {
  hour_ts: string;
  device_id: string;
  noise_db_avg: number | null;
  temperature_avg: number | null;
  humidity_avg: number | null;
  co2_avg: number | null;
  samples: number;
};

interface ChartConfig {
  key: keyof Pick<HourRow, 'temperature_avg'|'humidity_avg'|'co2_avg'|'noise_db_avg'>;
  label: string;
  unit: string;
  color: string;
  icon: string;
  description: string;
}

const chartConfigs: ChartConfig[] = [
  {
    key: 'temperature_avg',
    label: 'Température',
    unit: '°C',
    color: '#ef4444',
    icon: '🌡️',
    description: 'Température ambiante moyenne par heure'
  },
  {
    key: 'humidity_avg',
    label: 'Humidité',
    unit: '%',
    color: '#3b82f6',
    icon: '💧',
    description: 'Taux d\'humidité relative moyen par heure'
  },
  {
    key: 'co2_avg',
    label: 'CO₂',
    unit: 'ppm',
    color: '#10b981',
    icon: '☁️',
    description: 'Concentration en dioxyde de carbone moyenne par heure'
  },
  {
    key: 'noise_db_avg',
    label: 'Niveau sonore',
    unit: 'dB',
    color: '#f59e0b',
    icon: '🔊',
    description: 'Niveau de bruit ambiant moyen par heure'
  }
];

export default function StatsCharts({
  deviceId = 'esp32-lab-01',
  hours = 24, // 24h par défaut (mets 168 pour 7 jours)
}: { deviceId?: string; hours?: number }) {
  const [rows, setRows] = useState<HourRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [isMounted, setIsMounted] = useState(false);

  // Mise à jour du temps après le montage du composant
  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;
    
    const updateTime = () => {
      setCurrentTime(new Date().toLocaleTimeString('fr-FR'));
    };
    
    updateTime(); // Mise à jour immédiate
    const interval = setInterval(updateTime, 1000); // Mise à jour toutes les secondes
    
    return () => clearInterval(interval);
  }, [isMounted]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const fromISO = new Date(Date.now() - hours * 3600 * 1000).toISOString();
      const { data, error } = await supabase
        .from('air_avg_hour')
        .select('hour_ts, device_id, noise_db_avg, temperature_avg, humidity_avg, co2_avg, samples')
        .eq('device_id', deviceId)
        .gte('hour_ts', fromISO)
        .order('hour_ts', { ascending: true });
      if (!error && data) setRows(data);
      setLoading(false);
    })();
  }, [deviceId, hours]);

  // Labels en heure locale Bruxelles
  const labels = useMemo(
    () => rows?.map(r =>
      DateTime.fromISO(r.hour_ts, { zone: 'utc' }).setZone('Europe/Brussels').toFormat('dd/LL HH:mm')
    ) || [],
    [rows]
  );

  const makeData = (config: ChartConfig) => ({
    labels,
    datasets: [{
      label: `${config.label} (${config.unit})`,
      data: rows?.map(r => Number(r[config.key] ?? 0)) || [],
      borderColor: config.color,
      backgroundColor: `${config.color}20`,
      borderWidth: 3,
      tension: 0.4,
      fill: true,
      pointBackgroundColor: config.color,
      pointBorderColor: '#ffffff',
      pointBorderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6
    }]
  });

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          title: (context: any) => `📅 ${context[0].label}`,
          label: (context: any) => `${context.dataset.label}: ${context.parsed.y.toFixed(1)}`
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
          drawBorder: false
        },
        ticks: {
          color: '#6b7280',
          font: { size: 11 }
        }
      },
      y: {
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
          drawBorder: false
        },
        ticks: {
          color: '#6b7280',
          font: { size: 11 }
        }
      }
    },
    interaction: {
      intersect: false,
      mode: 'index' as const
    }
  } as const;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Chargement des données...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* En-tête avec informations */}
      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Données environnementales
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Capteur: <span className="font-semibold">{deviceId}</span> | 
          Période: <span className="font-semibold">{hours}h</span> | 
          Dernière mise à jour: <span className="font-semibold">{currentTime || '--:--:--'}</span>
        </p>
      </div>

      {/* Grille des graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {chartConfigs.map((config, index) => (
          <div key={config.key} className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
            {/* En-tête du graphique */}
            <div className="p-6 pb-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{config.icon}</span>
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {config.label}
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {config.description}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {rows && rows.length > 0 && rows[rows.length - 1] ? Number(rows[rows.length - 1]?.[config.key] ?? 0).toFixed(1) : '0'}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {config.unit}
                  </div>
                </div>
              </div>
            </div>
            
            {/* Graphique */}
            <div className="p-6 pt-4">
              <div className="h-64">
                <Line data={makeData(config)} options={options} />
              </div>
            </div>

             {/* Statistiques en bas */}
             {rows && rows.length > 0 && (
               <div className="px-6 pb-4">
                 <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                   <span>Min: {Math.min(...(rows?.map(r => Number(r[config.key] ?? 0)) || [0])).toFixed(1)} {config.unit}</span>
                   <span>Max: {Math.max(...(rows?.map(r => Number(r[config.key] ?? 0)) || [0])).toFixed(1)} {config.unit}</span>
                   <span>Moy: {((rows?.reduce((sum, r) => sum + Number(r[config.key] ?? 0), 0) || 0) / (rows?.length || 1)).toFixed(1)} {config.unit}</span>
                 </div>
               </div>
             )}
          </div>
        ))}
      </div>

      {/* Message si pas de données */}
      {!loading && (!rows || rows.length === 0) && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📊</div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Aucune donnée disponible
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Aucune donnée trouvée pour le capteur {deviceId} sur la période de {hours} heures.
          </p>
        </div>
      )}
    </div>
  );
}
