/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * TopQ Academy - Authentication Context
 * Integrates directly with Supabase Auth & user registrations table.
 */

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { getSupabase } from '../lib/supabase';
import type { User, Session, SupabaseClient } from '@supabase/supabase-js';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'student' | 'admin';
  created_at?: string;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  session: Session | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ error?: string }>;
  register: (name: string, email: string, password: string, phone?: string) => Promise<{ error?: string }>;
  logout: () => Promise<void>;
  isAdmin: boolean;
}

/**
 * Could this visitor have a Supabase session right now? Only then does the
 * session check (and the ~55 kB gzipped SDK) load at startup; first-time
 * visitors never pay for it unless they sign in.
 */
const mayHaveSession = (): boolean => {
  try {
    if (localStorage.getItem('topq_user_profile')) return true;
    for (let i = 0; i < localStorage.length; i++) {
      if (/^sb-.+-auth-token$/.test(localStorage.key(i) ?? '')) return true;
    }
  } catch {
    return true; // storage unreadable: check as before
  }
  const { pathname, hash, search } = window.location;
  // links from Supabase emails (confirmation, password reset) carry the session in the URL
  if (/access_token=|refresh_token=|type=(recovery|signup|magiclink)/.test(hash) || /[?&](code|token_hash)=/.test(search)) return true;
  return /^\/(login|register|dashboard|admin)(\/|$)/.test(pathname);
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  session: null,
  loading: true,
  login: async () => ({}),
  register: async () => ({}),
  logout: async () => {},
  isAdmin: false,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(() => {
    const cached = localStorage.getItem('topq_user_profile');
    return cached ? JSON.parse(cached) : null;
  });
  const [loading, setLoading] = useState(true);

  // Sync profile to local storage for instant render
  const syncProfile = (p: UserProfile | null) => {
    setProfile(p);
    if (p) {
      localStorage.setItem('topq_user_profile', JSON.stringify(p));
    } else {
      localStorage.removeItem('topq_user_profile');
    }
  };

  /** Starts the session check + auth listener once (at idle, or on the first sign-in / sign-up / sign-out). */
  const initRef = useRef<(() => Promise<void>) | null>(null);
  const ensureInit = () => initRef.current?.() ?? Promise.resolve();

  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;
    let started: Promise<void> | null = null;

    // The cached profile renders instantly; the session check waits for an idle
    // moment so the Supabase SDK never competes with the first paint.
    const init = async () => {
      let supabase: SupabaseClient;
      try {
        supabase = await getSupabase();
      } catch (err) {
        console.warn('Auth unavailable:', err);
        if (!cancelled) setLoading(false);
        return;
      }
      if (cancelled) return;

      // 1. Get initial session
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (cancelled) return;
        setSession(session);
        setUser(session?.user ?? null);
        if (session?.user) {
          fetchOrCreateProfile(session.user);
        } else {
          setLoading(false);
        }
      });

      // 2. Listen for auth state changes
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        if (session?.user) {
          fetchOrCreateProfile(session.user);
        } else {
          syncProfile(null);
          setLoading(false);
        }
      });
      unsubscribe = () => subscription.unsubscribe();
    };
    const start = () => (started ??= init());
    initRef.current = start;

    if (!mayHaveSession()) {
      // nobody is signed in on this device: no SDK, no auth request until it is needed
      setLoading(false);
      return () => {
        cancelled = true;
        initRef.current = null;
        unsubscribe?.();
      };
    }

    // Safari has no requestIdleCallback; fall back to a short timeout there.
    const hasIdle = typeof window.requestIdleCallback === 'function';
    const idleId = hasIdle
      ? window.requestIdleCallback(() => void start(), { timeout: 2000 })
      : window.setTimeout(() => void start(), 300);

    return () => {
      cancelled = true;
      initRef.current = null;
      if (hasIdle) window.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
      unsubscribe?.();
    };
  }, []);

  const fetchOrCreateProfile = async (authUser: User) => {
    try {
      const meta = authUser.user_metadata || {};
      const newProfile: UserProfile = {
        id: authUser.id,
        name: meta.full_name || authUser.email?.split('@')[0] || 'Student',
        email: authUser.email || '',
        phone: meta.phone || '',
        role: 'student',
      };

      // The database is the source of truth for role. Read it first so login never overwrites it.
      const { data: existing } = await (await getSupabase())
        .from('user_registrations')
        .select('role')
        .eq('id', authUser.id)
        .maybeSingle();

      if (existing?.role) {
        newProfile.role = existing.role as UserProfile['role'];
      } else {
        // First login: create the row as a student. Admins are promoted in SQL, never by the app.
        await (await getSupabase()).from('user_registrations').insert([
          {
            id: authUser.id,
            name: newProfile.name,
            email: newProfile.email,
            phone: newProfile.phone,
            role: 'student',
          },
        ]);
      }

      syncProfile(newProfile);
    } catch (err) {
      console.warn('Profile sync notice:', err);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<{ error?: string }> => {
    try {
      const cleanEmail = email.trim().toLowerCase();
      await ensureInit(); // the auth listener keeps user/session in sync from here on

      // 1. Authenticate with Supabase Auth
      const { data, error } = await (await getSupabase()).auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error) {
        return { error: error.message };
      }

      if (data.user) {
        await fetchOrCreateProfile(data.user);
      }
      return {};
    } catch (err: any) {
      return { error: err.message || 'Login failed. Please check credentials.' };
    }
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    phone?: string
  ): Promise<{ error?: string }> => {
    try {
      await ensureInit();
      const { data, error } = await (await getSupabase()).auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: name.trim(),
            phone: phone?.trim(),
          },
        },
      });

      if (error) {
        return { error: error.message };
      }

      const registeredUser = data.user;
      if (registeredUser) {
        const newProf: UserProfile = {
          id: registeredUser.id,
          name: name.trim(),
          email: email.trim(),
          phone: phone?.trim(),
          // Every sign-up is a student. Admins are promoted in the database only.
          role: 'student',
        };
        syncProfile(newProf);

        // Best effort: record in public.user_registrations
        try {
          await (await getSupabase()).from('user_registrations').insert([
            {
              id: registeredUser.id,
              name: newProf.name,
              email: newProf.email,
              phone: newProf.phone,
              role: newProf.role,
            },
          ]);
        } catch (e) {
          console.warn('Registration table note:', e);
        }

        // If email confirmation is enabled, notify user
        if (!data.session) {
          return { error: 'Account created! Please check your email to verify your address, then sign in.' };
        }
      }
      return {};
    } catch (err: any) {
      return { error: err.message || 'Registration failed.' };
    }
  };

  const logout = async () => {
    try {
      await ensureInit();
      await (await getSupabase()).auth.signOut();
    } catch (e) {
      console.warn('Logout error', e);
    }
    syncProfile(null);
    setUser(null);
    setSession(null);
  };

  // Role comes only from the database (user_registrations.role), never from the email address.
  const isAdmin = profile?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        session,
        loading,
        login,
        register,
        logout,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

