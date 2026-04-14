import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  StatusBar,
  Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { colors, spacing, borderRadius, typography } from '../theme';
import { useGroupStore } from '../store/useGroupStore';
import { useUserStore } from '../store/useUserStore';
import { useExpenseStore } from '../store/useExpenseStore';
import { GroupCard } from '../components/GroupCard';
import { BalanceCard } from '../components/BalanceCard';
import { EmptyState } from '../components/EmptyState';
import { UserBalance, Group } from '../types';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';

type HomeScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Home'>;
};

export const HomeScreen = ({ navigation }: HomeScreenProps) => {
  const insets = useSafeAreaInsets();
  const groups = useGroupStore(s => s.groups);
  const users = useUserStore(s => s.users);
  const currentUserId = useUserStore(s => s.currentUserId);
  const getUserOverallBalance = useExpenseStore(s => s.getUserOverallBalance);
  const [balance, setBalance] = useState<UserBalance>({
    totalOwed: 0,
    totalOwing: 0,
    netBalance: 0,
  });

  const currentUser = users.find(u => u.id === currentUserId);

  useEffect(() => {
    if (currentUserId) {
      getUserOverallBalance(currentUserId).then(setBalance);
    }
  }, [currentUserId, getUserOverallBalance, groups]);

  const renderGroup = useCallback(
    ({ item, index }: { item: Group; index: number }) => (
      <GroupCard
        group={item}
        index={index}
        onPress={() => navigation.navigate('GroupDetail', { groupId: item.id })}
      />
    ),
    [navigation],
  );

  const ListHeader = (
    <View>
      <View style={[styles.topBar, { paddingTop: insets.top + spacing.md }]}>
        <View>
          <Text style={styles.appName}>EquiPay</Text>
          <Text style={styles.tagline}>Split smart, settle easy</Text>
        </View>
        <Pressable
          style={styles.profileButton}
          onPress={() => navigation.navigate('Profile')}
        >
          <View
            style={[
              styles.profileAvatar,
              {
                backgroundColor: currentUser?.avatar_color ?? colors.accent,
              },
            ]}
          >
            <Text style={styles.profileAvatarText}>
              {currentUser?.name?.charAt(0).toUpperCase() ?? '?'}
            </Text>
          </View>
        </Pressable>
      </View>

      <BalanceCard balance={balance} userName={currentUser?.name ?? 'User'} />

      <Animated.View
        entering={FadeInDown.delay(200).springify()}
        style={styles.sectionHeader}
      >
        <Text style={styles.sectionTitle}>Your Groups</Text>
        <Pressable
          style={styles.addButton}
          onPress={() => navigation.navigate('CreateGroup')}
        >
          <Text style={styles.addButtonText}>+ New</Text>
        </Pressable>
      </Animated.View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <FlatList
        data={groups}
        renderItem={renderGroup}
        keyExtractor={item => item.id}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 20 },
        ]}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={
          <EmptyState
            icon="folder-open-outline"
            title="No groups yet"
            subtitle="Create a group to start splitting expenses"
          />
        }
        showsVerticalScrollIndicator={false}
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
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  appName: {
    ...typography.h1,
    color: colors.primary,
  },
  tagline: {
    ...typography.caption,
    marginTop: 2,
  },
  profileButton: {
    padding: spacing.xs,
  },
  profileAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileAvatarText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.h2,
  },
  addButton: {
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.full,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  addButtonText: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 13,
  },
});
