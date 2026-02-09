import { Platform } from 'react-native';

// API Configuration
// iOS Simulator can use localhost, Android Emulator needs 10.0.2.2
const getDefaultUrl = () => {
  if (__DEV__) {
    return Platform.OS === 'android'
      ? 'http://10.0.2.2:3000'
      : 'http://localhost:3000';
  }
  return 'https://api.studio.ai'; // Production URL
};

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || getDefaultUrl();

console.log('[API] Base URL:', API_BASE_URL);

interface ChatRequest {
  message: string;
  conversationId?: string;
}

interface ChatResponse {
  id: string;
  role: 'assistant';
  content: string;
  agent?: string;
  timestamp: string;
  conversationId?: string;
}

interface BriefingCard {
  id: string;
  type: 'revenue' | 'analytics' | 'task' | 'general';
  title: string;
  value: string;
  change?: number;
  description: string;
  agent: string;
}

interface BriefingResponse {
  cards: BriefingCard[];
  tip: string;
  updatedAt?: string;
}

class ApiClient {
  private baseUrl: string;
  private authToken: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  setAuthToken(token: string | null) {
    this.authToken = token;
  }

  getBaseUrl(): string {
    return this.baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    console.log(`[API] ${options.method || 'GET'} ${url}`);

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(this.authToken && { Authorization: `Bearer ${this.authToken}` }),
      ...options.headers,
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        console.error(`[API] Error ${response.status}:`, error);
        throw new Error(error.message || `HTTP ${response.status}`);
      }

      const data = await response.json();
      console.log('[API] Response received');
      return data;
    } catch (error) {
      console.error('[API] Request failed:', error);
      throw error;
    }
  }

  // Chat endpoint - sends message to LangGraph backend
  async sendMessage(request: ChatRequest): Promise<ChatResponse> {
    return this.request<ChatResponse>('/api/chat', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Get daily briefing cards
  async getBriefing(): Promise<BriefingResponse> {
    return this.request<BriefingResponse>('/api/briefing');
  }

  // Refresh briefing data
  async refreshBriefing(): Promise<BriefingResponse> {
    return this.request<BriefingResponse>('/api/briefing/refresh');
  }

  // Health check
  async healthCheck(): Promise<{ status: string }> {
    return this.request<{ status: string }>('/api/health');
  }

  // Check if API is reachable
  async isReachable(): Promise<boolean> {
    try {
      await this.healthCheck();
      return true;
    } catch {
      return false;
    }
  }
}

export const apiClient = new ApiClient(API_BASE_URL);

export type { ChatRequest, ChatResponse, BriefingCard, BriefingResponse };
