import { User } from '../types';

export type RootStackParamList = {
  Home: undefined;
  CreateGroup: undefined;
  GroupDetail: { groupId: string };
  AddExpense: { groupId: string; members: User[] };
  Settlement: { groupId: string };
  Graph: { groupId: string };
  Profile: undefined;
};
