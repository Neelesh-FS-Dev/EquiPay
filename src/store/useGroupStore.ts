import { create } from 'zustand';
import { Group, User } from '../types';
import * as db from '../database/helpers';

interface GroupStore {
  groups: Group[];
  loading: boolean;
  memberCache: Record<string, User[]>;
  expenseCountCache: Record<string, number>;
  totalCache: Record<string, number>;
  loadGroups: () => Promise<void>;
  createGroup: (
    name: string,
    description: string,
    icon: string,
    memberIds: string[],
  ) => Promise<Group>;
  loadGroupMembers: (groupId: string) => Promise<User[]>;
  addMemberToGroup: (groupId: string, userId: string) => Promise<User[]>;
  getGroupStats: (
    groupId: string,
  ) => Promise<{ memberCount: number; totalExpenses: number }>;
}

export const useGroupStore = create<GroupStore>((set, get) => ({
  groups: [],
  loading: false,
  memberCache: {},
  expenseCountCache: {},
  totalCache: {},

  loadGroups: async () => {
    set({ loading: true });
    const groups = await db.getAllGroups();
    set({ groups, loading: false });
  },

  createGroup: async (name, description, icon, memberIds) => {
    const group = await db.createGroup(name, description, icon, memberIds);
    set(state => ({ groups: [group, ...state.groups] }));
    return group;
  },

  loadGroupMembers: async (groupId: string) => {
    const cached = get().memberCache[groupId];
    if (cached) {
      return cached;
    }
    const members = await db.getGroupMembers(groupId);
    set(state => ({
      memberCache: { ...state.memberCache, [groupId]: members },
    }));
    return members;
  },

  addMemberToGroup: async (groupId: string, userId: string) => {
    await db.addMemberToGroup(groupId, userId);
    const members = await db.getGroupMembers(groupId);
    set(state => ({
      memberCache: { ...state.memberCache, [groupId]: members },
    }));
    return members;
  },

  getGroupStats: async (groupId: string) => {
    const [memberCount, totalExpenses] = await Promise.all([
      db.getGroupMemberCount(groupId),
      db.getGroupTotalExpenses(groupId),
    ]);
    return { memberCount, totalExpenses };
  },
}));
