import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { colors, spacing, borderRadius, typography, shadows } from '../theme';
import { useGroupStore } from '../store/useGroupStore';
import { useExpenseStore } from '../store/useExpenseStore';
import { SettlementCard } from '../components/SettlementCard';
import { EmptyState } from '../components/EmptyState';
import { ConfirmModal } from '../components/ConfirmModal';
import { Expense, SettlementTransaction, User } from '../types';
import { createSettlement } from '../database/helpers';
import type { RouteProp } from '@react-navigation/native';
import type { RootStackParamList } from '../navigation/types';

type Props = {
  route: RouteProp<RootStackParamList, 'Settlement'>;
};

const EMPTY_EXPENSES: Expense[] = [];

export const SettlementScreen = ({ route }: Props) => {
  const { groupId } = route.params;
  const insets = useSafeAreaInsets();
  const loadGroupMembers = useGroupStore(s => s.loadGroupMembers);
  const loadGroupExpenses = useExpenseStore(s => s.loadGroupExpenses);
  const getGroupBalances = useExpenseStore(s => s.getGroupBalances);
  const expenses = useExpenseStore(s => s.expenses[groupId]) ?? EMPTY_EXPENSES;

  const [members, setMembers] = useState<User[]>([]);
  const [settlements, setSettlements] = useState<SettlementTransaction[]>([]);
  const [balanceMap, setBalanceMap] = useState<Map<string, number>>(new Map());
  const [refreshKey, setRefreshKey] = useState(0);
  const [pending, setPending] = useState<SettlementTransaction | null>(null);

  useEffect(() => {
    const load = async () => {
      const m = await loadGroupMembers(groupId);
      setMembers(m);
      await loadGroupExpenses(groupId);
    };
    load();
  }, [groupId, loadGroupMembers, loadGroupExpenses]);

  useEffect(() => {
    if (members.length === 0) {
      return;
    }
    getGroupBalances(groupId, members).then(result => {
      setSettlements(result.settlements);
      setBalanceMap(result.balances);
    });
  }, [groupId, members, expenses, getGroupBalances, refreshKey]);

  const handleOpenSettle = useCallback((transaction: SettlementTransaction) => {
    setPending(transaction);
  }, []);

  const handleCancel = useCallback(() => setPending(null), []);

  const handleConfirm = useCallback(async () => {
    if (!pending) {
      return;
    }
    await createSettlement(groupId, pending.from, pending.to, pending.amount);
    setPending(null);
    setRefreshKey(k => k + 1);
  }, [pending, groupId]);

  const renderItem = useCallback(
    ({ item, index }: { item: SettlementTransaction; index: number }) => (
      <SettlementCard
        transaction={item}
        index={index}
        onSettle={() => handleOpenSettle(item)}
      />
    ),
    [handleOpenSettle],
  );

  const balanceRows = useMemo(
    () =>
      members.map(member => {
        const bal = balanceMap.get(member.id) ?? 0;
        const isPositive = bal > 0;
        const isZero = Math.abs(bal) < 0.01;
        const color = isZero
          ? colors.textTertiary
          : isPositive
          ? colors.success
          : colors.error;
        return (
          <View key={member.id} style={styles.balanceRow}>
            <View style={styles.balanceLeft}>
              <View style={[styles.dot, { backgroundColor: color }]} />
              <Text style={styles.balanceName}>{member.name}</Text>
            </View>
            <Text style={[styles.balanceAmount, { color }]}>
              {isPositive ? '+' : ''}₹{Math.abs(bal).toFixed(2)}
            </Text>
          </View>
        );
      }),
    [members, balanceMap],
  );

  const ListHeader = useMemo(
    () => (
      <View>
        <Animated.View
          entering={FadeInDown.springify()}
          style={styles.summaryCard}
        >
          <Text style={styles.summaryTitle}>Balance Summary</Text>
          {balanceRows}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(150).springify()}>
          <Text style={styles.sectionTitle}>
            Optimized Settlements ({settlements.length})
          </Text>
          <Text style={styles.sectionSubtitle}>
            Minimum transactions via Min Cash Flow algorithm
          </Text>
        </Animated.View>
      </View>
    ),
    [balanceRows, settlements.length],
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={settlements}
        renderItem={renderItem}
        keyExtractor={item => `${item.from}-${item.to}-${item.amount}`}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 20 },
        ]}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={
          <EmptyState
            icon="check-circle-outline"
            title="All settled up!"
            subtitle="No pending settlements in this group"
          />
        }
        showsVerticalScrollIndicator={false}
      />

      <ConfirmModal
        visible={pending !== null}
        title="Settle up"
        message={
          pending
            ? `Record that ${
                pending.fromName
              } paid ₹${pending.amount.toLocaleString('en-IN')} to ${
                pending.toName
              }?`
            : undefined
        }
        confirmText="Confirm"
        cancelText="Cancel"
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xxl,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  summaryTitle: {
    ...typography.h3,
    marginBottom: spacing.lg,
  },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  balanceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.sm,
  },
  balanceName: {
    ...typography.body,
    color: colors.textPrimary,
  },
  balanceAmount: {
    ...typography.amountSmall,
    fontSize: 14,
  },
  sectionTitle: {
    ...typography.h3,
    marginBottom: spacing.xs,
  },
  sectionSubtitle: {
    ...typography.caption,
    marginBottom: spacing.lg,
  },
});
