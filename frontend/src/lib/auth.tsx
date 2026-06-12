"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { createClient, User as SupabaseUser, Session } from '@supabase/supabase-js';
import axios from 'axios';

// In a real app, these come from .env.local
// For VaultWatch local dev before user provides real keys, we use dummy values
// which will fail gracefully or we can mock it.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://mock-project.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'mock-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: string;
  org_id: string;
}

interface AuthContextType {
  user: UserProfile | null;
  session: Session | null;
  loading: boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  logout: () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) {
        localStorage.setItem('sentinel_token', session.access_token);
        fetchUserProfile(session.access_token);
      } else {
        setLoading(false);
        redirectIfUnauthenticated();
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        localStorage.setItem('sentinel_token', session.access_token);
        fetchUserProfile(session.access_token);
      } else {
        localStorage.removeItem('sentinel_token');
        setUser(null);
        setLoading(false);
        redirectIfUnauthenticated();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserProfile = async (token: string) => {
    try {
      // Get profile from our local DB
      const response = await axios.get('http://127.0.0.1:8000/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(response.data);
    } catch (error) {
      console.error("Local profile fetch failed", error);
      // Profile might not exist yet if they just signed up, handled by setup step
    } finally {
      setLoading(false);
    }
  };

  const redirectIfUnauthenticated = () => {
    if (!pathname.startsWith('/login') && !pathname.startsWith('/register')) {
      router.push('/login');
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem('sentinel_token');
    setUser(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
