import { StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

export interface InsightCardProps {
  id: string;
  type: 'revenue' | 'analytics' | 'task' | 'general';
  title: string;
  value: string;
  change?: number;
  description: string;
  agent: string;
}

const typeConfig = {
  revenue: {
    icon: 'cash-outline' as const,
    color: 'success',
  },
  analytics: {
    icon: 'analytics-outline' as const,
    color: 'accent',
  },
  task: {
    icon: 'checkbox-outline' as const,
    color: 'warning',
  },
  general: {
    icon: 'information-circle-outline' as const,
    color: 'textSecondary',
  },
};

export function InsightCard({
  type,
  title,
  value,
  change,
  description,
  agent,
}: InsightCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const config = typeConfig[type] || typeConfig.general;

  const getChangeColor = () => {
    if (change === undefined || change === 0) return colors.textSecondary;
    return change > 0 ? colors.success : colors.error;
  };

  const getChangeIcon = () => {
    if (change === undefined || change === 0) return 'remove';
    return change > 0 ? 'arrow-up' : 'arrow-down';
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: colors[config.color as keyof typeof colors] + '15' },
          ]}
        >
          <Ionicons
            name={config.icon}
            size={20}
            color={colors[config.color as keyof typeof colors] as string}
          />
        </View>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          <Text style={[styles.agent, { color: colors.textSecondary }]}>
            via {agent}
          </Text>
        </View>
      </View>

      <View style={styles.valueRow}>
        <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
        {change !== undefined && (
          <View style={[styles.changeContainer, { backgroundColor: getChangeColor() + '15' }]}>
            <Ionicons name={getChangeIcon()} size={12} color={getChangeColor()} />
            <Text style={[styles.changeText, { color: getChangeColor() }]}>
              {Math.abs(change)}%
            </Text>
          </View>
        )}
      </View>

      <Text style={[styles.description, { color: colors.textSecondary }]}>
        {description}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: 'transparent',
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  headerText: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
  },
  agent: {
    fontSize: 12,
    marginTop: 1,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    backgroundColor: 'transparent',
  },
  value: {
    fontSize: 28,
    fontWeight: '700',
    marginRight: 10,
  },
  changeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  changeText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 2,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
  },
});
