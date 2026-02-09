import {
  StyleSheet,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useState, useRef, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';

import { Text, View } from '@/components/Themed';
import { ChatBubble } from '@/components/ChatBubble';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { apiClient } from '@/services/api';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  agent?: string;
}

const initialMessages: Message[] = [
  {
    id: '1',
    role: 'assistant',
    content: "Hi, I'm Simon. I coordinate your creator business. Ask me anything about your revenue, content, or tasks.",
    timestamp: new Date(),
    agent: 'Simon',
  },
];

export default function ChatScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const flatListRef = useRef<FlatList>(null);
  const [conversationId, setConversationId] = useState<string | undefined>();

  // Check API connection on mount
  useEffect(() => {
    const checkConnection = async () => {
      const reachable = await apiClient.isReachable();
      setIsConnected(reachable);
      console.log('[Chat] API reachable:', reachable);
    };
    checkConnection();
  }, []);

  const sendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputText.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const messageText = inputText.trim();
    setInputText('');
    setIsLoading(true);

    try {
      // Try real API first
      const response = await apiClient.sendMessage({
        message: messageText,
        conversationId,
      });

      const assistantMessage: Message = {
        id: response.id,
        role: 'assistant',
        content: response.content,
        timestamp: new Date(response.timestamp),
        agent: response.agent || 'Simon',
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Store conversation ID for continuity
      if (response.conversationId) {
        setConversationId(response.conversationId);
      }

      setIsConnected(true);
    } catch (error) {
      console.error('[Chat] API error, using mock:', error);
      setIsConnected(false);

      // Fallback to mock response
      const mockResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: getMockResponse(messageText),
        timestamp: new Date(),
        agent: 'Simon (Offline)',
      };
      setMessages((prev) => [...prev, mockResponse]);
    } finally {
      setIsLoading(false);
    }
  };

  const getMockResponse = (input: string): string => {
    const lowerInput = input.toLowerCase();
    if (lowerInput.includes('revenue') || lowerInput.includes('money') || lowerInput.includes('income')) {
      return "I'm currently offline, but I can tell you that tracking your MRR and churn rate is crucial. Connect to the server to get real-time revenue insights from the Manager agent.";
    }
    if (lowerInput.includes('video') || lowerInput.includes('views') || lowerInput.includes('retention')) {
      return "I'm offline right now. Once connected, I can pull your YouTube analytics including retention rates and viewer demographics from the Analyst agent.";
    }
    if (lowerInput.includes('task') || lowerInput.includes('todo') || lowerInput.includes('schedule')) {
      return "I'm in offline mode. When the server is running, I can check your Notion tasks and help you prioritize through the Producer agent.";
    }
    return "I'm currently offline. Please make sure the server is running at " + apiClient.getBaseUrl() + " to get real AI-powered insights.";
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      {/* Connection Status */}
      {isConnected === false && (
        <View style={[styles.statusBar, { backgroundColor: colors.warning + '20' }]}>
          <Ionicons name="cloud-offline" size={14} color={colors.warning} />
          <Text style={[styles.statusText, { color: colors.warning }]}>
            Offline - Using mock responses
          </Text>
        </View>
      )}

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ChatBubble message={item} />}
        contentContainerStyle={styles.messagesList}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
        onLayout={() => flatListRef.current?.scrollToEnd()}
      />

      {isLoading && (
        <View style={[styles.loadingContainer, { backgroundColor: colors.backgroundSecondary }]}>
          <ActivityIndicator size="small" color={colors.text} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Simon is thinking...
          </Text>
        </View>
      )}

      <View style={[styles.inputContainer, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: colors.backgroundSecondary,
              color: colors.text,
            },
          ]}
          placeholder="Ask Simon anything..."
          placeholderTextColor={colors.textSecondary}
          value={inputText}
          onChangeText={setInputText}
          multiline
          maxLength={500}
          onSubmitEditing={sendMessage}
          returnKeyType="send"
        />
        <TouchableOpacity
          style={[
            styles.sendButton,
            {
              backgroundColor: inputText.trim() ? colors.text : colors.backgroundSecondary,
            },
          ]}
          onPress={sendMessage}
          disabled={!inputText.trim() || isLoading}
        >
          <Ionicons
            name="arrow-up"
            size={20}
            color={inputText.trim() ? colors.background : colors.textSecondary}
          />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    gap: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  messagesList: {
    padding: 16,
    paddingBottom: 8,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    backgroundColor: 'transparent',
  },
  loadingText: {
    marginLeft: 8,
    fontSize: 14,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    paddingBottom: Platform.OS === 'ios' ? 28 : 12,
    borderTopWidth: 1,
    gap: 8,
    backgroundColor: 'transparent',
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 16,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
