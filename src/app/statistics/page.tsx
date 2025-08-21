'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Navbar from '@/components/layout/Navbar';
import StatsCharts from '@/components/StatsCharts';

export default function StatisticsPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar showBackButton={true} backHref="/" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto px-6 py-8"
      >
        {/* En-tête de la page */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Statistiques
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Visualisez les données moyennes par heure avec Chart.js
          </p>
        </div>
        
        {/* Composant StatsCharts avec Chart.js */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
          <StatsCharts deviceId="esp32-lab-01" hours={24} />
        </div>
      </motion.div>
    </div>
  );
}
