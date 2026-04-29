import React, { createContext, useContext, useEffect, useState } from 'react';
import { isDemoModeEnabled, isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Tables } from '../lib/database.types';
import type { Session, User } from '@supabase/supabase-js';

interface AuthState {
  user: User | null;
  session: Session | null;
  profile: Tables<'profiles'> | null;
  loading: boolean;
}

interface AuthContextValue extends AuthState {
  signInWithPhone: (phone: string) => Promise<{ error: string | null }>;
  verifyOtp: (phone: string, token: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  updateProfile: (data: Partial<Tables<'profiles'>>) => Promise<{ error: string | null }>;
  setMockRole: (role: 'client' | 'pro') => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const isDemoMode = isDemoModeEnabled();
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    profile: null,
    loading: true,
  });
  const [mockRole, setMockRole] = useState<'client' | 'pro'>('client');

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      if (!isDemoMode) {
        setState({
          user: null,
          session: null,
          profile: null,
          loading: false,
        });
        return;
      }

      setState({
        user: null,
        session: null,
        profile: {
          id: 'mock-user-id',
          role: mockRole,
          full_name: 'Usuário Demo',
          phone: '+5511999990000',
          cpf: null,
          email: 'demo@mechama.app',
          avatar_url: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        loading: false,
      });
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        fetchProfile(session.user.id).then(profile => {
          setState({ user: session.user, session, profile, loading: false });
        });
      } else {
        setState(prev => ({ ...prev, loading: false }));
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        fetchProfile(session.user.id).then(profile => {
          setState({ user: session.user, session, profile, loading: false });
        });
      } else {
        setState({ user: null, session: null, profile: null, loading: false });
      }
    });

    return () => subscription.unsubscribe();
  }, [isDemoMode, mockRole]);

  async function fetchProfile(userId: string): Promise<Tables<'profiles'> | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      console.error('Error fetching profile:', error.message);
      return null;
    }
    return data;
  }

  async function signInWithPhone(phone: string): Promise<{ error: string | null }> {
    if (!isSupabaseConfigured()) {
      return { error: 'Supabase não configurado. Defina as credenciais para autenticação real.' };
    }

    const { error } = await supabase.auth.signInWithOtp({ phone });
    return { error: error?.message ?? null };
  }

  async function verifyOtp(phone: string, token: string): Promise<{ error: string | null }> {
    if (!isSupabaseConfigured()) {
      return { error: 'Supabase não configurado. Não é possível verificar SMS sem backend.' };
    }

    const { error } = await supabase.auth.verifyOtp({ phone, token, type: 'sms' });
    return { error: error?.message ?? null };
  }

  async function signOut(): Promise<void> {
    if (!isSupabaseConfigured()) {
      setState(prev => ({ ...prev, user: null, session: null, profile: null }));
      return;
    }

    await supabase.auth.signOut();
  }

  async function updateProfile(data: Partial<Tables<'profiles'>>): Promise<{ error: string | null }> {
    if (!isSupabaseConfigured()) {
      if (!isDemoMode) {
        return { error: 'Supabase não configurado. Não é possível atualizar perfil sem backend.' };
      }

      setState(prev => ({
        ...prev,
        profile: prev.profile ? { ...prev.profile, ...data } : null,
      }));
      return { error: null };
    }

    if (!state.user) return { error: 'Usuário não autenticado' };

    const { error } = await supabase
      .from('profiles')
      .update(data)
      .eq('id', state.user.id);

    if (!error) {
      setState(prev => ({
        ...prev,
        profile: prev.profile ? { ...prev.profile, ...data } : null,
      }));
    }

    return { error: error?.message ?? null };
  }

  return (
    <AuthContext.Provider value={{ ...state, signInWithPhone, verifyOtp, signOut, updateProfile, setMockRole: isDemoMode ? setMockRole : () => undefined }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
