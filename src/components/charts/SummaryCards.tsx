'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface AirData {
  created_at: string;
  device_id: string;
  co2: number | null;
  temperature: number | null;
  humidity: number | null;
  noise_db: number | null;
}

interface SummaryCardsProps {
  data: AirData[];
}

export default function SummaryCards({ data }: SummaryCardsProps) {
  // Calculer les statistiques
  const validNoiseData = data.filter(d => d.noise_db !== null).map(d => d.noise_db!);
  const validCO2Data = data.filter(d => d.co2 !== null).map(d => d.co2!);
  const validTempData = data.filter(d => d.temperature !== null).map(d => d.temperature!);
  const validHumidityData = data.filter(d => d.humidity !== null).map(d => d.humidity!);

  const calculateStats = (values: number[]) => {
    if (values.length === 0) return { min: 0, max: 0, avg: 0, count: 0 };
    
    const min = Math.min(...values);
    const max = Math.max(...values);
    const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
    
    return { min, max, avg, count: values.length };
  };

  const noiseStats = calculateStats(validNoiseData);
  const co2Stats = calculateStats(validCO2Data);
  const tempStats = calculateStats(validTempData);
  const humidityStats = calculateStats(validHumidityData);

  const cards = [
    {
      title: '🔊 Bruit',
      icon: '📊',
      mainValue: `${noiseStats.avg.toFixed(1)} dB`,
      subtitle: 'Moyenne',
      details: [
        { label: 'Min', value: `${noiseStats.min.toFixed(1)} dB` },
        { label: 'Max', value: `${noiseStats.max.toFixed(1)} dB` },
        { label: 'Lectures', value: noiseStats.count }
      ],
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20'
    },
    {
      title: '☁️ CO2',
      icon: '📈',
      mainValue: `${co2Stats.avg.toFixed(0)} ppm`,
      subtitle: 'Moyenne',
      details: [
        { label: 'Min', value: `${co2Stats.min.toFixed(0)} ppm` },
        { label: 'Max', value: `${co2Stats.max.toFixed(0)} ppm` },
        { label: 'Lectures', value: co2Stats.count }
      ],
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50 dark:bg-green-900/20'
    },
    {
      title: '🌡️ Température',
      icon: '🌡️',
      mainValue: `${tempStats.avg.toFixed(1)}°C`,
      subtitle: 'Moyenne',
      details: [
        { label: 'Min', value: `${tempStats.min.toFixed(1)}°C` },
        { label: 'Max', value: `${tempStats.max.toFixed(1)}°C` },
        { label: 'Lectures', value: tempStats.count }
      ],
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-orange-50 dark:bg-orange-900/20'
    },
    {
      title: '💧 Humidité',
      icon: '💧',
      mainValue: `${humidityStats.avg.toFixed(1)}%`,
      subtitle: 'Moyenne',
      details: [
        { label: 'Min', value: `${humidityStats.min.toFixed(1)}%` },
        { label: 'Max', value: `${humidityStats.max.toFixed(1)}%` },
        { label: 'Lectures', value: humidityStats.count }
      ],
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => (
        <motion.div
          key={card.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
          className={`${card.bgColor} rounded-xl p-6 border border-gray-200 dark:border-gray-700`}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {card.title}
            </h3>
            <span className="text-2xl">{card.icon}</span>
          </div>
          
          <div className="text-center mb-4">
            <div className={`text-3xl font-bold bg-gradient-to-r ${card.color} bg-clip-text text-transparent`}>
              {card.mainValue}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {card.subtitle}
            </div>
          </div>
          
          <div className="space-y-2">
            {card.details.map((detail, detailIndex) => (
              <div key={detailIndex} className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">{detail.label}:</span>
                <span className="font-medium text-gray-900 dark:text-white">{detail.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
