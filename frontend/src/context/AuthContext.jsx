import { createContext, useContext, useEffect, useLayoutEffect, useState, useCallback } from 'react';
import api from '../lib/api';

const AuthContext = createContext(null);

function getSystemTheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function resolveThemeMode(mode) {
  return mode === 'system' ? getSystemTheme() : mode;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('cp_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(false);
  const [theme, setThemeState] = useState(() => localStorage.getItem('cp_theme') || 'system');
  const [resolvedTheme, setResolvedTheme] = useState(() => resolveThemeMode(localStorage.getItem('cp_theme') || 'system'));
  const [accent, setAccentState] = useState(() => localStorage.getItem('cp_accent') || 'indigo');

  useLayoutEffect(() => {
    const mode = resolveThemeMode(theme);
    setResolvedTheme(mode);
    document.body.dataset.theme = mode;
    document.documentElement.style.colorScheme = mode;
    localStorage.setItem('cp_theme', theme);
  }, [theme]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (theme === 'system') {
        const mode = getSystemTheme();
        setResolvedTheme(mode);
        document.body.dataset.theme = mode;
        document.documentElement.style.colorScheme = mode;
      }
    };

    media.addEventListener?.('change', handleChange);
    return () => media.removeEventListener?.('change', handleChange);
  }, [theme]);

  useEffect(() => {
    document.body.dataset.accent = accent;
    localStorage.setItem('cp_accent', accent);
  }, [accent]);

  useEffect(() => {
    if (user?.settings?.theme) {
      setThemeState(user.settings.theme);
    }
    if (user?.settings?.accent) {
      setAccentState(user.settings.accent);
    }
  }, [user]);

  const persist = (token, user) => {
    const nextTheme = user?.settings?.theme || theme || 'system';
    const nextAccent = user?.settings?.accent || accent || 'indigo';
    setThemeState(nextTheme);
    setAccentState(nextAccent);
    localStorage.setItem('cp_token', token);
    localStorage.setItem('cp_theme', nextTheme);
    localStorage.setItem('cp_accent', nextAccent);
    localStorage.setItem('cp_user', JSON.stringify(user));
    setUser(user);
  };

  const setTheme = useCallback((nextTheme) => {
    setThemeState(nextTheme);
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, settings: { ...(prev.settings || {}), theme: nextTheme } };
      localStorage.setItem('cp_user', JSON.stringify(next));
      return next;
    });
  }, []);

  const setAccent = useCallback((nextAccent) => {
    setAccentState(nextAccent);
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, settings: { ...(prev.settings || {}), accent: nextAccent } };
      localStorage.setItem('cp_user', JSON.stringify(next));
      return next;
    });
  }, []);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      persist(data.token, data.user);
      return data.user;
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (name, email, password) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', { name, email, password });
      persist(data.token, data.user);
      return data.user;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('cp_token');
    localStorage.removeItem('cp_user');
    localStorage.removeItem('cp_theme');
    localStorage.removeItem('cp_accent');
    setUser(null);
  }, []);

  const updateUser = useCallback((partial) => {
    setUser((prev) => {
      const next = {
        ...(prev || {}),
        ...partial,
        settings: {
          ...((prev?.settings) || {}),
          ...((partial?.settings) || {}),
        },
      };
      localStorage.setItem('cp_user', JSON.stringify(next));
      if (next?.settings?.theme) {
        setThemeState(next.settings.theme);
      }
      if (next?.settings?.accent) {
        setAccentState(next.settings.accent);
      }
      return next;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, theme, resolvedTheme, setTheme, accent, setAccent, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
