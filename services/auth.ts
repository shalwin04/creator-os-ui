import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';
const AUTH_TOKEN_KEY = '@studio_ai_token';
const USER_KEY = '@studio_ai_user';

export type Provider = 'youtube' | 'revenuecat' | 'notion' | 'drive';

interface User {
  id: string;
  email: string;
  name?: string;
  connections: Provider[];
}

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
}

class AuthService {
  private token: string | null = null;
  private user: User | null = null;

  async initialize(): Promise<AuthState> {
    try {
      const [token, userJson] = await Promise.all([
        AsyncStorage.getItem(AUTH_TOKEN_KEY),
        AsyncStorage.getItem(USER_KEY),
      ]);

      this.token = token;
      this.user = userJson ? JSON.parse(userJson) : null;

      return {
        token: this.token,
        user: this.user,
        isAuthenticated: !!this.token,
      };
    } catch (error) {
      console.error('Failed to initialize auth:', error);
      return { token: null, user: null, isAuthenticated: false };
    }
  }

  async connectProvider(provider: Provider): Promise<boolean> {
    try {
      // Create the OAuth URL
      const redirectUrl = Linking.createURL('auth/callback');
      const authUrl = `${API_BASE_URL}/auth/${provider}?redirect_uri=${encodeURIComponent(redirectUrl)}`;

      // Open browser for OAuth
      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUrl);

      if (result.type === 'success' && result.url) {
        // Parse the callback URL for tokens/status
        const url = new URL(result.url);
        const success = url.searchParams.get('success') === 'true';

        if (success) {
          // Update user's connections
          if (this.user) {
            this.user.connections = [...new Set([...this.user.connections, provider])];
            await AsyncStorage.setItem(USER_KEY, JSON.stringify(this.user));
          }
          return true;
        }
      }

      return false;
    } catch (error) {
      console.error(`Failed to connect ${provider}:`, error);
      return false;
    }
  }

  async disconnectProvider(provider: Provider): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/${provider}/disconnect`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(this.token && { Authorization: `Bearer ${this.token}` }),
        },
      });

      if (response.ok && this.user) {
        this.user.connections = this.user.connections.filter((p) => p !== provider);
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(this.user));
        return true;
      }

      return false;
    } catch (error) {
      console.error(`Failed to disconnect ${provider}:`, error);
      return false;
    }
  }

  async signOut(): Promise<void> {
    this.token = null;
    this.user = null;
    await Promise.all([
      AsyncStorage.removeItem(AUTH_TOKEN_KEY),
      AsyncStorage.removeItem(USER_KEY),
    ]);
  }

  getToken(): string | null {
    return this.token;
  }

  getUser(): User | null {
    return this.user;
  }

  isConnected(provider: Provider): boolean {
    return this.user?.connections.includes(provider) ?? false;
  }
}

export const authService = new AuthService();

export type { User, AuthState };
