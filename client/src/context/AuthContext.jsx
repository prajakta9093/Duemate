/**
 * AuthContext.jsx – Full authentication, profile, and theme-sync state management.
 */
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authService } from '../services/authService';
import { setUnauthorizedHandler } from '../services/api';
import { useTheme } from './ThemeContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();
  const { applyServerTheme, registerThemeSync, theme } = useTheme();

  // Check active session cookie on initial app mount
  const refreshUser = useCallback(async () => {
    try {
      const currentUser = await authService.getMe();
      setUser(currentUser);
      if (currentUser?.theme) {
        applyServerTheme(currentUser.theme);
      }
      return currentUser;
    } catch {
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [applyServerTheme]);

  useEffect(() => {
    let active = true;
    authService
      .getMe()
      .then((currentUser) => {
        if (!active) return;
        setUser(currentUser);
        if (currentUser?.theme) {
          applyServerTheme(currentUser.theme);
        }
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applyServerTheme]);

  // Clear local auth state if any authenticated API call returns 401
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      queryClient.clear();
    });
    return () => setUnauthorizedHandler(null);
  }, [queryClient]);

  // Persist theme changes to the logged-in user's account
  useEffect(() => {
    if (!user) {
      registerThemeSync(null);
      return undefined;
    }

    registerThemeSync(async (nextTheme) => {
      try {
        const updated = await authService.updateProfile({ theme: nextTheme });
        setUser(updated);
      } catch {
        // Local theme still updates; ignore transient network error
      }
    });

    return () => registerThemeSync(null);
  }, [user, registerThemeSync]);

  const register = useCallback(
    async ({ name, email, password, timezone }) => {
      const createdUser = await authService.register({
        name,
        email,
        password,
        timezone,
        theme,
      });
      setUser(createdUser);
      if (createdUser?.theme) {
        applyServerTheme(createdUser.theme);
      }
      return createdUser;
    },
    [applyServerTheme, theme],
  );

  const login = useCallback(
    async ({ email, password }) => {
      const loggedInUser = await authService.login({ email, password });
      setUser(loggedInUser);
      if (loggedInUser?.theme) {
        applyServerTheme(loggedInUser.theme);
      }
      return loggedInUser;
    },
    [applyServerTheme],
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      queryClient.clear();
    }
  }, [queryClient]);

  const updateProfile = useCallback(
    async (updates) => {
      const updatedUser = await authService.updateProfile(updates);
      setUser(updatedUser);
      if (updatedUser?.theme) {
        applyServerTheme(updatedUser.theme);
      }
      return updatedUser;
    },
    [applyServerTheme],
  );

  const uploadAvatar = useCallback(async (file) => {
    const updatedUser = await authService.uploadAvatar(file);
    setUser(updatedUser);
    return updatedUser;
  }, []);

  const deleteAvatar = useCallback(async () => {
    const updatedUser = await authService.deleteAvatar();
    setUser(updatedUser);
    return updatedUser;
  }, []);

  const changePassword = useCallback(async (payload) => {
    return authService.changePassword(payload);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        isLoading,
        isAuth: !!user,
        register,
        login,
        logout,
        refreshUser,
        updateProfile,
        updateUser: updateProfile,
        uploadAvatar,
        deleteAvatar,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
