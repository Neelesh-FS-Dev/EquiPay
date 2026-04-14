import React, { memo, useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
} from 'react-native';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { ConfirmModal } from './ConfirmModal';
import { MemberChip } from './MemberChip';
import { colors, spacing, borderRadius, typography } from '../theme';
import { User } from '../types';
import { useUserStore } from '../store/useUserStore';

interface AddMemberModalProps {
  visible: boolean;
  existingMemberIds: Set<string>;
  onCancel: () => void;
  onConfirm: (userIds: string[]) => Promise<void> | void;
}

export const AddMemberModal = memo(
  ({
    visible,
    existingMemberIds,
    onCancel,
    onConfirm,
  }: AddMemberModalProps) => {
    const users = useUserStore(s => s.users);
    const addUser = useUserStore(s => s.addUser);

    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [newName, setNewName] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const available = useMemo(
      () => users.filter(u => !existingMemberIds.has(u.id)),
      [users, existingMemberIds],
    );

    const toggle = useCallback((userId: string) => {
      setSelected(prev => {
        const next = new Set(prev);
        if (next.has(userId)) {
          next.delete(userId);
        } else {
          next.add(userId);
        }
        return next;
      });
    }, []);

    const handleAddNew = useCallback(async () => {
      const trimmed = newName.trim();
      if (!trimmed) {
        return;
      }
      const user = await addUser(trimmed);
      setSelected(prev => new Set(prev).add(user.id));
      setNewName('');
    }, [newName, addUser]);

    const handleConfirm = useCallback(async () => {
      if (selected.size === 0) {
        return;
      }
      setSubmitting(true);
      try {
        await onConfirm(Array.from(selected));
        setSelected(new Set());
      } finally {
        setSubmitting(false);
      }
    }, [selected, onConfirm]);

    const handleCancel = useCallback(() => {
      setSelected(new Set());
      setNewName('');
      onCancel();
    }, [onCancel]);

    return (
      <ConfirmModal
        visible={visible}
        title="Add Members"
        message={
          available.length === 0
            ? 'No existing users left — add a new one below.'
            : 'Pick from existing users or add a new one.'
        }
        confirmText={
          submitting
            ? 'Adding...'
            : selected.size > 0
            ? `Add ${selected.size}`
            : 'Add'
        }
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      >
        {available.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.chipRow}
            contentContainerStyle={styles.chipRowContent}
          >
            {available.map((user: User) => (
              <MemberChip
                key={user.id}
                user={user}
                selected={selected.has(user.id)}
                onPress={() => toggle(user.id)}
              />
            ))}
          </ScrollView>
        )}

        <Text style={styles.label}>Add new person</Text>
        <View style={styles.addRow}>
          <TextInput
            style={styles.input}
            value={newName}
            onChangeText={setNewName}
            placeholder="Name"
            placeholderTextColor={colors.textTertiary}
            onSubmitEditing={handleAddNew}
            returnKeyType="done"
          />
          <Pressable style={styles.addButton} onPress={handleAddNew}>
            <MaterialDesignIcons
              name="plus"
              size={20}
              color={colors.background}
            />
          </Pressable>
        </View>
      </ConfirmModal>
    );
  },
);

const styles = StyleSheet.create({
  chipRow: {
    marginBottom: spacing.md,
  },
  chipRowContent: {
    paddingRight: spacing.md,
  },
  label: {
    ...typography.bodyBold,
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    color: colors.textPrimary,
    fontSize: 15,
    borderWidth: 1,
    borderColor: colors.border,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
