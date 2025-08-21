'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';

export default function APITest() {
  const [testResults, setTestResults] = useState<{
    weather: { success: boolean; message: string; data?: any };
    transport: { success: boolean; message: string; data?: any };
  }>({
    weather: { success: false, message: 'Non testé' },
    transport: { success: false, message: 'Non testé' }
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

  const testTransportAPI = async () => {
    try {
      const response = await fetch(
        'https://api.irail.be/connections/?from=LLN&to=OTT&format=json&max=1&lang=fr',
        { method: 'GET' }
      );

      if (response.ok) {
        const data = await response.json();
        setTestResults(prev => ({
          ...prev,
          transport: { 
            success: true, 
            message: `API transport fonctionnelle - ${data.connection?.length || 0} connexions trouvées`, 
            data 
          }
        }));
      } else {
        setTestResults(prev => ({
          ...prev,
          transport: { 
            success: false, 
            message: `Erreur HTTP: ${response.status} - ${response.statusText}` 
          }
        }));
      }
    } catch (error) {
      setTestResults(prev => ({
        ...prev,
        transport: { 
          success: false, 
          message: `Erreur: ${error instanceof Error ? error.message : 'Erreur inconnue'}` 
        }
      }));
    }
  };

  const runAllTests = async () => {
    setLoading(true);
    await Promise.all([testWeatherAPI(), testTransportAPI()]);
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
        Test des APIs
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
              <pre className="text-xs bg-gray-100 dark:bg-gray-600 p-2 rounded mt-1 overflow-auto">
                {JSON.stringify(testResults.weather.data, null, 2)}
              </pre>
            </details>
          )}
        </div>

        {/* Test API Transport */}
        <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-medium text-gray-900 dark:text-white">API Transport (iRail)</h4>
            <button
              onClick={testTransportAPI}
              disabled={loading}
              className="px-3 py-1 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white rounded text-sm transition-colors duration-200"
            >
              Tester
            </button>
          </div>
          
          <div className={`text-sm ${
            testResults.transport.success 
              ? 'text-green-600 dark:text-green-400' 
              : 'text-red-600 dark:text-red-400'
          }`}>
            {testResults.transport.message}
          </div>
          
          {testResults.transport.data && (
            <details className="mt-2">
              <summary className="text-xs text-gray-500 dark:text-gray-400 cursor-pointer">
                Voir les données
              </summary>
              <pre className="text-xs bg-gray-100 dark:bg-gray-600 p-2 rounded mt-1 overflow-auto">
                {JSON.stringify(testResults.transport.data, null, 2)}
              </pre>
            </details>
          )}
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
          <strong>Instructions :</strong> Utilisez ces tests pour vérifier que vos APIs sont correctement configurées. 
          Pour la météo, configurez d'abord votre clé API OpenWeatherMap dans le fichier <code>.env.local</code>.
        </p>
      </div>
    </motion.div>
  );
}
