import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { AppUser } from '@/types';
import { authService } from '@/services/authService';
import { getToken, clearToken } from '@/lib/api';

/* ═══════════════════════════════════════════════════════════════
   AUTH CONTEXT — API-backed authentication
   JWT stored in sessionStorage via api.ts helpers.
   Falls back to DEMO_USERS when the API is unreachable (no backend).
   ═══════════════════════════════════════════════════════════════ */

/** Hardcoded demo users — used only when the API backend is unreachable */
const DEMO_USERS: Array<AppUser & { _pw: string }> = [
  { id: 'demo-admin-1',   email: 'kevin.ritter@alterahealth.com', displayName: 'Kevin Ritter',    role: 'admin',            personaId: null, isActive: true, createdAt: '2026-01-01T00:00:00Z', _pw: 'kevin1173' },
  { id: 'demo-cc-1',      email: 'demo@careintelligence.com',     displayName: 'Sarah Chen',      role: 'care_coordinator', personaId: null, isActive: true, createdAt: '2026-01-01T00:00:00Z', _pw: 'CareDemo2026!' },
  { id: 'demo-mgr-1',     email: 'manager@careintelligence.com',  displayName: 'Marcus Johnson',  role: 'manager',          personaId: null, isActive: true, createdAt: '2026-01-01T00:00:00Z', _pw: 'CareManager2026!' },
];

function isNetworkError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  // Matches real network failures AND "Request failed" (Vite dev server 404 = no backend)
  return /fetch|network|failed to fetch|err_connection|err_name_not_resolved|load failed|request failed/i.test(msg);
}

interface AuthContextType {
  user: AppUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

/* ═══════════════════════════════════════════════════════════════
   PROVIDER
   ═══════════════════════════════════════════════════════════════ */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session on mount by verifying existing JWT
  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      const token = getToken();
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const profile = await authService.verify();
        if (!cancelled) {
          setUser({
            id: profile.id,
            email: profile.email,
            displayName: profile.displayName,
            role: profile.role as AppUser['role'],
            personaId: profile.personaId ?? null,
            isActive: profile.isActive,
            createdAt: profile.createdAt ?? new Date().toISOString(),
          });
        }
      } catch {
        // Token invalid or expired — clear it
        clearToken();
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    restoreSession();
    return () => { cancelled = true; };
  }, []);

  /* ── Login ── */
  const login = useCallback(async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const result = await authService.login(email, password);
      // authService.login stores the JWT via setToken
      setUser({
        id: result.user.id,
        email: result.user.email,
        displayName: result.user.displayName,
        role: result.user.role as AppUser['role'],
        personaId: result.user.personaId ?? null,
        isActive: result.user.isActive,
        createdAt: result.user.createdAt ?? new Date().toISOString(),
      });
      return { success: true };
    } catch (err) {
      // Network error (no backend) — fall back to hardcoded demo users
      if (isNetworkError(err)) {
        const demo = DEMO_USERS.find(
          u => u.email.toLowerCase() === email.toLowerCase() && u._pw === password
        );
        if (demo) {
          const { _pw: _, ...appUser } = demo;
          setUser(appUser);
          return { success: true };
        }
        return { success: false, error: 'Invalid email or password.' };
      }
      const message = err instanceof Error ? err.message : 'Login failed. Please try again.';
      return { success: false, error: message };
    }
  }, []);

  /* ── Logout ── */
  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Even if API call fails, clear local state
      clearToken();
    }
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
