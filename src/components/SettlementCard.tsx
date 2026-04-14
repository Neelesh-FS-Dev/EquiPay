import React, { memo } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  FadeInDown,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { colors, spacing, borderRadius, typography } from '../theme';
import { SettlementTransaction } from '../types';

interface SettlementCardProps {
  transaction: SettlementTransaction;
  index: number;
  onSettle?: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const initialsOf = (name: string) => {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? '';
  const second = parts[1]?.[0] ?? '';
  return (first + second).toUpperCase() || '?';
};

const Avatar = memo(({ name }: { name: string }) => (
  <View style={styles.avatar}>
    <Text style={styles.avatarText}>{initialsOf(name)}</Text>
  </View>
));

export const SettlementCard = memo(
  ({ transaction, index, onSettle }: SettlementCardProps) => {
    const scale = useSharedValue(1);

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }],
    }));

    const handlePressIn = () => {
      scale.value = withSpring(0.98);
    };
    const handlePressOut = () => {
      scale.value = withSpring(1);
    };

    return (
      <Animated.View entering={FadeInDown.delay(index * 80).springify()}>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.party}>
              <Avatar name={transaction.fromName} />
              <Text style={styles.name} numberOfLines={1}>
                {transaction.fromName}
              </Text>
              <Text style={styles.role}>pays</Text>
            </View>

            <View style={styles.center}>
              <Text style={styles.amount}>
                ₹{transaction.amount.toLocaleString('en-IN')}
              </Text>
              <View style={styles.arrowLine}>
                <View style={styles.line} />
                <MaterialDesignIcons
                  name="arrow-right"
                  size={18}
                  color={colors.primary}
                />
              </View>
            </View>

            <View style={styles.party}>
              <Avatar name={transaction.toName} />
              <Text style={styles.name} numberOfLines={1}>
                {transaction.toName}
              </Text>
              <Text style={styles.role}>receives</Text>
            </View>
          </View>

          {onSettle && (
            <AnimatedPressable
              style={[styles.settleButton, animatedStyle]}
              onPress={onSettle}
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
            >
              <MaterialDesignIcons
                name="check-circle-outline"
                size={16}
                color={colors.background}
              />
              <Text style={styles.settleText}>Mark as settled</Text>
            </AnimatedPressable>
          )}
        </View>
      </Animated.View>
    );
  },
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  party: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceHighlight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatarText: {
    ...typography.bodyBold,
    fontSize: 13,
    color: colors.textPrimary,
  },
  name: {
    ...typography.bodyBold,
    fontSize: 13,
    marginTop: 6,
    maxWidth: 90,
    textAlign: 'center',
  },
  role: {
    ...typography.caption,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  center: {
    flex: 1.1,
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
  },
  amount: {
    ...typography.amountSmall,
    color: colors.primary,
    marginBottom: 6,
  },
  arrowLine: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: colors.primary,
    opacity: 0.6,
  },
  settleButton: {
    marginTop: spacing.lg,
    flexDirection: 'row',
    gap: 6,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settleText: {
    ...typography.bodyBold,
    fontSize: 13,
    color: colors.background,
  },
});
