import React, { memo } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { colors, spacing, borderRadius, typography } from '../theme';
import { User } from '../types';

interface MemberChipProps {
  user: User;
  selected?: boolean;
  onPress?: () => void;
  size?: 'small' | 'medium';
}

export const MemberChip = memo(
  ({ user, selected = false, onPress, size = 'medium' }: MemberChipProps) => {
    const isSmall = size === 'small';

    return (
      <Pressable
        style={[
          styles.chip,
          isSmall && styles.chipSmall,
          selected && styles.chipSelected,
        ]}
        onPress={onPress}
      >
        <View
          style={[
            styles.avatar,
            isSmall && styles.avatarSmall,
            { backgroundColor: user.avatar_color },
          ]}
        >
          <Text style={[styles.avatarText, isSmall && styles.avatarTextSmall]}>
            {user.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text
          style={[styles.name, isSmall && styles.nameSmall]}
          numberOfLines={1}
        >
          {user.name}
        </Text>
      </Pressable>
    );
  },
);

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.full,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSmall: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  chipSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceHighlight,
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  avatarSmall: {
    width: 22,
    height: 22,
    borderRadius: 11,
    marginRight: spacing.xs,
  },
  avatarText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  avatarTextSmall: {
    fontSize: 11,
  },
  name: {
    ...typography.bodyBold,
    fontSize: 14,
  },
  nameSmall: {
    fontSize: 12,
  },
});
