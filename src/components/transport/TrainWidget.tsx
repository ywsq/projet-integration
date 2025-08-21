'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TransportService } from '@/lib/api';
import { iRailResponse } from '@/types';
import { ICONS, COLORS, ERROR_MESSAGES } from '@/utils/constants';
import { LoadingSpinner, ErrorMessage } from '@/components/common';

interface TrainWidgetProps {
  className?: string;
  fromStation?: string;
  toStation?: string;
  maxConnections?: number;
  refreshInterval?: number;
}

export default function TrainWidget({
  className = '',
  fromStation = 'LLN',
  toStation = 'OTT',
  maxConnections = 5,
  refreshInterval = 30000 // 30 secondes par défaut
}: TrainWidgetProps) {
  const [trainData, setTrainData] = useState<iRailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const fetchTrainData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await TransportService.getTrainConnections(fromStation, toStation, maxConnections);
      setTrainData(data);
      setLastUpdate(new Date());
    } catch (err) {
      console.error('Erreur lors de la récupération des horaires de train:', err);
      setError(err instanceof Error ? err.message : ERROR_MESSAGES.TRAIN.FETCH_FAILED);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainData();
    
    const interval = setInterval(fetchTrainData, refreshInterval);
    
    return () => clearInterval(interval);
  }, [fromStation, toStation, maxConnections, refreshInterval]);

  const getStatusIcon = (connection: any) => {
    if (connection.departure.canceled) return ICONS.TRANSPORT.CANCELLED;
    if (connection.departure.delay > 0) return ICONS.TRANSPORT.DELAYED;
    return ICONS.TRANSPORT.ON_TIME;
  };

  const getStatusColor = (connection: any) => {
    if (connection.departure.canceled) return COLORS.TRANSPORT.CANCELLED;
    if (connection.departure.delay > 0) return COLORS.TRANSPORT.DELAYED;
    return COLORS.TRANSPORT.ON_TIME;
  };

  const getStatusText = (connection: any) => {
    if (connection.departure.canceled) return 'Annulé';
    if (connection.departure.delay > 0) return `Retard +${connection.departure.delay}min`;
    return 'À l\'heure';
  };

  const formatTime = (timeString: string) => {
    try {
      const time = new Date(timeString);
      return time.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return timeString;
    }
  };

  const formatDuration = (durationString: string) => {
    // Format attendu: "00:15:00" (HH:MM:SS)
    const parts = durationString.split(':');
    if (parts.length === 3) {
      const hours = parseInt(parts[0]);
      const minutes = parseInt(parts[1]);
      
      if (hours > 0) {
        return `${hours}h${minutes.toString().padStart(2, '0')}`;
      } else {
        return `${minutes}min`;
      }
    }
    return durationString;
  };

  if (loading && !trainData) {
    return (
      <div className={`bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-xl border border-green-200 dark:border-green-700 p-6 shadow-lg ${className}`}>
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-green-100 dark:bg-green-900/50 rounded-lg">
            <span className="text-2xl">🚆</span>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Prochains trains
          </h2>
        </div>
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 rounded-xl border border-red-200 dark:border-red-700 p-6 shadow-lg ${className}`}>
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-red-100 dark:bg-red-900/50 rounded-lg">
            <span className="text-2xl">⚠️</span>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Prochains trains
          </h2>
        </div>
        <ErrorMessage message={error} onRetry={fetchTrainData} />
      </div>
    );
  }

  if (!trainData || !trainData.connection || trainData.connection.length === 0) {
    return (
      <div className={`bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-xl border border-green-200 dark:border-green-700 p-6 shadow-lg ${className}`}>
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-green-100 dark:bg-green-900/50 rounded-lg">
            <span className="text-2xl">🚆</span>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Prochains trains
          </h2>
        </div>
        <div className="text-center py-8">
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Aucune connexion disponible
          </p>
          <button
            onClick={fetchTrainData}
            className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg text-sm font-medium transition-colors duration-200"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-xl border border-green-200 dark:border-green-700 p-6 shadow-lg ${className}`}
    >
      {/* En-tête du widget */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-green-100 dark:bg-green-900/50 rounded-lg">
            <span className="text-2xl">🚆</span>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Prochains trains
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {fromStation} → {toStation}
            </p>
          </div>
        </div>
        
        {/* Indicateur de mise à jour */}
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-xs text-gray-600 dark:text-gray-400">
            {lastUpdate ? `Mis à jour à ${lastUpdate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}` : 'En cours...'}
          </span>
        </div>
      </div>

      {/* Liste des connexions */}
      <div className="space-y-3 mb-4">
        <AnimatePresence>
          {trainData.connection.slice(0, maxConnections).map((connection, index) => (
            <motion.div
              key={`${connection.departure.time}-${index}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="bg-white/50 dark:bg-gray-800/50 rounded-lg p-3 border border-green-200 dark:border-green-700"
            >
              <div className="flex items-center justify-between">
                {/* Informations de départ */}
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-lg font-bold text-gray-900 dark:text-white">
                      {formatTime(connection.departure.time)}
                    </span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {connection.departure.station}
                    </span>
                  </div>
                  
                  {connection.departure.platform && (
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      Voie {connection.departure.platform}
                    </div>
                  )}
                </div>

                {/* Indicateur de statut et durée */}
                <div className="flex flex-col items-center space-y-1">
                  <div 
                    className="flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium"
                    style={{ 
                      backgroundColor: `${getStatusColor(connection)}20`,
                      color: getStatusColor(connection)
                    }}
                  >
                    <span>{getStatusIcon(connection)}</span>
                    <span>{getStatusText(connection)}</span>
                  </div>
                  
                  <div className="text-xs text-gray-600 dark:text-gray-400">
                    {formatDuration(connection.duration)}
                  </div>
                </div>

                {/* Informations d'arrivée */}
                <div className="flex-1 text-right">
                  <div className="flex items-center justify-end space-x-2 mb-1">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {connection.arrival.station}
                    </span>
                    <span className="text-lg font-bold text-gray-900 dark:text-white">
                      {formatTime(connection.arrival.time)}
                    </span>
                  </div>
                  
                  {connection.arrival.platform && (
                    <div className="text-xs text-gray-500 dark:text-gray-400 text-right">
                      Voie {connection.arrival.platform}
                    </div>
                  )}
                </div>
              </div>

              {/* Informations supplémentaires */}
              {connection.vehicle && (
                <div className="mt-2 pt-2 border-t border-green-200 dark:border-green-700">
                  <div className="text-xs text-gray-600 dark:text-gray-400 text-center">
                    {connection.vehicle}
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Informations sur le nombre de connexions */}
      <div className="text-center text-sm text-gray-600 dark:text-gray-400 mb-4">
        {trainData.connection.length > maxConnections ? (
          <p>Affichage de {maxConnections} connexions sur {trainData.connection.length} disponibles</p>
        ) : (
          <p>{trainData.connection.length} connexion{trainData.connection.length > 1 ? 's' : ''} disponible{trainData.connection.length > 1 ? 's' : ''}</p>
        )}
      </div>

      {/* Bouton de rafraîchissement manuel */}
      <div className="text-center">
        <button
          onClick={fetchTrainData}
          disabled={loading}
          className="px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white rounded-lg text-sm font-medium transition-colors duration-200"
        >
          {loading ? 'Actualisation...' : 'Actualiser'}
        </button>
      </div>
    </motion.div>
  );
}
