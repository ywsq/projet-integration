'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';

export default function iRailTester() {
  const [testResults, setTestResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const testEndpoints = async () => {
    setLoading(true);
    setTestResults([]);

    const endpoints = [
      {
        name: 'Base API',
        url: 'https://api.irail.be/',
        description: 'Test de la base de l\'API'
      },
      {
        name: 'Connections (sans paramètres)',
        url: 'https://api.irail.be/connections',
        description: 'Test de l\'endpoint connections'
      },
      {
        name: 'Connections avec paramètres simples',
        url: 'https://api.irail.be/connections?from=LLN&to=OTT&format=json',
        description: 'Test avec codes de station'
      },
      {
        name: 'Connections avec noms complets',
        url: 'https://api.irail.be/connections?from=Louvain-la-Neuve-Université&to=Ottignies&format=json',
        description: 'Test avec noms de station'
      },
      {
        name: 'Stations',
        url: 'https://api.irail.be/stations?format=json',
        description: 'Test de l\'endpoint stations'
      },
      {
        name: 'Liveboard LLN',
        url: 'https://api.irail.be/liveboard?station=LLN&format=json',
        description: 'Test du tableau de départ LLN'
      }
    ];

    const results = [];

    for (const endpoint of endpoints) {
      try {
        console.log(`🧪 Test de ${endpoint.name}: ${endpoint.url}`);
        
        const response = await fetch(endpoint.url);
        const status = response.status;
        const statusText = response.statusText;
        
        let data = null;
        let error = null;
        
        if (response.ok) {
          try {
            data = await response.json();
          } catch (e) {
            data = 'Réponse non-JSON';
          }
        } else {
          error = `${status}: ${statusText}`;
        }

        results.push({
          ...endpoint,
          status,
          statusText,
          data,
          error,
          success: response.ok
        });

        console.log(`✅ ${endpoint.name}: ${status} ${statusText}`);
        
      } catch (err) {
        console.error(`❌ ${endpoint.name}:`, err);
        results.push({
          ...endpoint,
          status: 'ERROR',
          statusText: 'Network Error',
          error: err instanceof Error ? err.message : 'Unknown error',
          success: false
        });
      }
    }

    setTestResults(results);
    setLoading(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-lg"
    >
      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
        🚂 Testeur API iRail
      </h3>
      
      <button
        onClick={testEndpoints}
        disabled={loading}
        className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white rounded-lg font-medium transition-colors duration-200 mb-4"
      >
        {loading ? 'Test en cours...' : 'Tester tous les endpoints'}
      </button>

      {testResults.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-medium text-gray-900 dark:text-white">Résultats des tests :</h4>
          
          {testResults.map((result, index) => (
            <div
              key={index}
              className={`p-3 rounded-lg border ${
                result.success
                  ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-700'
                  : 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h5 className="font-medium text-gray-900 dark:text-white">
                  {result.name}
                </h5>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  result.success
                    ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100'
                    : 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100'
                }`}>
                  {result.success ? 'SUCCÈS' : 'ÉCHEC'}
                </span>
              </div>
              
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                {result.description}
              </p>
              
              <div className="text-xs font-mono bg-gray-100 dark:bg-gray-700 p-2 rounded">
                {result.url}
              </div>
              
              <div className="mt-2 text-sm">
                <span className="font-medium">Status:</span> {result.status} {result.statusText}
              </div>
              
              {result.error && (
                <div className="mt-2 text-sm text-red-600 dark:text-red-400">
                  <span className="font-medium">Erreur:</span> {result.error}
                </div>
              )}
              
              {result.data && (
                <details className="mt-2">
                  <summary className="cursor-pointer text-sm text-blue-600 dark:text-blue-400 font-medium">
                    Voir la réponse
                  </summary>
                  <pre className="mt-2 text-xs bg-gray-100 dark:bg-gray-700 p-2 rounded overflow-auto max-h-32">
                    {JSON.stringify(result.data, null, 2)}
                  </pre>
                </details>
              )}
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
