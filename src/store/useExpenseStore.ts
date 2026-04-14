import { create } from 'zustand';
import { Expense, Split, SplitType, UserBalance } from '../types';
import * as db from '../database/helpers';
import {
  calculateGroupBalances,
  calculateMinCashFlow,
  calculatePairwiseDebts,
} from '../utils/settlement';
import type { Balance, SettlementTransaction, GraphEdge } from '../types';

interface ExpenseStore {
  expenses: Record<string, Expense[]>;
  splits: Record<string, Split[]>;
  loading: boolean;
  loadGroupExpenses: (groupId: string) => Promise<void>;
  addExpense: (
    groupId: string,
    description: string,
    amount: number,
    payerId: string,
    splitType: SplitType,
    splitDetails: { userId: string; amount: number }[],
  ) => Promise<Expense>;
  getGroupBalances: (
    groupId: string,
    members: { id: string; name: string }[],
  ) => Promise<{
    balances: Map<string, number>;
    settlements: SettlementTransaction[];
  }>;
  getUserOverallBalance: (userId: string) => Promise<UserBalance>;
  getGroupGraphEdges: (groupId: string) => Promise<GraphEdge[]>;
}

export const useExpenseStore = create<ExpenseStore>((set, get) => ({
  expenses: {},
  splits: {},
  loading: false,

  loadGroupExpenses: async (groupId: string) => {
    set({ loading: true });
    const [expenses, splits] = await Promise.all([
      db.getGroupExpenses(groupId),
      db.getAllSplitsForGroup(groupId),
    ]);
    set(state => ({
      expenses: { ...state.expenses, [groupId]: expenses },
      splits: { ...state.splits, [groupId]: splits },
      loading: false,
    }));
  },

  addExpense: async (
    groupId,
    description,
    amount,
    payerId,
    splitType,
    splitDetails,
  ) => {
    const expense = await db.createExpense(
      groupId,
      description,
      amount,
      payerId,
      splitType,
      splitDetails,
    );
    await get().loadGroupExpenses(groupId);
    return expense;
  },

  getGroupBalances: async (groupId, members) => {
    const expenses = get().expenses[groupId] ?? [];
    const splits = get().splits[groupId] ?? [];

    const expenseIdMap = new Map<string, string>();
    for (const exp of expenses) {
      expenseIdMap.set(exp.id, exp.payer_id);
    }

    const balanceMap = calculateGroupBalances(expenses, splits, expenseIdMap);

    const settlementRecords = await db.getGroupSettlements(groupId);
    for (const s of settlementRecords) {
      balanceMap.set(
        s.from_user_id,
        (balanceMap.get(s.from_user_id) ?? 0) + s.amount,
      );
      balanceMap.set(
        s.to_user_id,
        (balanceMap.get(s.to_user_id) ?? 0) - s.amount,
      );
    }

    const nameMap = new Map<string, string>();
    for (const m of members) {
      nameMap.set(m.id, m.name);
    }

    const balanceArray: Balance[] = [];
    for (const [userId, amount] of balanceMap) {
      balanceArray.push({
        userId,
        userName: nameMap.get(userId) ?? userId,
        amount,
      });
    }

    const settlements = calculateMinCashFlow(balanceArray, nameMap);

    return { balances: balanceMap, settlements };
  },

  getUserOverallBalance: async (userId: string) => {
    const { expenses, splits } = await db.getAllExpensesAndSplits();

    let totalPaid = 0;
    let totalOwed = 0;

    for (const expense of expenses) {
      if (expense.payer_id === userId) {
        totalPaid += expense.amount;
      }
    }

    for (const split of splits) {
      if (split.user_id === userId) {
        totalOwed += split.amount;
      }
    }

    const netBalance = totalPaid - totalOwed;

    return {
      totalOwed: netBalance > 0 ? netBalance : 0,
      totalOwing: netBalance < 0 ? Math.abs(netBalance) : 0,
      netBalance,
    };
  },

  getGroupGraphEdges: async (groupId: string) => {
    const expenses = get().expenses[groupId] ?? [];
    const splits = get().splits[groupId] ?? [];

    const debts = calculatePairwiseDebts(expenses, splits);
    const edges: GraphEdge[] = [];

    for (const [fromId, toMap] of debts) {
      for (const [toId, amount] of toMap) {
        if (amount > 0.01) {
          edges.push({
            from: fromId,
            to: toId,
            amount: Math.round(amount * 100) / 100,
          });
        }
      }
    }

    return edges;
  },
}));
