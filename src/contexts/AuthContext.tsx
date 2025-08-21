"use client";

import React, { createContext, useContext, ReactNode } from 'react';
import { useAuth } from '@/utils/useAuth';

interface AuthContextType {
  user: any;
  session: any;
  loading: boolean;
  signUp: (credentials: any) => Promise<{ success: boolean; error?: any }>;
  signIn: (credentials: any) => Promise<{ success: boolean; error?: any }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: any }>;
  updatePassword: (newPassword: string) => Promise<{ success: boolean; error?: any }>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();

  return (
    <AuthContext.Provider value={auth}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}
