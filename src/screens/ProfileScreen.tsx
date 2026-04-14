import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { colors, spacing, borderRadius, typography, shadows } from '../theme';
import { useUserStore } from '../store/useUserStore';

export const ProfileScreen = () => {
  const insets = useSafeAreaInsets();
  const users = useUserStore(s => s.users);
  const currentUserId = useUserStore(s => s.currentUserId);
  const setCurrentUser = useUserStore(s => s.setCurrentUser);
  const currentUser = users.find(u => u.id === currentUserId);

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          entering={FadeInDown.springify()}
          style={styles.profileCard}
        >
          <View
            style={[
              styles.avatar,
              { backgroundColor: currentUser?.avatar_color ?? colors.accent },
            ]}
          >
            <Text style={styles.avatarText}>
              {currentUser?.name?.charAt(0).toUpperCase() ?? '?'}
            </Text>
          </View>
          <Text style={styles.name}>{currentUser?.name ?? 'Unknown'}</Text>
          <Text style={styles.subtitle}>Current active user</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).springify()}>
          <Text style={styles.sectionTitle}>Switch User</Text>
          <Text style={styles.sectionSubtitle}>
            Tap a user to view the app from their perspective
          </Text>
          {users.map(user => (
            <Pressable
              key={user.id}
              style={[
                styles.userRow,
                user.id === currentUserId && styles.userRowActive,
              ]}
              onPress={() => setCurrentUser(user.id)}
            >
              <View
                style={[
                  styles.userAvatar,
                  { backgroundColor: user.avatar_color },
                ]}
              >
                <Text style={styles.userAvatarText}>
                  {user.name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <Text style={styles.userName}>{user.name}</Text>
              {user.id === currentUserId && (
                <View style={styles.activeBadge}>
                  <Text style={styles.activeBadgeText}>Active</Text>
                </View>
              )}
            </Pressable>
          ))}
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(200).springify()}
          style={styles.infoCard}
        >
          <Text style={styles.infoTitle}>About EquiPay</Text>
          <Text style={styles.infoText}>
            A premium expense splitting app that uses the Min Cash Flow
            algorithm to minimize the number of transactions needed to settle
            group debts.
          </Text>
          <View style={styles.infoDivider} />
          <Text style={styles.infoLabel}>Version</Text>
          <Text style={styles.infoValue}>1.0.0</Text>
          <Text style={styles.infoLabel}>Storage</Text>
          <Text style={styles.infoValue}>Local SQLite (offline-first)</Text>
          <Text style={styles.infoLabel}>Algorithm</Text>
          <Text style={styles.infoValue}>Min Cash Flow (greedy)</Text>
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
  profileCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xxxl,
    alignItems: 'center',
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  avatarText: {
    color: colors.white,
    fontSize: 32,
    fontWeight: '700',
  },
  name: {
    ...typography.h1,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
  },
  sectionTitle: {
    ...typography.h3,
    marginBottom: spacing.xs,
  },
  sectionSubtitle: {
    ...typography.caption,
    marginBottom: spacing.lg,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  userRowActive: {
    borderColor: colors.primary,
  },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  userAvatarText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  userName: {
    ...typography.bodyBold,
    flex: 1,
  },
  activeBadge: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.full,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  activeBadgeText: {
    color: colors.background,
    fontSize: 11,
    fontWeight: '700',
  },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.xxl,
    marginTop: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoTitle: {
    ...typography.h3,
    marginBottom: spacing.md,
  },
  infoText: {
    ...typography.body,
    lineHeight: 22,
  },
  infoDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.lg,
  },
  infoLabel: {
    ...typography.caption,
    marginTop: spacing.sm,
  },
  infoValue: {
    ...typography.bodyBold,
    fontSize: 14,
  },
});
