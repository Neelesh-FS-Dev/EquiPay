import { executeSql, executeTransaction } from './connection';
import {
  User,
  Group,
  GroupMember,
  Expense,
  Split,
  Settlement,
  SplitType,
} from '../types';
import { generateId } from '../utils/id';
import { colors } from '../theme';

const rowsToArray = <T>(result: {
  rows: { length: number; item: (i: number) => T };
}): T[] => {
  const items: T[] = [];
  for (let i = 0; i < result.rows.length; i++) {
    items.push(result.rows.item(i));
  }
  return items;
};

export const createUser = async (name: string): Promise<User> => {
  const id = generateId();
  const avatarColor =
    colors.avatarColors[Math.floor(Math.random() * colors.avatarColors.length)];
  const createdAt = new Date().toISOString();
  await executeSql(
    'INSERT INTO users (id, name, avatar_color, created_at) VALUES (?, ?, ?, ?)',
    [id, name, avatarColor, createdAt],
  );
  return { id, name, avatar_color: avatarColor, created_at: createdAt };
};

export const getAllUsers = async (): Promise<User[]> => {
  const result = await executeSql('SELECT * FROM users ORDER BY name');
  return rowsToArray<User>(result);
};

export const getUserById = async (id: string): Promise<User | null> => {
  const result = await executeSql('SELECT * FROM users WHERE id = ?', [id]);
  return result.rows.length > 0 ? result.rows.item(0) : null;
};

export const createGroup = async (
  name: string,
  description: string,
  icon: string,
  memberIds: string[],
): Promise<Group> => {
  const id = generateId();
  const createdAt = new Date().toISOString();

  const queries = [
    {
      sql: 'INSERT INTO groups_ (id, name, description, icon, created_at) VALUES (?, ?, ?, ?, ?)',
      params: [id, name, description, icon, createdAt],
    },
    ...memberIds.map(userId => ({
      sql: 'INSERT INTO group_members (id, group_id, user_id, joined_at) VALUES (?, ?, ?, ?)',
      params: [generateId(), id, userId, createdAt],
    })),
  ];

  await executeTransaction(queries);
  return { id, name, description, icon, created_at: createdAt };
};

export const getAllGroups = async (): Promise<Group[]> => {
  const result = await executeSql(
    'SELECT * FROM groups_ ORDER BY created_at DESC',
  );
  return rowsToArray<Group>(result);
};

export const getGroupById = async (id: string): Promise<Group | null> => {
  const result = await executeSql('SELECT * FROM groups_ WHERE id = ?', [id]);
  return result.rows.length > 0 ? result.rows.item(0) : null;
};

export const getGroupMembers = async (groupId: string): Promise<User[]> => {
  const result = await executeSql(
    `SELECT u.* FROM users u
     INNER JOIN group_members gm ON u.id = gm.user_id
     WHERE gm.group_id = ?
     ORDER BY u.name`,
    [groupId],
  );
  return rowsToArray<User>(result);
};

export const addMemberToGroup = async (
  groupId: string,
  userId: string,
): Promise<void> => {
  const id = generateId();
  await executeSql(
    'INSERT OR IGNORE INTO group_members (id, group_id, user_id) VALUES (?, ?, ?)',
    [id, groupId, userId],
  );
};

export const createExpense = async (
  groupId: string,
  description: string,
  amount: number,
  payerId: string,
  splitType: SplitType,
  splitDetails: { userId: string; amount: number }[],
): Promise<Expense> => {
  const id = generateId();
  const createdAt = new Date().toISOString();

  const queries = [
    {
      sql: 'INSERT INTO expenses (id, group_id, description, amount, payer_id, split_type, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      params: [id, groupId, description, amount, payerId, splitType, createdAt],
    },
    ...splitDetails.map(split => ({
      sql: 'INSERT INTO splits (id, expense_id, user_id, amount) VALUES (?, ?, ?, ?)',
      params: [generateId(), id, split.userId, split.amount],
    })),
  ];

  await executeTransaction(queries);
  return {
    id,
    group_id: groupId,
    description,
    amount,
    payer_id: payerId,
    split_type: splitType,
    created_at: createdAt,
  };
};

export const getGroupExpenses = async (groupId: string): Promise<Expense[]> => {
  const result = await executeSql(
    'SELECT * FROM expenses WHERE group_id = ? ORDER BY created_at DESC',
    [groupId],
  );
  return rowsToArray<Expense>(result);
};

export const getExpenseSplits = async (expenseId: string): Promise<Split[]> => {
  const result = await executeSql('SELECT * FROM splits WHERE expense_id = ?', [
    expenseId,
  ]);
  return rowsToArray<Split>(result);
};

export const getAllSplitsForGroup = async (
  groupId: string,
): Promise<Split[]> => {
  const result = await executeSql(
    `SELECT s.* FROM splits s
     INNER JOIN expenses e ON s.expense_id = e.id
     WHERE e.group_id = ?`,
    [groupId],
  );
  return rowsToArray<Split>(result);
};

export const createSettlement = async (
  groupId: string,
  fromUserId: string,
  toUserId: string,
  amount: number,
): Promise<Settlement> => {
  const id = generateId();
  const createdAt = new Date().toISOString();
  await executeSql(
    'INSERT INTO settlements (id, group_id, from_user_id, to_user_id, amount, settled, created_at) VALUES (?, ?, ?, ?, ?, 0, ?)',
    [id, groupId, fromUserId, toUserId, amount, createdAt],
  );
  return {
    id,
    group_id: groupId,
    from_user_id: fromUserId,
    to_user_id: toUserId,
    amount,
    settled: false,
    created_at: createdAt,
  };
};

export const markSettlementComplete = async (id: string): Promise<void> => {
  await executeSql('UPDATE settlements SET settled = 1 WHERE id = ?', [id]);
};

export const getGroupSettlements = async (
  groupId: string,
): Promise<Settlement[]> => {
  const result = await executeSql(
    'SELECT * FROM settlements WHERE group_id = ? ORDER BY created_at DESC',
    [groupId],
  );
  return rowsToArray<Settlement>(result);
};

export const getGroupMemberCount = async (groupId: string): Promise<number> => {
  const result = await executeSql(
    'SELECT COUNT(*) as count FROM group_members WHERE group_id = ?',
    [groupId],
  );
  return result.rows.item(0).count;
};

export const getGroupTotalExpenses = async (
  groupId: string,
): Promise<number> => {
  const result = await executeSql(
    'SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE group_id = ?',
    [groupId],
  );
  return result.rows.item(0).total;
};

export const getAllExpensesAndSplits = async (): Promise<{
  expenses: Expense[];
  splits: Split[];
}> => {
  const expResult = await executeSql('SELECT * FROM expenses');
  const splitResult = await executeSql('SELECT * FROM splits');
  return {
    expenses: rowsToArray<Expense>(expResult),
    splits: rowsToArray<Split>(splitResult),
  };
};
