import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';

/* ═══════════════════════════════════════════════════════════════
   AUTH CONTEXT — Pure localStorage authentication (no backend)
   ═══════════════════════════════════════════════════════════════ */

export interface AuthUser {
  id: number;
  email: string;
  displayName: string;
  role: string;
}

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthActions {
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

type AuthContextType = AuthState & AuthActions;

const AuthContext = createContext<AuthContextType | null>(null);

/* ── Built-in credential store ── */
const LS_SESSION_KEY = 'ci-auth-session';

interface BuiltInCredential {
  email: string;
  password: string;
  user: AuthUser;
}

const BUILT_IN_CREDENTIALS: BuiltInCredential[] = [
  // Master admin
  {
    email: 'kevin.ritter@alterahealth.com',
    password: 'kevin1173',
    user: { id: 1, email: 'kevin.ritter@alterahealth.com', displayName: 'Kevin Ritter', role: 'admin' },
  },
  // Legacy admin (backwards compat)
  {
    email: 'admin@careintelligence.com',
    password: 'AdminCare2026!',
    user: { id: 2, email: 'admin@careintelligence.com', displayName: 'Platform Admin', role: 'admin' },
  },
  // Persona users
  {
    email: 'sarah.chen@careintelligence.com',
    password: 'quality2025',
    user: { id: 10, email: 'sarah.chen@careintelligence.com', displayName: 'Sarah Chen', role: 'user' },
  },
  {
    email: 'marcus.rivera@careintelligence.com',
    password: 'risk2025',
    user: { id: 11, email: 'marcus.rivera@careintelligence.com', displayName: 'Marcus Rivera', role: 'user' },
  },
  {
    email: 'patricia.okafor@careintelligence.com',
    password: 'exec2025',
    user: { id: 12, email: 'patricia.okafor@careintelligence.com', displayName: 'Dr. Patricia Okafor', role: 'user' },
  },
  {
    email: 'james.whitfield@careintelligence.com',
    password: 'finance2025',
    user: { id: 13, email: 'james.whitfield@careintelligence.com', displayName: 'James Whitfield', role: 'user' },
  },
  {
    email: 'priya.sharma@careintelligence.com',
    password: 'analytics2025',
    user: { id: 14, email: 'priya.sharma@careintelligence.com', displayName: 'Priya Sharma', role: 'user' },
  },
  {
    email: 'diana.reyes@careintelligence.com',
    password: 'care2025',
    user: { id: 15, email: 'diana.reyes@careintelligence.com', displayName: 'Diana Reyes', role: 'user' },
  },
];

function loadSession(): AuthUser | null {
  try {
    const stored = localStorage.getItem(LS_SESSION_KEY);
    if (stored) return JSON.parse(stored) as AuthUser;
  } catch { /* ignore corrupt data */ }
  return null;
}

function saveSession(user: AuthUser) {
  localStorage.setItem(LS_SESSION_KEY, JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem(LS_SESSION_KEY);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On mount, restore session from localStorage
  useEffect(() => {
    const saved = loadSession();
    if (saved) {
      setUser(saved);
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    // Simulate brief auth delay for UX
    await new Promise((r) => setTimeout(r, 300));

    const trimmedEmail = email.toLowerCase().trim();
    const match = BUILT_IN_CREDENTIALS.find(
      (c) => c.email.toLowerCase() === trimmedEmail && c.password === password
    );

    if (match) {
      setUser(match.user);
      saveSession(match.user);
      return { success: true };
    }

    return { success: false, error: 'Invalid email or password. Please try again.' };
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
