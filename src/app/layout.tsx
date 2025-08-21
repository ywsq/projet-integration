import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import LoadingIndicator from '@/components/common/LoadingIndicator'
import { AuthProvider } from '@/contexts/AuthContext'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Louvain-la-Neuve - Météo & Transports',
  description: 'Plateforme d\'affichage en temps réel de la météo et des horaires de train de Louvain-la-Neuve vers Ottignies',
  keywords: 'météo, transports, train, Louvain-la-Neuve, Ottignies, iRail, affichage, temps réel',
  authors: [{ name: 'Équipe de développement' }],
  creator: 'Plateforme d\'affichage Louvain-la-Neuve',
  publisher: 'Louvain-la-Neuve',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://louvain-la-neuve-display.vercel.app'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Louvain-la-Neuve - Météo & Transports',
    description: 'Plateforme d\'affichage en temps réel de la météo et des horaires de train',
    url: 'https://louvain-la-neuve-display.vercel.app',
    siteName: 'Louvain-la-Neuve Display',
    locale: 'fr_FR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Louvain-la-Neuve - Météo & Transports',
    description: 'Plateforme d\'affichage en temps réel de la météo et des horaires de train',
  },
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#3b82f6' },
    { media: '(prefers-color-scheme: dark)', color: '#1f2937' },
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        {/* Préchargement des polices */}
        <link
          rel="preload"
          href="/fonts/inter-var.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        
        {/* Métadonnées pour l'affichage en salle */}
        <meta name="display-mode" content="standalone" />
        <meta name="orientation" content="landscape" />
        
        {/* Prévention du zoom sur mobile */}
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        
        {/* Prévention de la mise en cache pour les données en temps réel */}
        <meta httpEquiv="Cache-Control" content="no-cache, no-store, must-revalidate" />
        <meta httpEquiv="Pragma" content="no-cache" />
        <meta httpEquiv="Expires" content="0" />
      </head>
      <body className={inter.className}>
        <AuthProvider>
          <LoadingIndicator />
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
