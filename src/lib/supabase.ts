import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

// Types pour les données météo
export interface WeatherData {
  id: string
  temperature: number
  description: string
  icon: string
  humidity: number
  wind_speed: number
  pressure: number
  created_at: string
}

// Types pour les données de transport
export interface TrainData {
  id: string
  departure_time: string
  arrival_time: string
  platform: string
  delay: number
  status: 'on_time' | 'delayed' | 'cancelled'
  created_at: string
}

// Types pour la configuration de l'affichage
export interface DisplayConfig {
  id: string
  refresh_interval: number
  theme: 'light' | 'dark'
  auto_refresh: boolean
  created_at: string
  updated_at: string
}

// Types pour l'authentification (adaptés à votre schéma)
export interface AuthUser {
  id: string
  email: string
  name?: string
  surname?: string
  status: 'user' | 'admin' | 'moderator'
  created_at: string
  updated_at: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterCredentials {
  email: string
  password: string
  name: string
  surname: string
}

export interface AuthError {
  message: string
  code?: string
}
