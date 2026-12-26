import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { AdminUser } from '../types';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient';
import { getLocalAdminRecord, hashPassword, saveLocalAdminRecord } from '../services/dataService';

interface AuthContextValue {
  adminUser: AdminUser | null;
  isLoading: boolean;
  isSupabaseMode: boolean;
  needsLocalSetup: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  setupLocalAdmin: (fullName: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [needsLocalSetup, setNeedsLocalSetup] = useState(false);

  const verifySupabaseAdmin = useCallback(async (userId: string, email: string) => {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('admin_profiles')
      .select('user_id, full_name, email, role, is_active')
      .eq('user_id', userId)
      .eq('is_active', true)
      .maybeSingle();

    if (error || !data) return null;

    return {
      id: String(data.user_id),
      email: String(data.email || email),
      fullName: String(data.full_name || 'Administrator'),
      role: data.role === 'super_admin' ? 'super_admin' : 'admin',
    } as AdminUser;
  }, []);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      if (isSupabaseConfigured && supabase) {
        try {
          const { data } = await supabase.auth.getSession();
          const user = data.session?.user;
          if (user) {
            const verified = await verifySupabaseAdmin(user.id, user.email || '');
            if (active) setAdminUser(verified);
          }
        } finally {
          if (active) setIsLoading(false);
        }

        const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
          if (!active) return;
          if (session?.user) {
            const verified = await verifySupabaseAdmin(session.user.id, session.user.email || '');
            setAdminUser(verified);
          } else {
            setAdminUser(null);
          }
        });

        return () => {
          active = false;
          sub.subscription.unsubscribe();
        };
      }

      // Preview mode when Supabase env vars are not yet connected:
      // Keep session strictly in JS memory; check if first-run local admin setup is needed.
      const localAdmin = getLocalAdminRecord();
      if (active) {
        setNeedsLocalSetup(!localAdmin);
        setIsLoading(false);
      }
      return undefined;
    }

    const cleanupPromise = bootstrap();
    return () => {
      active = false;
      void cleanupPromise;
    };
  }, [verifySupabaseAdmin]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const normalizedEmail = email.trim().toLowerCase();
      if (!normalizedEmail || !password) {
        throw new Error('Please enter both your email address and password.');
      }

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (error || !data.user) {
          throw new Error(error?.message || 'Invalid email or password.');
        }

        const verified = await verifySupabaseAdmin(data.user.id, data.user.email || normalizedEmail);
        if (!verified) {
          await supabase.auth.signOut();
          throw new Error('This account does not have administrator permissions.');
        }
        setAdminUser(verified);
        return;
      }

      const stored = getLocalAdminRecord();
      if (!stored) {
        throw new Error('No administrator account has been set up yet.');
      }
      if (stored.email.toLowerCase() !== normalizedEmail) {
        throw new Error('Invalid email or password.');
      }

      const { hashHex } = await hashPassword(password, stored.saltHex);
      if (hashHex !== stored.hashHex) {
        throw new Error('Invalid email or password.');
      }

      setAdminUser({
        id: 'local-admin',
        email: stored.email,
        fullName: stored.fullName,
        role: 'super_admin',
      });
    },
    [verifySupabaseAdmin]
  );

  const setupLocalAdmin = useCallback(async (fullName: string, email: string, password: string) => {
    if (isSupabaseConfigured) {
      throw new Error('Local setup is disabled when Supabase is configured.');
    }
    const existing = getLocalAdminRecord();
    if (existing) {
      throw new Error('An administrator account has already been created.');
    }
    if (!fullName.trim() || !email.trim() || password.length < 8) {
      throw new Error('Please enter your name, a valid email, and a password of at least 8 characters.');
    }

    const { hashHex, saltHex } = await hashPassword(password);
    const normalizedEmail = email.trim().toLowerCase();
    saveLocalAdminRecord({
      fullName: fullName.trim(),
      email: normalizedEmail,
      hashHex,
      saltHex,
    });
    setNeedsLocalSetup(false);
    setAdminUser({
      id: 'local-admin',
      email: normalizedEmail,
      fullName: fullName.trim(),
      role: 'super_admin',
    });
  }, []);

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setAdminUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        adminUser,
        isLoading,
        isSupabaseMode: isSupabaseConfigured,
        needsLocalSetup,
        signIn,
        setupLocalAdmin,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
