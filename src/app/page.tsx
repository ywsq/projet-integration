'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { WeatherWidget, LiveboardWidget, Clock, SystemStatus, LiveboardAPITest, AnnouncementForm, AnnouncementsList } from '@/components';
import { useAuthContext } from '@/contexts/AuthContext';
import Navbar from '@/components/layout/Navbar';

export default function HomePage() {
  const { isAuthenticated } = useAuthContext();
  
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header avec navbar harmonisée */}
      <Navbar />

      {/* Contenu principal */}
      <main className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Titre de la page */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              Bienvenue sur la plateforme Infolab
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              en temps réel pour Louvain-la-Neuve
            </p>
          </div>

          {/* Grille des widgets */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Widget Météo */}
            <WeatherWidget 
              city="Ottignies-Louvain-la-Neuve"
              refreshInterval={300000} // 5 minutes
            />

            {/* Widget Transport */}
            <LiveboardWidget />
          </div>

          {/* Section des statistiques */}
          {isAuthenticated && (
            <div className="mt-12 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-2xl border border-blue-200 dark:border-blue-700 p-8">
              <div className="text-center">
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                  📊 Analysez vos données
                </h2>
                <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
                  Accédez aux statistiques détaillées de vos capteurs environnementaux
                </p>
                <Link
                  href="/statistics"
                  className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium rounded-xl hover:from-blue-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 transform hover:scale-105"
                >
                  📈 Voir les statistiques
                </Link>
              </div>
            </div>
          )}

          {/* Section des annonces */}
          <div className="mt-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Formulaire d'ajout d'annonce (utilisateurs connectés uniquement) */}
              <AnnouncementForm />
              
              {/* Liste des annonces existantes */}
              <AnnouncementsList />
            </div>
          </div>

          {/* Section d'informations système */}
          <div className="mt-12">
            <SystemStatus />
          </div>

          {/* Section de test de l'API Liveboard */}
          <div className="mt-8">
            <LiveboardAPITest />
          </div>

          
        </div>
      </main>

      {/* Footer simplifié */}
      <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-sm text-gray-600 dark:text-gray-400">
            © 2025 Plateforme Infolab Louvain-la-Neuve. Données en temps réel.
          </div>
        </div>
      </footer>
    </div>
  );
}
