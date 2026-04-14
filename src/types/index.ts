export interface User {
  id: string;
  name: string;
  avatar_color: string;
  created_at: string;
}

export interface Group {
  id: string;
  name: string;
  description: string;
  icon: string;
  created_at: string;
}

export interface GroupMember {
  id: string;
  group_id: string;
  user_id: string;
  joined_at: string;
}

export type SplitType = 'equal' | 'unequal' | 'percentage';

export interface Expense {
  id: string;
  group_id: string;
  description: string;
  amount: number;
  payer_id: string;
  split_type: SplitType;
  created_at: string;
}

export interface Split {
  id: string;
  expense_id: string;
  user_id: string;
  amount: number;
}

export interface Settlement {
  id: string;
  group_id: string;
  from_user_id: string;
  to_user_id: string;
  amount: number;
  settled: boolean;
  created_at: string;
}

export interface Balance {
  userId: string;
  userName: string;
  amount: number;
}

export interface SettlementTransaction {
  from: string;
  fromName: string;
  to: string;
  toName: string;
  amount: number;
}

export interface UserBalance {
  totalOwed: number;
  totalOwing: number;
  netBalance: number;
}

export interface GraphNode {
  id: string;
  name: string;
  x: number;
  y: number;
  color: string;
}

export interface GraphEdge {
  from: string;
  to: string;
  amount: number;
}
