"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { formatTime } from '@/utils/formatters';

interface ClockProps {
  showSeconds?: boolean;
  showDate?: boolean;
  className?: string;
  language?: 'fr' | 'en';
}

export const Clock: React.FC<ClockProps> = ({
  showSeconds = true,
  showDate = true,
  className = '',
  language = 'fr',
}) => {
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    setCurrentTime(new Date());
  }, []);

  useEffect(() => {
    if (!isMounted) return;
    
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, [isMounted]);

  // Ne pas afficher l'heure avant le montage côté client
  if (!isMounted || !currentTime) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`text-center ${className}`}
      >
        <div className="text-6xl font-bold text-gray-900 dark:text-white font-mono tracking-wider">
          --:--{showSeconds ? ':--' : ''}
        </div>
        {showDate && (
          <div className="mt-2 text-xl font-medium text-gray-600 dark:text-gray-400 capitalize">
            ...
          </div>
        )}
      </motion.div>
    );
  }

  const timeString = showSeconds 
    ? formatTime(currentTime, language)
    : currentTime.toLocaleTimeString(language === 'fr' ? 'fr-FR' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });

  const dateString = showDate 
    ? currentTime.toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`text-center ${className}`}
    >
      {/* Heure */}
      <motion.div
        key={timeString}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="text-6xl font-bold text-gray-900 dark:text-white font-mono tracking-wider"
      >
        {timeString}
      </motion.div>

      {/* Date */}
      {showDate && (
        <motion.div
          key={dateString}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="mt-2 text-xl font-medium text-gray-600 dark:text-gray-400 capitalize"
        >
          {dateString}
        </motion.div>
      )}

      {/* Indicateur de mise à jour en temps réel */}
      <motion.div
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="mt-2 w-2 h-2 bg-green-500 rounded-full mx-auto"
      />
    </motion.div>
  );
};

export default Clock;
