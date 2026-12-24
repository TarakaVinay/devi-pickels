import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import type { UserAccount, UserRole } from '../types';

export interface RegisterData {
  email: string;
  password: string;
  full_name?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

export interface AuthContextType {
  user: UserAccount | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isCustomer: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  adminLogin: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = 'devi_auth_token';
const USER_KEY = 'devi_auth_user';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem(TOKEN_KEY) || null;
  });

  const [user, setUser] = useState<UserAccount | null>(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState<boolean>(true);

  // Synchronize state with Storage & Admin Session
  const saveAuthSession = (jwtToken: string, userAccount: UserAccount) => {
    setToken(jwtToken);
    setUser(userAccount);
    localStorage.setItem(TOKEN_KEY, jwtToken);
    localStorage.setItem(USER_KEY, JSON.stringify(userAccount));

    if (userAccount.role === 'admin') {
      sessionStorage.setItem(
        'devi_admin_session',
        JSON.stringify({ email: userAccount.email, token: jwtToken })
      );
    }
  };

  const clearAuthSession = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem('devi_admin_session');
  };

  // Validate JWT on mount by calling /api/auth/me
  const refreshUser = useCallback(async () => {
    const currentToken = localStorage.getItem(TOKEN_KEY);
    if (!currentToken) {
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/me', {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${currentToken}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
          localStorage.setItem(USER_KEY, JSON.stringify(data.user));
          if (data.user.role === 'admin') {
            sessionStorage.setItem(
              'devi_admin_session',
              JSON.stringify({ email: data.user.email, token: currentToken })
            );
          }
        }
      } else if (res.status === 401 || res.status === 403) {
        // Token has expired or is invalid
        clearAuthSession();
      }
    } catch (e) {
      console.warn('Network notice: could not verify JWT token against server:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Customer / User Login
  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success && data.token) {
        saveAuthSession(data.token, data.user);
        return { success: true };
      }

      return { success: false, error: data.error || 'Invalid credentials' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Login failed' };
    }
  };

  // Admin Login
  const adminLogin = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success && data.token) {
        saveAuthSession(data.token, data.user);
        return { success: true };
      }

      return { success: false, error: data.error || 'Invalid admin credentials' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Admin login failed' };
    }
  };

  // Customer Register
  const register = async (data: RegisterData): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const resData = await res.json().catch(() => ({}));

      if (res.ok && resData.success) {
        if (resData.token && resData.user) {
          saveAuthSession(resData.token, resData.user);
        }
        return { success: true };
      }

      return { success: false, error: resData.error || 'Registration failed' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Registration failed' };
    }
  };

  // Logout
  const logout = () => {
    try {
      fetch('/api/admin/logout', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }).catch(() => {});
    } catch {}

    clearAuthSession();
  };

  const isAuthenticated = Boolean(user && token);
  const isAdmin = Boolean(user && user.role === 'admin');
  const isCustomer = Boolean(user && user.role === 'customer');

  const value: AuthContextType = {
    user,
    token,
    loading,
    isAuthenticated,
    isAdmin,
    isCustomer,
    login,
    adminLogin,
    register,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
