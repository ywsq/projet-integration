"use client";

import { useState, useEffect } from 'react';
import { User, Session, AuthError as SupabaseAuthError } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { LoginCredentials, RegisterCredentials, AuthError } from '@/lib/supabase';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Récupérer la session initiale
    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    };

    getInitialSession();

    // Écouter les changements d'authentification
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (credentials: RegisterCredentials): Promise<{ success: boolean; error?: AuthError }> => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase.auth.signUp({
        email: credentials.email,
        password: credentials.password,
        options: {
          data: {
            name: credentials.name,
            surname: credentials.surname,
          }
        }
      });

      if (error) {
        return {
          success: false,
          error: {
            message: error.message,
            code: error.status?.toString()
          }
        };
      }

      // Créer un profil utilisateur dans votre table user_profile existante
      if (data.user) {
        const { error: profileError } = await supabase
          .from('user_profile')
          .insert([
            {
              id: data.user.id,
              name: credentials.name,
              surname: credentials.surname,
              status: 'user' // Valeur par défaut selon votre schéma
            }
          ]);

        if (profileError) {
          console.warn('Erreur lors de la création du profil:', profileError);
          // Optionnel : supprimer l'utilisateur si le profil ne peut pas être créé
          // await supabase.auth.admin.deleteUser(data.user.id);
        }
      }

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: {
          message: 'Une erreur inattendue s\'est produite',
          code: 'UNKNOWN_ERROR'
        }
      };
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (credentials: LoginCredentials): Promise<{ success: boolean; error?: AuthError }> => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password,
      });

      if (error) {
        return {
          success: false,
          error: {
            message: error.message,
            code: error.status?.toString()
          }
        };
      }

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: {
          message: 'Une erreur inattendue s\'est produite',
          code: 'UNKNOWN_ERROR'
        }
      };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async (): Promise<void> => {
    try {
      setLoading(true);
      await supabase.auth.signOut();
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email: string): Promise<{ success: boolean; error?: AuthError }> => {
    try {
      setLoading(true);
      
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        return {
          success: false,
          error: {
            message: error.message,
            code: error.status?.toString()
          }
        };
      }

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: {
          message: 'Une erreur inattendue s\'est produite',
          code: 'UNKNOWN_ERROR'
        }
      };
    } finally {
      setLoading(false);
    }
  };

  const updatePassword = async (newPassword: string): Promise<{ success: boolean; error?: AuthError }> => {
    try {
      setLoading(true);
      
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) {
        return {
          success: false,
          error: {
            message: error.message,
            code: error.status?.toString()
          }
        };
      }

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: {
          message: 'Une erreur inattendue s\'est produite',
          code: 'UNKNOWN_ERROR'
        }
      };
    } finally {
      setLoading(false);
    }
  };

  return {
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut,
    resetPassword,
    updatePassword,
    isAuthenticated: !!user,
  };
}
