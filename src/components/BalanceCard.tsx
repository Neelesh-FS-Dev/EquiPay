import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { colors, spacing, borderRadius, typography, shadows } from '../theme';
import { UserBalance } from '../types';

interface BalanceCardProps {
  balance: UserBalance;
  userName: string;
}

export const BalanceCard = memo(({ balance, userName }: BalanceCardProps) => {
  const netColor =
    balance.netBalance > 0
      ? colors.success
      : balance.netBalance < 0
      ? colors.error
      : colors.textSecondary;

  return (
    <Animated.View entering={FadeInUp.springify()} style={styles.card}>
      <Text style={styles.greeting}>Hello, {userName}</Text>
      <View style={styles.row}>
        <View style={styles.item}>
          <Text style={styles.label}>You are owed</Text>
          <Text style={[styles.value, { color: colors.success }]}>
            ₹{balance.totalOwed.toLocaleString('en-IN')}
          </Text>
        </View>
        <View style={styles.separator} />
        <View style={styles.item}>
          <Text style={styles.label}>You owe</Text>
          <Text style={[styles.value, { color: colors.error }]}>
            ₹{balance.totalOwing.toLocaleString('en-IN')}
          </Text>
        </View>
      </View>
      <View style={styles.netRow}>
        <Text style={styles.netLabel}>Net balance</Text>
        <Text style={[styles.netValue, { color: netColor }]}>
          {balance.netBalance >= 0 ? '+' : ''}₹
          {Math.abs(balance.netBalance).toLocaleString('en-IN')}
        </Text>
      </View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xxl,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  greeting: {
    ...typography.h2,
    marginBottom: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  item: {
    flex: 1,
    alignItems: 'center',
  },
  separator: {
    width: 1,
    backgroundColor: colors.border,
  },
  label: {
    ...typography.caption,
    marginBottom: spacing.xs,
  },
  value: {
    ...typography.amount,
  },
  netRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  netLabel: {
    ...typography.body,
  },
  netValue: {
    ...typography.amountSmall,
  },
});
