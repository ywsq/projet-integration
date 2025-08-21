'use client'

import { useEffect, useState } from 'react'
import LoadingSpinner from './LoadingSpinner'

export default function LoadingIndicator() {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false)
    }, 1000) // Masquer après 1 seconde

    return () => clearTimeout(timer)
  }, [])

  if (!isVisible) {
    return null
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white dark:bg-gray-900">
      <div className="text-center">
        <LoadingSpinner size="lg" />
        <p className="text-gray-600 dark:text-gray-400 mt-4">
          Chargement de la plateforme...
        </p>
      </div>
    </div>
  )
}
