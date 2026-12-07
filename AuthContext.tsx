import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { supabase } from './supabase';
import type { Profile } from './types';

interface AuthContextValue {
  profile: Profile | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: { full_name: string; phone: string }) => Promise<{ error: string | null }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function friendlyAuthError(message: string): string {
  if (message.includes('Invalid login credentials')) return 'Incorrect email or password.';
  if (message.includes('already registered') || message.includes('already been registered'))
    return 'An account with this email already exists. Try signing in.';
  if (message.includes('Password should be at least'))
    return 'Password must be at least 6 characters.';
  if (message.includes('rate limit') || message.includes('too many'))
    return 'Too many attempts. Please wait a moment and try again.';
  return message;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (userId: string | undefined) => {
    if (!userId || !supabase) {
      setProfile(null);
      return;
    }
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    if (!error) setProfile(data);
    else setProfile(null);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      loadProfile(data.session?.user?.id).finally(() => setLoading(false));
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        await loadProfile(session?.user?.id);
      })();
    });

    return () => subscription.unsubscribe();
  }, [loadProfile]);

  const signUp = async (email: string, password: string, fullName: string) => {
    if (!supabase) return { error: 'Account creation is unavailable in this demo mode.' };
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) return { error: friendlyAuthError(error.message) };
    await loadProfile((await supabase.auth.getSession()).data.session?.user?.id);
    return { error: null };
  };

  const signIn = async (email: string, password: string) => {
    if (!supabase) return { error: 'Sign-in is unavailable in this demo mode.' };
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: friendlyAuthError(error.message) };
    return { error: null };
  };

  const signOut = async () => {
    if (supabase) await supabase.auth.signOut();
    setProfile(null);
  };

  const updateProfile = async (updates: { full_name: string; phone: string }) => {
    if (!profile) return { error: 'Not signed in.' };
    if (!supabase) return { error: 'Profile updates are unavailable in this demo mode.' };
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: updates.full_name, phone: updates.phone })
      .eq('id', profile.id);
    if (error) return { error: error.message };
    setProfile({ ...profile, ...updates });
    return { error: null };
  };

  const refreshProfile = async () => {
    if (!supabase) return;
    const { data: sessionData } = await supabase.auth.getSession();
    await loadProfile(sessionData.session?.user?.id);
  };

  return (
    <AuthContext.Provider
      value={{ profile, loading, signUp, signIn, signOut, updateProfile, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
