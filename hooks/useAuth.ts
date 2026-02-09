import { useState, useEffect, useCallback } from 'react';
import { authService, Provider, User, AuthState } from '@/services/auth';

interface UseAuthReturn {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: User | null;
  connectProvider: (provider: Provider) => Promise<boolean>;
  disconnectProvider: (provider: Provider) => Promise<boolean>;
  isConnected: (provider: Provider) => boolean;
  signOut: () => Promise<void>;
}

export function useAuth(): UseAuthReturn {
  const [isLoading, setIsLoading] = useState(true);
  const [authState, setAuthState] = useState<AuthState>({
    token: null,
    user: null,
    isAuthenticated: false,
  });

  useEffect(() => {
    const initialize = async () => {
      setIsLoading(true);
      const state = await authService.initialize();
      setAuthState(state);
      setIsLoading(false);
    };

    initialize();
  }, []);

  const connectProvider = useCallback(async (provider: Provider): Promise<boolean> => {
    const success = await authService.connectProvider(provider);
    if (success) {
      // Refresh auth state
      const state = await authService.initialize();
      setAuthState(state);
    }
    return success;
  }, []);

  const disconnectProvider = useCallback(async (provider: Provider): Promise<boolean> => {
    const success = await authService.disconnectProvider(provider);
    if (success) {
      // Refresh auth state
      const state = await authService.initialize();
      setAuthState(state);
    }
    return success;
  }, []);

  const isConnected = useCallback((provider: Provider): boolean => {
    return authService.isConnected(provider);
  }, []);

  const signOut = useCallback(async () => {
    await authService.signOut();
    setAuthState({
      token: null,
      user: null,
      isAuthenticated: false,
    });
  }, []);

  return {
    isAuthenticated: authState.isAuthenticated,
    isLoading,
    user: authState.user,
    connectProvider,
    disconnectProvider,
    isConnected,
    signOut,
  };
}
