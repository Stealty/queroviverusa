'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/browser';
import { signOutAction } from '@/app/auth/actions';
import type { AgentProfile } from '@/types';

interface AuthContextType {
  user: User | null;
  profile: AgentProfile | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AgentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = useMemo(() => createClient(), []);
  // Avoid refetching the profile on token refresh (same user → skip).
  const loadedForUserId = useRef<string | null>(null);

  const fetchProfile = useCallback(
    async (userId: string): Promise<AgentProfile | null> => {
      try {
        const { data, error } = await supabase
          .from('agents')
          .select('*')
          .eq('auth_user_id', userId)
          .maybeSingle();
        if (error) {
          console.error('AuthProvider: profile fetch error', error);
          return null;
        }
        return (data as AgentProfile | null) ?? null;
      } catch (err) {
        console.error('AuthProvider: profile fetch threw', err);
        return null;
      }
    },
    [supabase]
  );

  useEffect(() => {
    let cancelled = false;

    // getSession() reads from local storage — no network — so loading
    // always resolves quickly even if the network/Supabase is down.
    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (cancelled) return;
        const u = data.session?.user ?? null;
        setUser(u);
        if (u) {
          loadedForUserId.current = u.id;
          const p = await fetchProfile(u.id);
          if (!cancelled) setProfile(p);
        }
      })
      .catch((err) => console.error('AuthProvider: getSession error', err))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null;
      setUser(u);

      if (!u) {
        loadedForUserId.current = null;
        setProfile(null);
        return;
      }

      // Skip refetch for token refreshes (same user).
      if (u.id === loadedForUserId.current) return;

      loadedForUserId.current = u.id;
      void fetchProfile(u.id).then((p) => {
        if (!cancelled) setProfile(p);
      });
    });

    return () => {
      cancelled = true;
      listener.subscription.unsubscribe();
    };
  }, [supabase, fetchProfile]);

  const signOut = useCallback(async () => {
    // Use the Server Action so the cookies are cleared via Set-Cookie on
    // the server response — the canonical, race-free pattern.
    // We also clear the browser session synchronously so the UI updates
    // immediately, and we navigate hard so any stale RSC payload is dropped.
    try {
      await supabase.auth.signOut({ scope: 'local' });
    } catch (err) {
      console.error('AuthProvider: local signOut error', err);
    }
    try {
      await signOutAction();
    } catch {
      // signOutAction redirects, which throws a NEXT_REDIRECT — expected.
    }
    // Fallback navigation in case the redirect didn't kick in.
    window.location.href = '/auth/login';
  }, [supabase]);

  const value = useMemo(
    () => ({ user, profile, loading, signOut }),
    [user, profile, loading, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
