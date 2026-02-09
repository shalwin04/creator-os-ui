import { StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';

import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { apiClient } from '@/services/api';

interface Connection {
  id: string;
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  connected: boolean;
  description: string;
}

const initialConnections: Connection[] = [
  {
    id: 'youtube',
    name: 'YouTube',
    icon: 'logo-youtube',
    connected: false,
    description: 'Analytics, videos, and channel data',
  },
  {
    id: 'revenuecat',
    name: 'RevenueCat',
    icon: 'card-outline',
    connected: false,
    description: 'Subscription revenue and churn',
  },
  {
    id: 'notion',
    name: 'Notion',
    icon: 'document-text-outline',
    connected: false,
    description: 'Tasks, notes, and databases',
  },
  {
    id: 'drive',
    name: 'Google Drive',
    icon: 'folder-outline',
    connected: false,
    description: 'Files, footage, and assets',
  },
];

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [connections, setConnections] = useState<Connection[]>(initialConnections);
  const [morningReport, setMorningReport] = useState(true);
  const [loading, setLoading] = useState<string | null>(null);

  // Fetch connection status on mount
  useEffect(() => {
    fetchConnectionStatus();
  }, []);

  const fetchConnectionStatus = async () => {
    try {
      const response = await fetch(`${apiClient.getBaseUrl()}/auth/status`);
      if (response.ok) {
        const data = await response.json();
        setConnections((prev) =>
          prev.map((c) => ({
            ...c,
            connected:
              c.id === 'youtube' || c.id === 'drive'
                ? data.providers.google
                : c.id === 'notion'
                ? data.providers.notion
                : c.id === 'revenuecat'
                ? data.providers.revenuecat
                : false,
          }))
        );
      }
    } catch (error) {
      console.log('[Settings] Could not fetch connection status:', error);
    }
  };

  const handleConnect = async (connectionId: string) => {
    setLoading(connectionId);

    try {
      if (connectionId === 'youtube' || connectionId === 'drive') {
        // Google OAuth flow - opens browser
        const authUrl = `${apiClient.getBaseUrl()}/auth/google`;
        const result = await WebBrowser.openAuthSessionAsync(authUrl, 'studioai://auth');

        if (result.type === 'success') {
          // Refresh status after OAuth
          await fetchConnectionStatus();
        }
      } else if (connectionId === 'notion') {
        // Notion uses internal integration token (already in .env)
        const response = await fetch(`${apiClient.getBaseUrl()}/auth/notion/connect`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        });

        if (response.ok) {
          const data = await response.json();
          Alert.alert('Connected', `Notion connected as ${data.user || 'Studio.ai'}`);
          await fetchConnectionStatus();
        } else {
          Alert.alert('Error', 'Failed to connect Notion. Check API key in server .env');
        }
      } else if (connectionId === 'revenuecat') {
        // RevenueCat uses API key (already in .env)
        const response = await fetch(`${apiClient.getBaseUrl()}/auth/revenuecat/connect`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        });

        if (response.ok) {
          const data = await response.json();
          Alert.alert('Connected', data.verified ? 'RevenueCat connected and verified!' : 'RevenueCat key stored');
          await fetchConnectionStatus();
        } else {
          Alert.alert('Error', 'Failed to connect RevenueCat. Check API key in server .env');
        }
      }
    } catch (error) {
      console.error('[Settings] Connection error:', error);
      Alert.alert('Error', 'Could not connect. Is the server running?');
    } finally {
      setLoading(null);
    }
  };

  const handleDisconnect = (connectionId: string) => {
    Alert.alert(
      'Disconnect Account',
      'Simon will no longer be able to access this service. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Disconnect',
          style: 'destructive',
          onPress: async () => {
            setLoading(connectionId);
            try {
              const provider = connectionId === 'drive' ? 'google' : connectionId;
              await fetch(`${apiClient.getBaseUrl()}/auth/${provider}/disconnect`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
              });
              await fetchConnectionStatus();
            } catch (error) {
              console.error('[Settings] Disconnect error:', error);
            } finally {
              setLoading(null);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Connections Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
          CONNECTIONS
        </Text>
        <Text style={[styles.sectionDescription, { color: colors.textSecondary }]}>
          Connect your tools so Simon can help manage your creator business.
        </Text>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {connections.map((connection, index) => (
            <TouchableOpacity
              key={connection.id}
              style={[
                styles.connectionItem,
                index !== connections.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                },
              ]}
              onPress={() =>
                connection.connected
                  ? handleDisconnect(connection.id)
                  : handleConnect(connection.id)
              }
            >
              <View style={[styles.connectionIcon, { backgroundColor: colors.backgroundSecondary }]}>
                <Ionicons name={connection.icon} size={24} color={colors.text} />
              </View>
              <View style={styles.connectionInfo}>
                <Text style={[styles.connectionName, { color: colors.text }]}>
                  {connection.name}
                </Text>
                <Text style={[styles.connectionDescription, { color: colors.textSecondary }]}>
                  {connection.description}
                </Text>
              </View>
              <View
                style={[
                  styles.connectionStatus,
                  {
                    backgroundColor: connection.connected
                      ? colors.success + '20'
                      : colors.backgroundSecondary,
                  },
                ]}
              >
                {loading === connection.id ? (
                  <ActivityIndicator size="small" color={colors.accent} />
                ) : (
                  <Text
                    style={[
                      styles.connectionStatusText,
                      { color: connection.connected ? colors.success : colors.textSecondary },
                    ]}
                  >
                    {connection.connected ? 'Connected' : 'Connect'}
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Preferences Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
          PREFERENCES
        </Text>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.preferenceItem}>
            <View style={styles.preferenceInfo}>
              <Text style={[styles.preferenceName, { color: colors.text }]}>
                Morning Report
              </Text>
              <Text style={[styles.preferenceDescription, { color: colors.textSecondary }]}>
                Get a daily briefing at 9 AM
              </Text>
            </View>
            <Switch
              value={morningReport}
              onValueChange={setMorningReport}
              trackColor={{ false: colors.border, true: colors.accent }}
            />
          </View>
        </View>
      </View>

      {/* About Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
          ABOUT
        </Text>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.aboutItem}>
            <Text style={[styles.aboutLabel, { color: colors.textSecondary }]}>Version</Text>
            <Text style={[styles.aboutValue, { color: colors.text }]}>1.0.0</Text>
          </View>
          <View style={[styles.aboutItem, { borderTopWidth: 1, borderTopColor: colors.border }]}>
            <Text style={[styles.aboutLabel, { color: colors.textSecondary }]}>Built for</Text>
            <Text style={[styles.aboutValue, { color: colors.text }]}>RevenueCat Shipyard 2026</Text>
          </View>
        </View>
      </View>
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
  section: {
    marginBottom: 32,
    backgroundColor: 'transparent',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    marginBottom: 16,
    lineHeight: 20,
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  connectionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'transparent',
  },
  connectionIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  connectionInfo: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  connectionName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  connectionDescription: {
    fontSize: 13,
  },
  connectionStatus: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  connectionStatusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  preferenceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'transparent',
  },
  preferenceInfo: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  preferenceName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  preferenceDescription: {
    fontSize: 13,
  },
  aboutItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'transparent',
  },
  aboutLabel: {
    fontSize: 14,
  },
  aboutValue: {
    fontSize: 14,
    fontWeight: '500',
  },
});
