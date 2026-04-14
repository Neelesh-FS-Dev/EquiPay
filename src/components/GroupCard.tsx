import React, { useEffect, memo } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  FadeInDown,
} from 'react-native-reanimated';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { colors, spacing, borderRadius, typography, shadows } from '../theme';
import { Group } from '../types';
import { useGroupStore } from '../store/useGroupStore';

interface GroupCardProps {
  group: Group;
  index: number;
  onPress: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const GroupCard = memo(({ group, index, onPress }: GroupCardProps) => {
  const getGroupStats = useGroupStore(s => s.getGroupStats);
  const [stats, setStats] = React.useState({
    memberCount: 0,
    totalExpenses: 0,
  });
  const scale = useSharedValue(1);

  useEffect(() => {
    getGroupStats(group.id).then(setStats);
  }, [group.id, getGroupStats]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97, { damping: 15 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15 });
  };

  return (
    <Animated.View entering={FadeInDown.delay(index * 80).springify()}>
      <AnimatedPressable
        style={[styles.card, animatedStyle]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <MaterialDesignIcons
              name={group.icon}
              size={24}
              color={colors.primary}
            />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.name} numberOfLines={1}>
              {group.name}
            </Text>
            <Text style={styles.description} numberOfLines={1}>
              {group.description || 'No description'}
            </Text>
          </View>
        </View>
        <View style={styles.footer}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{stats.memberCount}</Text>
            <Text style={styles.statLabel}>members</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              ₹{stats.totalExpenses.toLocaleString('en-IN')}
            </Text>
            <Text style={styles.statLabel}>total spent</Text>
          </View>
        </View>
      </AnimatedPressable>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  headerText: {
    flex: 1,
  },
  name: {
    ...typography.h3,
    marginBottom: 2,
  },
  description: {
    ...typography.caption,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    ...typography.bodyBold,
    marginBottom: 2,
  },
  statLabel: {
    ...typography.caption,
  },
  divider: {
    width: 1,
    height: 28,
    backgroundColor: colors.border,
  },
});
