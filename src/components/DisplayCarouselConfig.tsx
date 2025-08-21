'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface DisplayCarouselConfigProps {
  slideDuration: number;
  onSlideDurationChange: (duration: number) => void;
  onClose: () => void;
}

export default function DisplayCarouselConfig({ 
  slideDuration, 
  onSlideDurationChange, 
  onClose 
}: DisplayCarouselConfigProps) {
  const [tempDuration, setTempDuration] = useState(slideDuration);

  const handleSave = () => {
    onSlideDurationChange(tempDuration);
    onClose();
  };

  const presetDurations = [
    { label: 'Rapide (10s)', value: 10000 },
    { label: 'Normal (15s)', value: 15000 },
    { label: 'Lent (20s)', value: 20000 },
    { label: 'Très lent (30s)', value: 30000 }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 50 }}
        animate={{ y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-2xl max-w-md w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Configuration du carrousel
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="space-y-6">
          {/* Durée des slides */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Durée par slide
            </label>
            
            {/* Presets rapides */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              {presetDurations.map((preset) => (
                <button
                  key={preset.value}
                  onClick={() => setTempDuration(preset.value)}
                  className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
                    tempDuration === preset.value
                      ? 'bg-blue-500 text-white border-blue-500'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Slider personnalisé */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                <span>10 secondes</span>
                <span>{Math.round(tempDuration / 1000)} secondes</span>
                <span>60 secondes</span>
              </div>
              <input
                type="range"
                min="10000"
                max="60000"
                step="5000"
                value={tempDuration}
                onChange={(e) => setTempDuration(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
              />
            </div>
          </div>

          {/* Informations */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <span className="text-blue-500 text-lg">ℹ️</span>
              <div className="text-sm text-blue-800 dark:text-blue-200">
                <p className="font-medium mb-1">Conseils d'affichage :</p>
                <ul className="space-y-1 text-xs">
                  <li>• 10-15s : Affichage rapide, informations denses</li>
                  <li>• 20-30s : Lecture confortable, détails visibles</li>
                  <li>• 45-60s : Présentation détaillée, public captif</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Boutons d'action */}
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg font-medium transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={handleSave}
              className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
            >
              Enregistrer
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
