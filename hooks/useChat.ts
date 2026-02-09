import { useState, useCallback } from 'react';
import { apiClient, ChatResponse } from '@/services/api';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  agent?: string;
}

interface UseChatOptions {
  initialMessages?: Message[];
  onError?: (error: Error) => void;
}

interface UseChatReturn {
  messages: Message[];
  isLoading: boolean;
  error: Error | null;
  sendMessage: (content: string) => Promise<void>;
  clearMessages: () => void;
}

export function useChat(options: UseChatOptions = {}): UseChatReturn {
  const { initialMessages = [], onError } = options;

  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [conversationId, setConversationId] = useState<string | undefined>();

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim()) return;

      const userMessage: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: content.trim(),
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);
      setError(null);

      try {
        const response: ChatResponse = await apiClient.sendMessage({
          message: content.trim(),
          conversationId,
        });

        const assistantMessage: Message = {
          id: response.id,
          role: 'assistant',
          content: response.content,
          timestamp: new Date(response.timestamp),
          agent: response.agent,
        };

        setMessages((prev) => [...prev, assistantMessage]);

        // Store conversation ID for continuity
        if (!conversationId) {
          setConversationId(response.id);
        }
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Failed to send message');
        setError(error);
        onError?.(error);

        // For demo/offline mode, provide mock response
        const mockResponse: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: getMockResponse(content),
          timestamp: new Date(),
          agent: 'Simon',
        };
        setMessages((prev) => [...prev, mockResponse]);
      } finally {
        setIsLoading(false);
      }
    },
    [conversationId, onError]
  );

  const clearMessages = useCallback(() => {
    setMessages(initialMessages);
    setConversationId(undefined);
    setError(null);
  }, [initialMessages]);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearMessages,
  };
}

// Mock responses for offline/demo mode
function getMockResponse(input: string): string {
  const lowerInput = input.toLowerCase();

  if (lowerInput.includes('revenue') || lowerInput.includes('money') || lowerInput.includes('income')) {
    return "I've checked with the Manager agent. Your MRR is $4,200, down 15% from last month. The main driver is increased churn. Would you like me to dig deeper into why subscribers are leaving?";
  }

  if (lowerInput.includes('video') || lowerInput.includes('views') || lowerInput.includes('retention')) {
    return "The Analyst reports your recent videos have 42% average retention, down from 52% last month. Views are stable though. This suggests content quality may need attention, not distribution.";
  }

  if (lowerInput.includes('task') || lowerInput.includes('todo') || lowerInput.includes('schedule')) {
    return "According to the Producer, you have 7 pending tasks: 3 are overdue and 4 are due this week. Your most urgent is 'Edit Q1 recap video' due tomorrow. Want me to help prioritize?";
  }

  if (lowerInput.includes('file') || lowerInput.includes('footage') || lowerInput.includes('find')) {
    return "I've asked the Librarian to search your Drive. Found 3 potential matches from last month. Would you like me to show you the file links?";
  }

  return "I understand. Let me coordinate with my agents to gather relevant insights. Is there a specific aspect of your creator business you'd like me to focus on?";
}
