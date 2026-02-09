import { StyleSheet } from 'react-native';
import Markdown from 'react-native-markdown-display';

import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { Message } from '@/app/(tabs)/chat';

interface ChatBubbleProps {
  message: Message;
}

export function ChatBubble({ message }: ChatBubbleProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isUser = message.role === 'user';

  // Markdown styles based on theme
  const markdownStyles = {
    body: {
      color: isUser ? colors.background : colors.text,
      fontSize: 15,
      lineHeight: 22,
    },
    paragraph: {
      marginTop: 0,
      marginBottom: 8,
    },
    strong: {
      fontWeight: '700' as const,
      color: isUser ? colors.background : colors.text,
    },
    em: {
      fontStyle: 'italic' as const,
    },
    heading1: {
      fontSize: 18,
      fontWeight: '700' as const,
      marginTop: 8,
      marginBottom: 4,
      color: isUser ? colors.background : colors.text,
    },
    heading2: {
      fontSize: 16,
      fontWeight: '700' as const,
      marginTop: 8,
      marginBottom: 4,
      color: isUser ? colors.background : colors.text,
    },
    heading3: {
      fontSize: 15,
      fontWeight: '600' as const,
      marginTop: 6,
      marginBottom: 2,
      color: isUser ? colors.background : colors.text,
    },
    bullet_list: {
      marginTop: 4,
      marginBottom: 8,
    },
    ordered_list: {
      marginTop: 4,
      marginBottom: 8,
    },
    list_item: {
      marginBottom: 4,
    },
    bullet_list_icon: {
      color: isUser ? colors.background : colors.textSecondary,
      fontSize: 14,
      lineHeight: 22,
    },
    ordered_list_icon: {
      color: isUser ? colors.background : colors.textSecondary,
      fontSize: 14,
      lineHeight: 22,
    },
    code_inline: {
      backgroundColor: isUser ? 'rgba(255,255,255,0.2)' : colors.backgroundSecondary,
      color: isUser ? colors.background : colors.text,
      paddingHorizontal: 4,
      paddingVertical: 2,
      borderRadius: 4,
      fontSize: 13,
      fontFamily: 'SpaceMono',
    },
    fence: {
      backgroundColor: isUser ? 'rgba(255,255,255,0.1)' : colors.backgroundSecondary,
      padding: 8,
      borderRadius: 8,
      marginVertical: 8,
    },
    code_block: {
      color: isUser ? colors.background : colors.text,
      fontSize: 13,
      fontFamily: 'SpaceMono',
    },
    blockquote: {
      borderLeftWidth: 3,
      borderLeftColor: isUser ? 'rgba(255,255,255,0.5)' : colors.border,
      paddingLeft: 12,
      marginLeft: 0,
      marginVertical: 8,
    },
    hr: {
      backgroundColor: isUser ? 'rgba(255,255,255,0.3)' : colors.border,
      height: 1,
      marginVertical: 12,
    },
  };

  return (
    <View
      style={[
        styles.container,
        isUser ? styles.userContainer : styles.assistantContainer,
      ]}
    >
      {!isUser && message.agent && (
        <Text style={[styles.agentLabel, { color: colors.textSecondary }]}>
          {message.agent}
        </Text>
      )}
      <View
        style={[
          styles.bubble,
          isUser
            ? [styles.userBubble, { backgroundColor: colors.text }]
            : [styles.assistantBubble, { backgroundColor: colors.backgroundSecondary }],
        ]}
      >
        {isUser ? (
          <Text style={[styles.messageText, { color: colors.background }]}>
            {message.content}
          </Text>
        ) : (
          <Markdown style={markdownStyles}>
            {message.content}
          </Markdown>
        )}
      </View>
      <Text style={[styles.timestamp, { color: colors.textSecondary }]}>
        {formatTime(message.timestamp)}
      </Text>
    </View>
  );
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    maxWidth: '85%',
    backgroundColor: 'transparent',
  },
  userContainer: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  assistantContainer: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  agentLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  bubble: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
  },
  userBubble: {
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  timestamp: {
    fontSize: 11,
    marginTop: 4,
  },
});
