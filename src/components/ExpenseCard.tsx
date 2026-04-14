import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { colors, spacing, borderRadius, typography } from '../theme';
import { Expense, User } from '../types';

interface ExpenseCardProps {
  expense: Expense;
  payer: User | undefined;
  index: number;
}

const splitTypeLabels: Record<string, string> = {
  equal: 'Split equally',
  unequal: 'Unequal split',
  percentage: 'By percentage',
};

export const ExpenseCard = memo(
  ({ expense, payer, index }: ExpenseCardProps) => {
    return (
      <Animated.View
        entering={FadeInRight.delay(index * 60).springify()}
        style={styles.card}
      >
        <View style={styles.left}>
          <View
            style={[
              styles.avatar,
              { backgroundColor: payer?.avatar_color ?? colors.accent },
            ]}
          >
            <Text style={styles.avatarText}>
              {payer?.name?.charAt(0).toUpperCase() ?? '?'}
            </Text>
          </View>
        </View>
        <View style={styles.center}>
          <Text style={styles.description} numberOfLines={1}>
            {expense.description}
          </Text>
          <Text style={styles.payer}>Paid by {payer?.name ?? 'Unknown'}</Text>
          <Text style={styles.splitType}>
            {splitTypeLabels[expense.split_type] ?? expense.split_type}
          </Text>
        </View>
        <View style={styles.right}>
          <Text style={styles.amount}>
            ₹{expense.amount.toLocaleString('en-IN')}
          </Text>
        </View>
      </Animated.View>
    );
  },
);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  left: {
    marginRight: spacing.md,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  center: {
    flex: 1,
  },
  description: {
    ...typography.bodyBold,
    marginBottom: 2,
  },
  payer: {
    ...typography.caption,
    marginBottom: 1,
  },
  splitType: {
    ...typography.caption,
    color: colors.primary,
    fontSize: 11,
  },
  right: {
    marginLeft: spacing.sm,
  },
  amount: {
    ...typography.amountSmall,
  },
});
