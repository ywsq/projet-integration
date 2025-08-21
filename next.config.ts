import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Optimisations pour l'affichage en salle
  experimental: {
    optimizeCss: true,
    optimizePackageImports: ['@supabase/supabase-js', 'framer-motion'],
  },
  
  // Configuration des images
  images: {
    domains: ['cdn.weatherapi.com', 'openweathermap.org'],
    formats: ['image/webp', 'image/avif'],
  },
  
  // Configuration des en-têtes HTTP
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
        ],
      },
    ]
  },
  
  // Configuration du compilateur
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  
  // Configuration des redirections - Commentée temporairement pour éviter les conflits
  // async redirects() {
  //   return [
  //     {
  //       source: '/',
  //       destination: '/dashboard',
  //       permanent: false,
  //     },
  //   ]
  // },
}

export default nextConfig
