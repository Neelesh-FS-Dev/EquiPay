import { create } from 'zustand';
import { User } from '../types';
import * as db from '../database/helpers';

interface UserStore {
  users: User[];
  currentUserId: string | null;
  loading: boolean;
  loadUsers: () => Promise<void>;
  addUser: (name: string) => Promise<User>;
  setCurrentUser: (userId: string) => void;
}

export const useUserStore = create<UserStore>((set, get) => ({
  users: [],
  currentUserId: null,
  loading: false,

  loadUsers: async () => {
    set({ loading: true });
    const users = await db.getAllUsers();
    set({
      users,
      currentUserId: get().currentUserId ?? users[0]?.id ?? null,
      loading: false,
    });
  },

  addUser: async (name: string) => {
    const user = await db.createUser(name);
    set(state => ({ users: [...state.users, user] }));
    return user;
  },

  setCurrentUser: (userId: string) => {
    set({ currentUserId: userId });
  },
}));
