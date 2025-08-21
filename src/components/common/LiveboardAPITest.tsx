'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';

export default function LiveboardAPITest() {
  const [testResults, setTestResults] = useState<{
    weather: { success: boolean; message: string; data?: any };
    liveboard: { success: boolean; message: string; data?: any };
  }>({
    weather: { success: false, message: 'Non testé' },
    liveboard: { success: false, message: 'Non testé' }
  });

  const [loading, setLoading] = useState(false);

  const testWeatherAPI = async () => {
    try {
      const apiKey = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY;
      if (!apiKey || apiKey === 'your_openweather_api_key_here') {
        setTestResults(prev => ({
          ...prev,
          weather: { 
            success: false, 
            message: 'Clé API manquante - Configurez NEXT_PUBLIC_OPENWEATHER_API_KEY dans .env.local' 
          }
        }));
        return;
      }

      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=Ottignies-Louvain-la-Neuve,BE&units=metric&appid=${apiKey}`,
        { method: 'GET' }
      );

      if (response.ok) {
        const data = await response.json();
        setTestResults(prev => ({
          ...prev,
          weather: { 
            success: true, 
            message: `API météo fonctionnelle - Température: ${Math.round(data.main.temp)}°C`, 
            data 
          }
        }));
      } else {
        setTestResults(prev => ({
          ...prev,
          weather: { 
            success: false, 
            message: `Erreur HTTP: ${response.status} - ${response.statusText}` 
          }
        }));
      }
    } catch (error) {
      setTestResults(prev => ({
        ...prev,
        weather: { 
          success: false, 
          message: `Erreur: ${error instanceof Error ? error.message : 'Erreur inconnue'}` 
        }
      }));
    }
  };

  const testLiveboardAPI = async () => {
    try {
      setLoading(true);
      
      // Test de l'API liveboard via notre route API locale
      const response = await fetch('/api/trains/lln-liveboard', { 
        method: 'GET',
        cache: 'no-store'
      });

      if (response.ok) {
        const data = await response.json();
        setTestResults(prev => ({
          ...prev,
          liveboard: { 
            success: true, 
            message: `API Liveboard fonctionnelle - ${data.trains?.length || 0} trains trouvés pour ${data.station}`, 
            data 
          }
        }));
      } else {
        setTestResults(prev => ({
          ...prev,
          liveboard: { 
            success: false, 
            message: `Erreur HTTP: ${response.status} - ${response.statusText}` 
          }
        }));
      }
    } catch (error) {
      setTestResults(prev => ({
        ...prev,
        liveboard: { 
          success: false, 
          message: `Erreur: ${error instanceof Error ? error.message : 'Erreur inconnue'}` 
        }
      }));
    } finally {
      setLoading(false);
    }
  };

  const testDirectiRailAPI = async () => {
    try {
      setLoading(true);
      
      // Test direct de l'API iRail liveboard
      const response = await fetch(
        'https://api.irail.be/v1/liveboard/?station=BE.NMBS.008811676&arrdep=departure&format=json&lang=fr',
        { 
          method: 'GET',
          headers: {
            'User-Agent': 'LLN-Display/1.0 (contact@example.com)'
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setTestResults(prev => ({
          ...prev,
          liveboard: { 
            success: true, 
            message: `API iRail directe fonctionnelle - ${data.departures?.departure?.length || 0} départs trouvés`, 
            data 
          }
        }));
      } else {
        setTestResults(prev => ({
          ...prev,
          liveboard: { 
            success: false, 
            message: `Erreur HTTP iRail: ${response.status} - ${response.statusText}` 
          }
        }));
      }
    } catch (error) {
      setTestResults(prev => ({
        ...prev,
        liveboard: { 
          success: false, 
          message: `Erreur iRail: ${error instanceof Error ? error.message : 'Erreur inconnue'}` 
        }
      }));
    } finally {
      setLoading(false);
    }
  };

  const runAllTests = async () => {
    setLoading(true);
    await Promise.all([testWeatherAPI(), testLiveboardAPI()]);
    setLoading(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-lg"
    >
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        🧪 Test des APIs
      </h3>
      
      <div className="space-y-4">
        {/* Test API Météo */}
        <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-medium text-gray-900 dark:text-white">API Météo (OpenWeatherMap)</h4>
            <button
              onClick={testWeatherAPI}
              disabled={loading}
              className="px-3 py-1 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white rounded text-sm transition-colors duration-200"
            >
              Tester
            </button>
          </div>
          
          <div className={`text-sm ${
            testResults.weather.success 
              ? 'text-green-600 dark:text-green-400' 
              : 'text-red-600 dark:text-red-400'
          }`}>
            {testResults.weather.message}
          </div>
          
          {testResults.weather.data && (
            <details className="mt-2">
              <summary className="text-xs text-gray-500 dark:text-gray-400 cursor-pointer">
                Voir les données
              </summary>
              <pre className="text-xs bg-gray-100 dark:bg-gray-600 p-2 rounded mt-1 overflow-auto max-h-32">
                {JSON.stringify(testResults.weather.data, null, 2)}
              </pre>
            </details>
          )}
        </div>

        {/* Test API Liveboard locale */}
        <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-medium text-gray-900 dark:text-white">API Liveboard locale (/api/trains/lln-liveboard)</h4>
            <button
              onClick={testLiveboardAPI}
              disabled={loading}
              className="px-3 py-1 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white rounded text-sm transition-colors duration-200"
            >
              Tester
            </button>
          </div>
          
          <div className={`text-sm ${
            testResults.liveboard.success 
              ? 'text-green-600 dark:text-green-400' 
              : 'text-red-600 dark:text-red-400'
          }`}>
            {testResults.liveboard.message}
          </div>
          
          {testResults.liveboard.data && (
            <details className="mt-2">
              <summary className="text-xs text-gray-500 dark:text-gray-400 cursor-pointer">
                Voir les données
              </summary>
              <pre className="text-xs bg-gray-100 dark:bg-gray-600 p-2 rounded mt-1 overflow-auto max-h-32">
                {JSON.stringify(testResults.liveboard.data, null, 2)}
              </pre>
            </details>
          )}
        </div>

        {/* Test API iRail directe */}
        <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-medium text-gray-900 dark:text-white">API iRail directe (liveboard)</h4>
            <button
              onClick={testDirectiRailAPI}
              disabled={loading}
              className="px-3 py-1 bg-purple-500 hover:bg-purple-600 disabled:bg-purple-300 text-white rounded text-sm transition-colors duration-200"
            >
              Tester
            </button>
          </div>
          
          <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
            Test direct de l'API iRail pour vérifier la connectivité externe
          </p>
        </div>
      </div>

      {/* Bouton pour tous les tests */}
      <div className="mt-4 text-center">
        <button
          onClick={runAllTests}
          disabled={loading}
          className="px-4 py-2 bg-purple-500 hover:bg-purple-600 disabled:bg-purple-300 text-white rounded-lg text-sm font-medium transition-colors duration-200"
        >
          {loading ? 'Tests en cours...' : 'Tester toutes les APIs'}
        </button>
      </div>

      {/* Instructions */}
      <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg">
        <p className="text-sm text-blue-800 dark:text-blue-200">
          <strong>Instructions :</strong> Ces tests vérifient le bon fonctionnement des APIs météo et liveboard.
        </p>
      </div>
    </motion.div>
  );
}
