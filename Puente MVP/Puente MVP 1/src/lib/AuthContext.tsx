import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { isOffline, checkConnection } from './supabase';

interface User {
  id: string;
  email: string;
  name: string;
  initials: string;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string, name: string) => Promise<{ error?: string }>;
  signOut: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

const AUTH_KEY = 'puente_auth_user';

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(AUTH_KEY);
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem(AUTH_KEY);
      }
    }
    setLoading(false);
  }, []);

  const persist = (u: User) => {
    localStorage.setItem(AUTH_KEY, JSON.stringify(u));
    setUser(u);
  };

  const signIn = async (email: string, password: string): Promise<{ error?: string }> => {
    if (!email || !password) return { error: 'Please fill in all fields.' };

    await checkConnection();

    if (isOffline()) {
      // Demo mode: accept any credentials with basic validation
      const usersRaw = localStorage.getItem('puente_users');
      const users: Array<{ email: string; password: string; name: string }> = usersRaw ? JSON.parse(usersRaw) : [];
      const found = users.find((u) => u.email === email.toLowerCase());
      if (!found) return { error: 'No account found with this email. Sign up first.' };
      if (found.password !== password) return { error: 'Incorrect password.' };
      persist({ id: crypto.randomUUID(), email: found.email, name: found.name, initials: getInitials(found.name) });
      return {};
    }

    // Supabase auth
    try {
      const { createClient } = await import('@supabase/supabase-js');
      const client = createClient(
        import.meta.env.VITE_SUPABASE_URL,
        import.meta.env.VITE_SUPABASE_ANON_KEY
      );
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error) return { error: error.message };
      if (data.user) {
        const name = data.user.user_metadata?.name || email.split('@')[0];
        persist({ id: data.user.id, email: data.user.email!, name, initials: getInitials(name) });
      }
      return {};
    } catch {
      return { error: 'Unable to connect. Try again later.' };
    }
  };

  const signUp = async (email: string, password: string, name: string): Promise<{ error?: string }> => {
    if (!email || !password || !name) return { error: 'Please fill in all fields.' };
    if (password.length < 6) return { error: 'Password must be at least 6 characters.' };

    await checkConnection();

    if (isOffline()) {
      const usersRaw = localStorage.getItem('puente_users');
      const users: Array<{ email: string; password: string; name: string }> = usersRaw ? JSON.parse(usersRaw) : [];
      if (users.find((u) => u.email === email.toLowerCase())) {
        return { error: 'An account with this email already exists.' };
      }
      users.push({ email: email.toLowerCase(), password, name });
      localStorage.setItem('puente_users', JSON.stringify(users));
      persist({ id: crypto.randomUUID(), email: email.toLowerCase(), name, initials: getInitials(name) });
      return {};
    }

    try {
      const { createClient } = await import('@supabase/supabase-js');
      const client = createClient(
        import.meta.env.VITE_SUPABASE_URL,
        import.meta.env.VITE_SUPABASE_ANON_KEY
      );
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: { data: { name } },
      });
      if (error) return { error: error.message };
      if (data.user) {
        persist({ id: data.user.id, email: data.user.email!, name, initials: getInitials(name) });
      }
      return {};
    } catch {
      return { error: 'Unable to connect. Try again later.' };
    }
  };

  const signOut = () => {
    localStorage.removeItem(AUTH_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
