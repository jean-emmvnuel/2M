import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { readStorage, removeStorage, STORAGE_KEYS, writeStorage } from '../services/storage';
import { INITIAL_USER } from '../data/mockData';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.AUTH, null);
    if (saved) return saved;
    // Default to logged-out on first visit? Let's provide seamless demo access
    // while keeping full Welcome / Login / Register / Forgot Password flows.
    return { isAuthenticated: false, user: null, accounts: [] };
  });

  const login = useCallback(async ({ email, password }) => {
    if (!email || !password) {
      throw new Error('Please enter both email and password.');
    }
    const existing = session.accounts?.find(
      (a) => a.email.toLowerCase() === email.trim().toLowerCase()
    );
    const user = existing
      ? {
          id: existing.id,
          fullName: existing.fullName,
          firstName: existing.fullName.split(' ')[0],
          email: existing.email,
          phone: existing.phone || INITIAL_USER.phone,
          country: existing.country || INITIAL_USER.country,
          memberSince: existing.memberSince || INITIAL_USER.memberSince,
        }
      : {
          ...INITIAL_USER,
          email: email.trim().toLowerCase(),
        };

    const next = {
      isAuthenticated: true,
      user,
      accounts: session.accounts || [],
      lastLoginAt: new Date().toISOString(),
    };
    setSession(next);
    writeStorage(STORAGE_KEYS.AUTH, next);
    return user;
  }, [session.accounts]);

  const register = useCallback(async ({ fullName, email, password }) => {
    if (!fullName || !email || !password) {
      throw new Error('All fields are required.');
    }
    const normalizedEmail = email.trim().toLowerCase();
    const user = {
      id: `usr_${Date.now().toString(36)}`,
      fullName: fullName.trim(),
      firstName: fullName.trim().split(' ')[0],
      email: normalizedEmail,
      phone: '',
      country: 'Côte d’Ivoire',
      memberSince: new Date().toISOString(),
    };
    const nextAccounts = [
      ...(session.accounts || []).filter((a) => a.email !== normalizedEmail),
      user,
    ];
    const next = {
      isAuthenticated: true,
      user,
      accounts: nextAccounts,
      lastLoginAt: new Date().toISOString(),
    };
    setSession(next);
    writeStorage(STORAGE_KEYS.AUTH, next);
    return user;
  }, [session.accounts]);

  const enterDemo = useCallback(() => {
    const next = {
      isAuthenticated: true,
      user: INITIAL_USER,
      accounts: session.accounts || [],
      lastLoginAt: new Date().toISOString(),
    };
    setSession(next);
    writeStorage(STORAGE_KEYS.AUTH, next);
    return INITIAL_USER;
  }, [session.accounts]);

  const updateAuthUser = useCallback((patch) => {
    setSession((prev) => {
      if (!prev.user) return prev;
      const updatedUser = {
        ...prev.user,
        ...patch,
        firstName: (patch.fullName || prev.user.fullName || 'User').split(' ')[0],
      };
      const next = { ...prev, user: updatedUser };
      writeStorage(STORAGE_KEYS.AUTH, next);
      return next;
    });
  }, []);

  const logout = useCallback(() => {
    setSession((prev) => {
      const next = {
        isAuthenticated: false,
        user: null,
        accounts: prev.accounts || [],
      };
      writeStorage(STORAGE_KEYS.AUTH, next);
      return next;
    });
  }, []);

  const clearAuth = useCallback(() => {
    removeStorage(STORAGE_KEYS.AUTH);
    setSession({ isAuthenticated: false, user: null, accounts: [] });
  }, []);

  const value = useMemo(
    () => ({
      isAuthenticated: Boolean(session?.isAuthenticated),
      user: session?.user || null,
      login,
      register,
      enterDemo,
      updateAuthUser,
      logout,
      clearAuth,
    }),
    [session, login, register, enterDemo, updateAuthUser, logout, clearAuth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
