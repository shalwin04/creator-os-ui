// Shared types for Studio.ai mobile app

// Message types for chat
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  agent?: string;
}

// Insight card types for briefing
export interface InsightCard {
  id: string;
  type: 'revenue' | 'analytics' | 'task' | 'general';
  title: string;
  value: string;
  change?: number;
  description: string;
  agent: string;
}

// User and auth types
export interface User {
  id: string;
  email: string;
  name?: string;
  connections: Provider[];
}

export type Provider = 'youtube' | 'revenuecat' | 'notion' | 'drive';

// Agent types
export type AgentType = 'Simon' | 'Analyst' | 'Manager' | 'Librarian' | 'Producer';

// API response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface ChatResponse {
  id: string;
  role: 'assistant';
  content: string;
  agent?: AgentType;
  timestamp: string;
  conversationId?: string;
}

export interface BriefingResponse {
  cards: InsightCard[];
  tip: string;
  updatedAt: string;
}

// Connection status
export interface ConnectionStatus {
  provider: Provider;
  connected: boolean;
  lastSync?: Date;
  error?: string;
}
