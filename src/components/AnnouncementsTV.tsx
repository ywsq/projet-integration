"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Clock, Tag, User, Calendar, AlertTriangle } from 'lucide-react';

interface Announcement {
  id: string;
  title: string;
  content: string;
  category: string | null;
  start_date: string | null;
  end_date: string | null;
  status: string;
  created_at: string;
  user_profile: {
    name: string;
    email: string;
  };
}

export default function AnnouncementsTV() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentAnnouncementIndex, setCurrentAnnouncementIndex] = useState(0);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  useEffect(() => {
    if (announcements.length > 1) {
      const interval = setInterval(() => {
        setCurrentAnnouncementIndex((prev) => 
          prev === announcements.length - 1 ? 0 : prev + 1
        );
      }, 8000); // Change d'annonce toutes les 8 secondes

      return () => clearInterval(interval);
    }
  }, [announcements.length]);

  const fetchAnnouncements = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/announcements');
      
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des annonces');
      }

      const data = await response.json();
      setAnnouncements(data.announcements || []);
    } catch (error) {
      console.error('Erreur:', error);
      setError('Impossible de charger les annonces');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return null;
    
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return null;
    }
  };

  const getCategoryColor = (category: string | null) => {
    if (!category) return 'bg-gray-600 text-white';
    
    const colors: { [key: string]: string } = {
      'Urgent': 'bg-red-600 text-white',
      'Événement': 'bg-blue-600 text-white',
      'Maintenance': 'bg-yellow-600 text-white',
      'Information': 'bg-green-600 text-white',
      'Général': 'bg-purple-600 text-white'
    };

    return colors[category] || 'bg-gray-600 text-white';
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-gradient-to-br from-blue-900 to-purple-900 text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-white mx-auto mb-4"></div>
          <p className="text-xl">Chargement des annonces...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center bg-gradient-to-br from-red-900 to-red-700 text-white">
        <div className="text-center">
          <AlertTriangle className="w-16 h-16 mx-auto mb-4 text-red-300" />
          <h2 className="text-2xl font-bold mb-2">Erreur</h2>
          <p className="text-lg">{error}</p>
        </div>
      </div>
    );
  }

  if (announcements.length === 0) {
    return (
      <div className="h-full flex items-center justify-center bg-gradient-to-br from-blue-900 to-purple-900 text-white">
        <div className="text-center">
          <FileText className="w-24 h-24 mx-auto mb-6 text-blue-300" />
          <h2 className="text-3xl font-bold mb-4">Aucune annonce</h2>
          <p className="text-xl text-blue-200">Aucune information à afficher pour le moment</p>
        </div>
      </div>
    );
  }

  const currentAnnouncement = announcements[currentAnnouncementIndex];

  return (
    <div className="h-full bg-gradient-to-br from-blue-900 to-purple-900 text-white overflow-hidden relative">
      {/* Indicateur de progression */}
      {announcements.length > 1 && (
        <div className="absolute top-4 left-4 right-4 z-10">
          <div className="flex justify-center space-x-2">
            {announcements.map((_, index) => (
              <div
                key={index}
                className={`h-2 rounded-full transition-all duration-500 ${
                  index === currentAnnouncementIndex
                    ? 'bg-white w-8'
                    : 'bg-white/30 w-2'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Contenu de l'annonce */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentAnnouncement.id}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.1 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="h-full flex flex-col justify-center items-center p-8 text-center"
        >
          {/* Catégorie */}
          {currentAnnouncement.category && (
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className={`inline-flex items-center px-6 py-3 rounded-full text-lg font-semibold mb-6 ${getCategoryColor(currentAnnouncement.category)}`}
            >
              <Tag className="w-5 h-5 mr-2" />
              {currentAnnouncement.category}
            </motion.div>
          )}

          {/* Titre */}
          <motion.h1
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="text-5xl md:text-6xl lg:text-7xl font-bold mb-8 leading-tight max-w-6xl"
          >
            {currentAnnouncement.title}
          </motion.h1>

          {/* Contenu */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="max-w-4xl mb-8"
          >
            <p className="text-2xl md:text-3xl lg:text-4xl leading-relaxed text-blue-100">
              {currentAnnouncement.content}
            </p>
          </motion.div>

          {/* Métadonnées */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.6 }}
            className="flex flex-wrap justify-center items-center gap-6 text-lg text-blue-200"
          >
            {/* Auteur */}
            <div className="flex items-center">
              <User className="w-6 h-6 mr-2" />
              <span>{currentAnnouncement.user_profile.name}</span>
            </div>

            {/* Date de création */}
            <div className="flex items-center">
              <Clock className="w-6 h-6 mr-2" />
              <span>{formatDate(currentAnnouncement.created_at)}</span>
            </div>

            {/* Dates de validité */}
            {(currentAnnouncement.start_date || currentAnnouncement.end_date) && (
              <div className="flex items-center">
                <Calendar className="w-6 h-6 mr-2" />
                <span>
                  {currentAnnouncement.start_date && formatDate(currentAnnouncement.start_date)}
                  {currentAnnouncement.start_date && currentAnnouncement.end_date && ' - '}
                  {currentAnnouncement.end_date && formatDate(currentAnnouncement.end_date)}
                </span>
              </div>
            )}
          </motion.div>

          {/* Indicateur de navigation */}
          {announcements.length > 1 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1, duration: 0.6 }}
              className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-center"
            >
              <p className="text-blue-200 text-lg">
                {currentAnnouncementIndex + 1} / {announcements.length}
              </p>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
