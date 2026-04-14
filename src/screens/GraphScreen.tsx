import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { colors, spacing, borderRadius, typography } from '../theme';
import { useGroupStore } from '../store/useGroupStore';
import { useExpenseStore } from '../store/useExpenseStore';
import { GraphView } from '../components/GraphView';
import { User, GraphEdge } from '../types';
import type { RouteProp } from '@react-navigation/native';
import type { RootStackParamList } from '../navigation/types';

type Props = {
  route: RouteProp<RootStackParamList, 'Graph'>;
};

export const GraphScreen = ({ route }: Props) => {
  const { groupId } = route.params;
  const insets = useSafeAreaInsets();
  const groups = useGroupStore(s => s.groups);
  const loadGroupMembers = useGroupStore(s => s.loadGroupMembers);
  const loadGroupExpenses = useExpenseStore(s => s.loadGroupExpenses);
  const getGroupGraphEdges = useExpenseStore(s => s.getGroupGraphEdges);
  const expenses = useExpenseStore(s => s.expenses[groupId] ?? []);

  const [members, setMembers] = useState<User[]>([]);
  const [edges, setEdges] = useState<GraphEdge[]>([]);
  const group = groups.find(g => g.id === groupId);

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
    getGroupGraphEdges(groupId).then(setEdges);
  }, [groupId, members, expenses, getGroupGraphEdges]);

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.springify()}>
          <Text style={styles.title}>{group?.name} — Debt Graph</Text>
          <Text style={styles.subtitle}>
            Arrows show who owes whom. Thicker lines = larger amounts.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <GraphView members={members} edges={edges} />
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(300).springify()}
          style={styles.legend}
        >
          <Text style={styles.legendTitle}>Who owes what</Text>
          <Text style={styles.legendSubtitle}>
            Each person's overall balance in this group
          </Text>
          {(() => {
            const balances = new Map<string, number>();
            for (const m of members) {
              balances.set(m.id, 0);
            }
            for (const e of edges) {
              balances.set(e.from, (balances.get(e.from) ?? 0) - e.amount);
              balances.set(e.to, (balances.get(e.to) ?? 0) + e.amount);
            }
            const rows = members
              .map(m => ({ member: m, balance: balances.get(m.id) ?? 0 }))
              .filter(r => Math.abs(r.balance) > 0.01)
              .sort((a, b) => b.balance - a.balance);

            if (rows.length === 0) {
              return (
                <Text style={styles.legendEmpty}>Everyone is settled up</Text>
              );
            }
            return rows.map(({ member, balance }) => {
              const isOwed = balance > 0;
              return (
                <View key={member.id} style={styles.legendRow}>
                  <Text style={styles.legendText}>
                    {member.name}{' '}
                    <Text style={styles.legendAction}>
                      {isOwed ? 'gets back' : 'owes'}
                    </Text>
                  </Text>
                  <Text
                    style={[
                      styles.legendAmount,
                      { color: isOwed ? colors.success : colors.error },
                    ]}
                  >
                    ₹{Math.abs(balance).toLocaleString('en-IN')}
                  </Text>
                </View>
              );
            });
          })()}
        </Animated.View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  title: {
    ...typography.h2,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    marginBottom: spacing.xl,
  },
  legend: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    marginTop: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  legendTitle: {
    ...typography.h3,
    marginBottom: spacing.xs,
  },
  legendSubtitle: {
    ...typography.caption,
    marginBottom: spacing.md,
  },
  legendAction: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  legendText: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
  },
  legendAmount: {
    ...typography.amountSmall,
    color: colors.primary,
    fontSize: 14,
  },
  legendEmpty: {
    ...typography.body,
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },
});
