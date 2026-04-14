import { Balance, SettlementTransaction } from '../types';

/**
 * Min Cash Flow Algorithm
 *
 * Minimizes the number of transactions needed to settle all debts.
 *
 * Steps:
 * 1. Calculate net balance per user
 * 2. Separate creditors (+) and debtors (-)
 * 3. Match highest debtor with highest creditor
 * 4. Reduce number of transactions
 */
export const calculateMinCashFlow = (
  balances: Balance[],
  nameMap: Map<string, string>,
): SettlementTransaction[] => {
  const netBalances = new Map<string, number>();

  for (const balance of balances) {
    const current = netBalances.get(balance.userId) ?? 0;
    netBalances.set(balance.userId, current + balance.amount);
  }

  const creditors: { id: string; amount: number }[] = [];
  const debtors: { id: string; amount: number }[] = [];

  for (const [id, amount] of netBalances) {
    if (amount > 0.01) {
      creditors.push({ id, amount });
    } else if (amount < -0.01) {
      debtors.push({ id, amount: Math.abs(amount) });
    }
  }

  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  const transactions: SettlementTransaction[] = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const settleAmount = Math.min(debtor.amount, creditor.amount);

    if (settleAmount > 0.01) {
      transactions.push({
        from: debtor.id,
        fromName: nameMap.get(debtor.id) ?? debtor.id,
        to: creditor.id,
        toName: nameMap.get(creditor.id) ?? creditor.id,
        amount: Math.round(settleAmount * 100) / 100,
      });
    }

    debtor.amount -= settleAmount;
    creditor.amount -= settleAmount;

    if (debtor.amount < 0.01) {
      i++;
    }
    if (creditor.amount < 0.01) {
      j++;
    }
  }

  return transactions;
};

/**
 * Calculate net balances from expenses and splits within a group.
 * Positive = others owe you, Negative = you owe others.
 */
export const calculateGroupBalances = (
  expenses: { amount: number; payer_id: string }[],
  splits: { expense_id: string; user_id: string; amount: number }[],
  expenseIdMap: Map<string, string>,
): Map<string, number> => {
  const balances = new Map<string, number>();

  for (const expense of expenses) {
    const current = balances.get(expense.payer_id) ?? 0;
    balances.set(expense.payer_id, current + expense.amount);
  }

  for (const split of splits) {
    const current = balances.get(split.user_id) ?? 0;
    balances.set(split.user_id, current - split.amount);
  }

  return balances;
};

/**
 * Calculate pairwise debts: who owes whom and how much.
 */
export const calculatePairwiseDebts = (
  expenses: { id: string; amount: number; payer_id: string }[],
  splits: { expense_id: string; user_id: string; amount: number }[],
): Map<string, Map<string, number>> => {
  const debts = new Map<string, Map<string, number>>();

  for (const split of splits) {
    const expense = expenses.find(e => e.id === split.expense_id);
    if (!expense || split.user_id === expense.payer_id) {
      continue;
    }

    if (!debts.has(split.user_id)) {
      debts.set(split.user_id, new Map());
    }
    const userDebts = debts.get(split.user_id)!;
    const current = userDebts.get(expense.payer_id) ?? 0;
    userDebts.set(expense.payer_id, current + split.amount);
  }

  return debts;
};
