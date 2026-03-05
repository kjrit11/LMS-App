import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { AppUser, UserRole } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   AUTH CONTEXT — localStorage-persisted user management
   ═══════════════════════════════════════════════════════════════ */

const LS_KEY_USERS = 'ci-app-users';
const LS_KEY_SESSION = 'ci-current-user';

/* ── Default admin seed ── */
const DEFAULT_ADMIN: AppUser = {
  id: 'admin-1',
  email: 'kevin.ritter@alterahealth.com',
  password: 'kevin1173',
  displayName: 'Kevin Ritter',
  role: 'admin',
  personaId: null,
  createdAt: new Date().toISOString(),
};

/* ── localStorage helpers ── */
function loadUsers(): AppUser[] {
  try {
    const stored = localStorage.getItem(LS_KEY_USERS);
    if (stored) {
      const parsed = JSON.parse(stored) as AppUser[];
      if (parsed.length > 0) return parsed;
    }
  } catch { /* ignore corrupt data */ }
  // First launch — seed with default admin
  const seed = [DEFAULT_ADMIN];
  localStorage.setItem(LS_KEY_USERS, JSON.stringify(seed));
  return seed;
}

function saveUsers(users: AppUser[]) {
  localStorage.setItem(LS_KEY_USERS, JSON.stringify(users));
}

/* ── Context shape ── */
interface AuthState {
  user: AppUser | null;
  users: AppUser[];
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthActions {
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  addUser: (user: Omit<AppUser, 'id' | 'createdAt'>) => void;
  editUser: (userId: string, updates: Partial<Omit<AppUser, 'id' | 'createdAt'>>) => void;
  deleteUser: (userId: string) => void;
  saveAllUsers: () => void;
}

type AuthContextType = AuthState & AuthActions;

const AuthContext = createContext<AuthContextType | null>(null);

/* ═══════════════════════════════════════════════════════════════
   PROVIDER
   ═══════════════════════════════════════════════════════════════ */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<AppUser[]>(loadUsers);
  const [user, setUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LS_KEY_SESSION);
      if (stored) {
        const sessionUser = JSON.parse(stored) as AppUser;
        // Verify user still exists in users list
        const currentUsers = loadUsers();
        if (currentUsers.find((u) => u.id === sessionUser.id)) {
          setUser(sessionUser);
        } else {
          localStorage.removeItem(LS_KEY_SESSION);
        }
      }
    } catch { /* ignore */ }
    setIsLoading(false);
  }, []);

  /* ── Login ── */
  const login = useCallback(async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    // Brief delay for UX
    await new Promise((r) => setTimeout(r, 300));

    const trimmedEmail = email.toLowerCase().trim();
    const match = users.find(
      (u) => u.email.toLowerCase() === trimmedEmail && u.password === password
    );

    if (match) {
      setUser(match);
      localStorage.setItem(LS_KEY_SESSION, JSON.stringify(match));
      return { success: true };
    }

    return { success: false, error: 'Invalid email or password. Please try again.' };
  }, [users]);

  /* ── Logout ── */
  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(LS_KEY_SESSION);
  }, []);

  /* ── Add user (admin only) ── */
  const addUser = useCallback((newUserData: Omit<AppUser, 'id' | 'createdAt'>) => {
    if (user?.role !== 'admin') return;
    const newUser: AppUser = {
      ...newUserData,
      id: `user-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setUsers((prev) => {
      const updated = [...prev, newUser];
      saveUsers(updated);
      return updated;
    });
  }, [user]);

  /* ── Edit user (admin only) ── */
  const editUser = useCallback((userId: string, updates: Partial<Omit<AppUser, 'id' | 'createdAt'>>) => {
    if (user?.role !== 'admin') return;
    setUsers((prev) => {
      const updated = prev.map((u) => u.id === userId ? { ...u, ...updates } : u);
      saveUsers(updated);
      // If editing self, update current user
      if (userId === user?.id) {
        const updatedSelf = updated.find((u) => u.id === userId);
        if (updatedSelf) {
          setUser(updatedSelf);
          localStorage.setItem(LS_KEY_SESSION, JSON.stringify(updatedSelf));
        }
      }
      return updated;
    });
  }, [user]);

  /* ── Delete user (admin only, cannot delete self) ── */
  const deleteUser = useCallback((userId: string) => {
    if (user?.role !== 'admin') return;
    if (userId === user.id) return;
    setUsers((prev) => {
      const updated = prev.filter((u) => u.id !== userId);
      saveUsers(updated);
      return updated;
    });
  }, [user]);

  /* ── Explicit save (for Save button visual confirmation) ── */
  const saveAllUsers = useCallback(() => {
    // Use state updater to guarantee we always persist the latest state,
    // avoiding stale closure issues when called immediately after add/edit/delete.
    setUsers((current) => {
      saveUsers(current);
      return current;
    });
  }, []);

  const value: AuthContextType = {
    user,
    users,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    addUser,
    editUser,
    deleteUser,
    saveAllUsers,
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
