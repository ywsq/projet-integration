'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface SystemStatusProps {
  className?: string;
}

interface ServiceStatus {
  name: string;
  status: 'online' | 'offline' | 'warning';
  lastCheck: Date;
  responseTime?: number;
}

export default function SystemStatus({ className = '' }: SystemStatusProps) {
  const [services, setServices] = useState<ServiceStatus[]>([
    {
      name: 'API Météo',
      status: 'offline',
      lastCheck: new Date(),
    },
    {
      name: 'API Liveboard',
      status: 'offline',
      lastCheck: new Date(),
    },
    {
      name: 'Base de données',
      status: 'offline',
      lastCheck: new Date(),
    },
  ]);

  const checkServiceStatus = async (serviceName: string, checkFunction: () => Promise<boolean>) => {
    const startTime = Date.now();
    try {
      const isOnline = await checkFunction();
      const responseTime = Date.now() - startTime;
      
      setServices(prev => prev.map(service => 
        service.name === serviceName 
          ? { 
              ...service, 
              status: isOnline ? 'online' : 'offline',
              lastCheck: new Date(),
              responseTime
            }
          : service
      ));
    } catch (error) {
      setServices(prev => prev.map(service => 
        service.name === serviceName 
          ? { 
              ...service, 
              status: 'offline',
              lastCheck: new Date()
            }
          : service
      ));
    }
  };

  const checkWeatherAPI = async (): Promise<boolean> => {
    try {
      const apiKey = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY;
      if (!apiKey || apiKey === 'your_openweather_api_key_here') {
        return false;
      }
      
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=Ottignies-Louvain-la-Neuve,BE&units=metric&appid=${apiKey}`,
        { method: 'GET' }
      );
      
      return response.ok;
    } catch {
      return false;
    }
  };

  const checkLiveboardAPI = async (): Promise<boolean> => {
    try {
      // Test de notre API liveboard locale
      const response = await fetch('/api/trains/lln-liveboard', { 
        method: 'GET',
        cache: 'no-store'
      });
      
      if (response.ok) {
        const data = await response.json();
        // Vérifier que nous avons des données valides
        return data && data.trains && Array.isArray(data.trains);
      }
      
      return false;
    } catch {
      return false;
    }
  };

  const checkDatabase = async (): Promise<boolean> => {
    // Pour l'instant, on simule une vérification
    // Plus tard, on pourra vérifier la connexion Supabase
    return true;
  };

  useEffect(() => {
    // Vérification initiale
    checkServiceStatus('API Météo', checkWeatherAPI);
    checkServiceStatus('API Liveboard', checkLiveboardAPI);
    checkServiceStatus('Base de données', checkDatabase);

    // Vérification périodique toutes les 30 secondes
    const interval = setInterval(() => {
      checkServiceStatus('API Météo', checkWeatherAPI);
      checkServiceStatus('API Liveboard', checkLiveboardAPI);
      checkServiceStatus('Base de données', checkDatabase);
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'offline': return 'bg-red-500';
      case 'warning': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'online': return 'En ligne';
      case 'offline': return 'Hors ligne';
      case 'warning': return 'Attention';
      default: return 'Inconnu';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return '✅';
      case 'offline': return '❌';
      case 'warning': return '⚠️';
      default: return '❓';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-lg ${className}`}
    >
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Statut du système
      </h3>
      
      <div className="space-y-3">
        {services.map((service, index) => (
          <motion.div
            key={service.name}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
          >
            <div className="flex items-center space-x-3">
              <div className={`w-3 h-3 rounded-full ${getStatusColor(service.status)} animate-pulse`} />
              <span className="font-medium text-gray-900 dark:text-white">
                {service.name}
              </span>
            </div>
            
            <div className="flex items-center space-x-3 text-sm">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                service.status === 'online' 
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                  : service.status === 'warning'
                  ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
                  : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
              }`}>
                {getStatusIcon(service.status)} {getStatusText(service.status)}
              </span>
              
              {service.responseTime && service.status === 'online' && (
                <span className="text-gray-500 dark:text-gray-400">
                  {service.responseTime}ms
                </span>
              )}
              
              <span className="text-gray-400 dark:text-gray-500 text-xs">
                {service.lastCheck.toLocaleTimeString('fr-FR', { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Instructions de configuration */}
      {services.some(s => s.status === 'offline') && (
        <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-lg">
          <p className="text-sm text-yellow-800 dark:text-yellow-200">
            <strong>Configuration requise :</strong> Pour activer les APIs, copiez <code>env.example</code> vers <code>.env.local</code> et configurez votre clé API OpenWeatherMap.
          </p>
        </div>
      )}

      {/* Bouton de vérification manuelle */}
      <div className="mt-4 text-center">
        <button
          onClick={() => {
            checkServiceStatus('API Météo', checkWeatherAPI);
            checkServiceStatus('API Liveboard', checkLiveboardAPI);
            checkServiceStatus('Base de données', checkDatabase);
          }}
          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors duration-200"
        >
          Vérifier le statut
        </button>
      </div>
    </motion.div>
  );
}
