import { StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useState, useCallback, useEffect } from 'react';

import { Text, View } from '@/components/Themed';
import { InsightCard } from '@/components/InsightCard';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { apiClient, BriefingCard } from '@/services/api';

// Mock data for offline/fallback
const mockInsights: BriefingCard[] = [
  {
    id: '1',
    type: 'revenue',
    title: 'Monthly Revenue',
    value: '$4,200',
    change: -15,
    description: 'MRR dropped due to increased churn',
    agent: 'Manager',
  },
  {
    id: '2',
    type: 'analytics',
    title: 'Video Retention',
    value: '42%',
    change: -20,
    description: 'Recent videos have lower watch time',
    agent: 'Analyst',
  },
  {
    id: '3',
    type: 'task',
    title: 'Pending Tasks',
    value: '7',
    change: 0,
    description: '3 overdue, 4 due this week',
    agent: 'Producer',
  },
];

const mockTip = "Your retention dropped before your revenue. Focus on content quality this week.";

export default function BriefingScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [insights, setInsights] = useState<BriefingCard[]>(mockInsights);
  const [tip, setTip] = useState(mockTip);
  const [isConnected, setIsConnected] = useState<boolean | null>(null);

  const fetchBriefing = useCallback(async () => {
    try {
      console.log('[Briefing] Fetching data...');
      const data = await apiClient.getBriefing();
      setInsights(data.cards);
      setTip(data.tip);
      setIsConnected(true);
      console.log('[Briefing] Data loaded');
    } catch (error) {
      console.error('[Briefing] Error fetching, using mock data:', error);
      setInsights(mockInsights);
      setTip(mockTip);
      setIsConnected(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBriefing();
  }, [fetchBriefing]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const data = await apiClient.refreshBriefing();
      setInsights(data.cards);
      setTip(data.tip);
      setIsConnected(true);
    } catch (error) {
      console.error('[Briefing] Refresh failed:', error);
      setIsConnected(false);
    } finally {
      setRefreshing(false);
    }
  }, []);

  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? 'Good morning' : currentHour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={[styles.greeting, { color: colors.textSecondary }]}>
          {greeting}
        </Text>
        <Text style={[styles.title, { color: colors.text }]}>
          Your Daily Briefing
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {isConnected === false
            ? "Showing cached data (server offline)"
            : "Here's what Simon found for you today"}
        </Text>
      </View>

      <View style={styles.cardsContainer}>
        {insights.map((insight) => (
          <InsightCard key={insight.id} {...insight} />
        ))}
      </View>

      <View style={[styles.tipContainer, { backgroundColor: colors.backgroundSecondary }]}>
        <Text style={[styles.tipLabel, { color: colors.textSecondary }]}>
          Simon's Tip
        </Text>
        <Text style={[styles.tipText, { color: colors.text }]}>
          "{tip}"
        </Text>
      </View>

      {isConnected === false && (
        <View style={[styles.offlineNotice, { backgroundColor: colors.warning + '15' }]}>
          <Text style={[styles.offlineText, { color: colors.warning }]}>
            Pull down to refresh when server is available
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
    backgroundColor: 'transparent',
  },
  greeting: {
    fontSize: 14,
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
  },
  cardsContainer: {
    gap: 12,
    backgroundColor: 'transparent',
  },
  tipContainer: {
    marginTop: 24,
    padding: 16,
    borderRadius: 12,
  },
  tipLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  tipText: {
    fontSize: 15,
    lineHeight: 22,
    fontStyle: 'italic',
  },
  offlineNotice: {
    marginTop: 16,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  offlineText: {
    fontSize: 13,
  },
});
