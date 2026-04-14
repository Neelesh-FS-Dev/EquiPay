import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { colors, spacing, borderRadius, typography } from '../theme';
import { useGroupStore } from '../store/useGroupStore';
import { useExpenseStore } from '../store/useExpenseStore';
import { ExpenseCard } from '../components/ExpenseCard';
import { MemberChip } from '../components/MemberChip';
import { EmptyState } from '../components/EmptyState';
import { AddMemberModal } from '../components/AddMemberModal';
import { Expense, User } from '../types';

const EMPTY_EXPENSES: Expense[] = [];
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import type { RootStackParamList } from '../navigation/types';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'GroupDetail'>;
  route: RouteProp<RootStackParamList, 'GroupDetail'>;
};

export const GroupDetailScreen = ({ navigation, route }: Props) => {
  const { groupId } = route.params;
  const insets = useSafeAreaInsets();
  const groups = useGroupStore(s => s.groups);
  const loadGroupMembers = useGroupStore(s => s.loadGroupMembers);
  const addMemberToGroup = useGroupStore(s => s.addMemberToGroup);
  const expenses = useExpenseStore(s => s.expenses[groupId]) ?? EMPTY_EXPENSES;
  const loadGroupExpenses = useExpenseStore(s => s.loadGroupExpenses);

  const [members, setMembers] = useState<User[]>([]);
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const group = groups.find(g => g.id === groupId);

  useEffect(() => {
    loadGroupMembers(groupId).then(setMembers);
    loadGroupExpenses(groupId);
  }, [groupId, loadGroupMembers, loadGroupExpenses]);

  const memberMap = new Map(members.map(m => [m.id, m]));

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  const renderExpense = useCallback(
    ({ item, index }: { item: Expense; index: number }) => (
      <ExpenseCard
        expense={item}
        payer={memberMap.get(item.payer_id)}
        index={index}
      />
    ),
    [memberMap],
  );

  const ListHeader = (
    <View>
      <Animated.View
        entering={FadeInDown.springify()}
        style={styles.groupHeader}
      >
        <MaterialDesignIcons
          name={group?.icon ?? 'wallet'}
          size={48}
          color={colors.primary}
          style={styles.groupIcon}
        />
        <Text style={styles.groupName}>{group?.name}</Text>
        {group?.description ? (
          <Text style={styles.groupDesc}>{group.description}</Text>
        ) : null}
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total Expenses</Text>
          <Text style={styles.totalAmount}>
            ₹{totalExpenses.toLocaleString('en-IN')}
          </Text>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(100).springify()}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Members ({members.length})</Text>
          <Pressable
            style={styles.addMemberBtn}
            onPress={() => setAddMemberOpen(true)}
            hitSlop={8}
          >
            <MaterialDesignIcons
              name="account-plus-outline"
              size={16}
              color={colors.primary}
            />
            <Text style={styles.addMemberBtnText}>Add</Text>
          </Pressable>
        </View>
        <View style={styles.membersRow}>
          {members.map(member => (
            <MemberChip key={member.id} user={member} size="small" />
          ))}
        </View>
      </Animated.View>

      <View style={styles.actionRow}>
        <Pressable
          style={styles.actionButton}
          onPress={() =>
            navigation.navigate('AddExpense', { groupId, members })
          }
        >
          <MaterialDesignIcons
            name="credit-card-outline"
            size={22}
            color={colors.primary}
            style={styles.actionIcon}
          />
          <Text style={styles.actionText}>Add Expense</Text>
        </Pressable>
        <Pressable
          style={styles.actionButton}
          onPress={() => navigation.navigate('Settlement', { groupId })}
        >
          <MaterialDesignIcons
            name="handshake-outline"
            size={22}
            color={colors.primary}
            style={styles.actionIcon}
          />
          <Text style={styles.actionText}>Settlements</Text>
        </Pressable>
        <Pressable
          style={styles.actionButton}
          onPress={() => navigation.navigate('Graph', { groupId })}
        >
          <MaterialDesignIcons
            name="chart-arc"
            size={22}
            color={colors.primary}
            style={styles.actionIcon}
          />
          <Text style={styles.actionText}>Graph</Text>
        </Pressable>
      </View>

      <Animated.View
        entering={FadeInDown.delay(200).springify()}
        style={styles.sectionHeader}
      >
        <Text style={styles.sectionTitle}>Expenses</Text>
        <Text style={styles.expenseCount}>{expenses.length} items</Text>
      </Animated.View>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={expenses}
        renderItem={renderExpense}
        keyExtractor={item => item.id}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 20 },
        ]}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={
          <EmptyState
            icon="receipt"
            title="No expenses yet"
            subtitle="Add an expense to start splitting"
          />
        }
        showsVerticalScrollIndicator={false}
      />

      <AddMemberModal
        visible={addMemberOpen}
        existingMemberIds={new Set(members.map(m => m.id))}
        onCancel={() => setAddMemberOpen(false)}
        onConfirm={async userIds => {
          let updated = members;
          for (const id of userIds) {
            updated = await addMemberToGroup(groupId, id);
          }
          setMembers(updated);
          setAddMemberOpen(false);
        }}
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
  groupHeader: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  groupIcon: {
    marginBottom: spacing.sm,
  },
  groupName: {
    ...typography.h1,
    textAlign: 'center',
  },
  groupDesc: {
    ...typography.body,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  totalCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xxl,
    marginTop: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    width: '100%',
  },
  totalLabel: {
    ...typography.caption,
    marginBottom: spacing.xs,
  },
  totalAmount: {
    ...typography.amount,
    color: colors.primary,
  },
  sectionTitle: {
    ...typography.h3,
    marginBottom: spacing.md,
  },
  addMemberBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.primary,
    marginBottom: spacing.md,
  },
  addMemberBtnText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
    fontSize: 12,
  },
  membersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.lg,
  },
  actionRow: {
    flexDirection: 'row',
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  actionButton: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionIcon: {
    marginBottom: spacing.xs,
  },
  actionText: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
    fontSize: 11,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  expenseCount: {
    ...typography.caption,
  },
});
