'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import LiveboardWidgetTV from './transport/LiveboardWidgetTV';
import WeatherWidgetTV from './weather/WeatherWidgetTV';
import DisplayCarouselConfig from './DisplayCarouselConfig';
import AnnouncementsTV from './AnnouncementsTV';
import LiveNoise from './LiveNoise';

// Composant pour les annonces (placeholder pour future feature)
const AnnounceWidget = () => <AnnouncementsTV />;

// Composant pour le capteur de son en temps réel
const AirWidget = ({ onDataUpdate }: { onDataUpdate: (data: { co2: number | null; airQuality: 'good' | 'moderate' | 'poor' | null }) => void }) => <LiveNoise onDataUpdate={onDataUpdate} />;

interface DisplayCarouselProps {
  slideDuration?: number; // en millisecondes
  className?: string;
}

export default function DisplayCarousel({ 
  slideDuration = 15000, // 15 secondes par défaut
  className = '' 
}: DisplayCarouselProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [airQuality, setAirQuality] = useState<'good' | 'moderate' | 'poor'>('good');
  const [showConfig, setShowConfig] = useState(false);
  const [currentSlideDuration, setCurrentSlideDuration] = useState(slideDuration);
  const [isPaused, setIsPaused] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [mouseActive, setMouseActive] = useState(false);
  const [weatherData, setWeatherData] = useState<any>(null);

  // Fonction pour mettre à jour la qualité de l'air depuis le capteur
  const handleAirQualityUpdate = (data: { co2: number | null; airQuality: 'good' | 'moderate' | 'poor' | null }) => {
    if (data.airQuality && (data.airQuality === 'good' || data.airQuality === 'moderate' || data.airQuality === 'poor')) {
      setAirQuality(data.airQuality);
    }
  };

  // Slides disponibles
  const slides = [
    { id: 'trains', component: <LiveboardWidgetTV />, title: 'Trains' },
    { id: 'weather', component: <WeatherWidgetTV weatherData={weatherData} />, title: 'Météo' },
    { id: 'announcements', component: <AnnounceWidget />, title: 'Annonces' },
    { id: 'air-quality', component: <AirWidget onDataUpdate={handleAirQualityUpdate} />, title: 'Qualité Air & Son' }
  ];

  // Éviter l'hydratation en initialisant l'heure seulement côté client
  useEffect(() => {
    setIsMounted(true);
    setCurrentTime(new Date());
  }, []);

  // Mise à jour de l'heure
  useEffect(() => {
    if (!isMounted) return;
    
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timeInterval);
  }, [isMounted]);

  // Rotation automatique des slides
  useEffect(() => {
    if (isPaused) return;
    
    const slideInterval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, currentSlideDuration);

    return () => clearInterval(slideInterval);
  }, [currentSlideDuration, slides.length, isPaused]);

  // La qualité de l'air est maintenant mise à jour en temps réel depuis le capteur

  // Masquer les contrôles après 3 secondes
  useEffect(() => {
    const hideControlsTimer = setTimeout(() => {
      setShowControls(false);
    }, 3000);

    return () => clearTimeout(hideControlsTimer);
  }, []);

  // Récupération des données météo pour le header
  useEffect(() => {
    const fetchWeatherForHeader = async () => {
      try {
        const response = await fetch('/api/weather?city=Ottignies-Louvain-la-Neuve');
        if (response.ok) {
          const data = await response.json();
          setWeatherData(data);
        }
      } catch (error) {
        console.error('Erreur lors de la récupération de la météo pour le header:', error);
      }
    };

    // Récupérer la météo au chargement
    fetchWeatherForHeader();

    // Mettre à jour toutes les 5 minutes
    const weatherInterval = setInterval(fetchWeatherForHeader, 300000);

    return () => clearInterval(weatherInterval);
  }, []);

  // Gestion de l'activité de la souris
  useEffect(() => {
    let mouseTimeout: NodeJS.Timeout;

    const handleMouseMove = () => {
      setMouseActive(true);
      setShowControls(true);
      
      // Masquer à nouveau après 3 secondes d'inactivité
      clearTimeout(mouseTimeout);
      mouseTimeout = setTimeout(() => {
        setShowControls(false);
        setMouseActive(false);
      }, 3000);
    };

    const handleMouseLeave = () => {
      setShowControls(false);
      setMouseActive(false);
    };

    // Écouter les mouvements de souris
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      clearTimeout(mouseTimeout);
    };
  }, []);

  const getAirQualityIndicator = (quality: 'good' | 'moderate' | 'poor') => {
    switch (quality) {
      case 'good':
        return { icon: '🟢', text: 'Bonne', color: 'text-green-500' };
      case 'moderate':
        return { icon: '🟠', text: 'Modérée', color: 'text-orange-500' };
      case 'poor':
        return { icon: '🔴', text: 'Mauvaise', color: 'text-red-500' };
    }
  };

  const airQualityInfo = getAirQualityIndicator(airQuality);

  const handleSlideDurationChange = (duration: number) => {
    setCurrentSlideDuration(duration);
  };

  const togglePause = () => {
    setIsPaused(!isPaused);
    // Réinitialiser le timer des contrôles
    setShowControls(true);
    setTimeout(() => setShowControls(false), 3000);
  };

  const goToNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
    // Réinitialiser le timer des contrôles
    setShowControls(true);
    setTimeout(() => setShowControls(false), 3000);
  };

  const goToPreviousSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    // Réinitialiser le timer des contrôles
    setShowControls(true);
    setTimeout(() => setShowControls(false), 3000);
  };

  const handleSlideClick = (index: number) => {
    setCurrentSlide(index);
    // Réinitialiser le timer des contrôles
    setShowControls(true);
    setTimeout(() => setShowControls(false), 3000);
  };

  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${className}`}>
      {/* Header fixe */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          {/* Bouton retour et heure */}
          <div className="flex items-center space-x-6">
            {/* Bouton retour */}
            <a 
              href="/"
              className="p-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-lg transition-colors"
              title="Retour à l'accueil"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </a>
            
            {/* Heure actuelle */}
            <div className="text-4xl font-bold text-gray-900 dark:text-white">
              {isMounted && currentTime ? currentTime.toLocaleTimeString('fr-FR', { 
                hour: '2-digit', 
                minute: '2-digit' 
              }) : '--:--'}
            </div>
          </div>

          {/* Informations météo et qualité de l'air */}
          <div className="flex items-center space-x-8">
            {/* Météo simplifiée */}
            <div className="flex items-center space-x-3">
              <span className="text-3xl">
                {weatherData?.weather?.[0]?.main === 'Clear' ? '☀️' : 
                 weatherData?.weather?.[0]?.main === 'Clouds' ? '☁️' : 
                 weatherData?.weather?.[0]?.main === 'Rain' ? '🌧️' : 
                 weatherData?.weather?.[0]?.main === 'Snow' ? '❄️' : 
                 weatherData?.weather?.[0]?.main === 'Thunderstorm' ? '⛈️' : '🌤️'}
              </span>
              <div className="text-right">
                <div className="text-lg font-semibold text-gray-900 dark:text-white">
                  {weatherData ? `${Math.round(weatherData.main?.temp || 0)}°C` : '--°C'}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Louvain-la-Neuve
                  {weatherData && (
                    <span className="ml-2 text-xs text-blue-500" title="Synchronisé avec le widget météo">●</span>
                  )}
                </div>
              </div>
            </div>

            {/* Qualité de l'air */}
            <div className="flex items-center space-x-3">
              <span className="text-2xl">{airQualityInfo?.icon || '🟢'}</span>
              <div className="text-right">
                <div className={`text-lg font-semibold ${airQualityInfo?.color || 'text-green-500'}`}>
                  {airQualityInfo?.text || 'Bonne'}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Qualité air
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Zone principale avec carrousel */}
      <main className="pt-24 px-6 pb-6">
        <div className="max-w-7xl mx-auto h-[calc(100vh-8rem)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ 
                duration: 0.8, 
                ease: "easeInOut" 
              }}
              className="w-full h-full"
            >
              {slides[currentSlide]?.component || <div>Slide non trouvé</div>}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Indicateur de slide en bas */}
      <motion.div 
        className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-40"
        initial={{ opacity: 1 }}
        animate={{ opacity: showControls ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex space-x-3">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => handleSlideClick(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentSlide
                  ? 'bg-blue-600 scale-125'
                  : 'bg-gray-400 hover:bg-gray-500'
              }`}
              aria-label={`Aller au slide ${index + 1}`}
            />
          ))}
        </div>
      </motion.div>

      {/* Indicateur de progression */}
      <motion.div 
        className="fixed bottom-20 left-1/2 transform -translate-x-1/2 z-40"
        initial={{ opacity: 1 }}
        animate={{ opacity: showControls ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {slides[currentSlide]?.title || 'Slide'}
          </span>
        </div>
      </motion.div>

      {/* Contrôles de navigation */}
      <motion.div 
        className="fixed bottom-32 left-1/2 transform -translate-x-1/2 z-40"
        initial={{ opacity: 1 }}
        animate={{ opacity: showControls ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center space-x-3 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg">
          <button
            onClick={goToPreviousSlide}
            className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            aria-label="Slide précédent"
          >
            ⏮️
          </button>
          
          <button
            onClick={togglePause}
            className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            aria-label={isPaused ? 'Reprendre' : 'Pause'}
          >
            {isPaused ? '▶️' : '⏸️'}
          </button>
          
          <button
            onClick={goToNextSlide}
            className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            aria-label="Slide suivant"
          >
            ⏭️
          </button>
          
          <button
            onClick={() => {
              setShowConfig(true);
              // Réinitialiser le timer des contrôles
              setShowControls(true);
              setTimeout(() => setShowControls(false), 3000);
            }}
            className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            aria-label="Configuration"
          >
            ⚙️
          </button>
        </div>
      </motion.div>

      {/* Indicateur d'activation des contrôles (quand ils sont cachés) */}
      {!showControls && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed bottom-6 right-6 z-40"
        >
          <div className="bg-gray-800/80 text-white text-xs px-3 py-2 rounded-full backdrop-blur-sm">
            💡 Bougez la souris pour afficher les contrôles
          </div>
        </motion.div>
      )}

      {/* Modal de configuration */}
      {showConfig && (
        <DisplayCarouselConfig
          slideDuration={currentSlideDuration}
          onSlideDurationChange={handleSlideDurationChange}
          onClose={() => setShowConfig(false)}
        />
      )}
    </div>
  );
}
