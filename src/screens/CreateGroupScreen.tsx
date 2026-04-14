import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { colors, spacing, borderRadius, typography } from '../theme';
import { GROUP_ICONS, DEFAULT_GROUP_ICON } from '../constants/groupIcons';
import { useGroupStore } from '../store/useGroupStore';
import { useUserStore } from '../store/useUserStore';
import { PremiumButton } from '../components/PremiumButton';
import { MemberChip } from '../components/MemberChip';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'CreateGroup'>;
};

export const CreateGroupScreen = ({ navigation }: Props) => {
  const insets = useSafeAreaInsets();
  const users = useUserStore(s => s.users);
  const addUser = useUserStore(s => s.addUser);
  const createGroup = useGroupStore(s => s.createGroup);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedIcon, setSelectedIcon] = useState<string>(DEFAULT_GROUP_ICON);
  const [selectedMembers, setSelectedMembers] = useState<Set<string>>(
    new Set(),
  );
  const [newMemberName, setNewMemberName] = useState('');

  const toggleMember = (userId: string) => {
    setSelectedMembers(prev => {
      const next = new Set(prev);
      if (next.has(userId)) {
        next.delete(userId);
      } else {
        next.add(userId);
      }
      return next;
    });
  };

  const handleAddNewMember = async () => {
    const trimmed = newMemberName.trim();
    if (!trimmed) {
      return;
    }
    const user = await addUser(trimmed);
    setSelectedMembers(prev => new Set(prev).add(user.id));
    setNewMemberName('');
  };

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a group name');
      return;
    }
    if (selectedMembers.size < 2) {
      Alert.alert('Error', 'Please select at least 2 members');
      return;
    }
    await createGroup(
      name.trim(),
      description.trim(),
      selectedIcon,
      Array.from(selectedMembers),
    );
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.delay(50).springify()}>
          <Text style={styles.label}>Group Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="e.g. Goa Trip"
            placeholderTextColor={colors.textTertiary}
            maxLength={40}
          />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).springify()}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={styles.input}
            value={description}
            onChangeText={setDescription}
            placeholder="Optional description"
            placeholderTextColor={colors.textTertiary}
            maxLength={100}
          />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(150).springify()}>
          <Text style={styles.label}>Icon</Text>
          <View style={styles.iconRow}>
            {GROUP_ICONS.map(icon => {
              const selected = selectedIcon === icon;
              return (
                <Pressable
                  key={icon}
                  style={[
                    styles.iconButton,
                    selected && styles.iconButtonSelected,
                  ]}
                  onPress={() => setSelectedIcon(icon)}
                >
                  <MaterialDesignIcons
                    name={icon}
                    size={22}
                    color={selected ? colors.primary : colors.textPrimary}
                  />
                </Pressable>
              );
            })}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <Text style={styles.label}>
            Members ({selectedMembers.size} selected)
          </Text>
          <View style={styles.membersRow}>
            {users.map(user => (
              <MemberChip
                key={user.id}
                user={user}
                selected={selectedMembers.has(user.id)}
                onPress={() => toggleMember(user.id)}
              />
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(250).springify()}>
          <Text style={styles.label}>Add New Member</Text>
          <View style={styles.addMemberRow}>
            <TextInput
              style={[styles.input, styles.addMemberInput]}
              value={newMemberName}
              onChangeText={setNewMemberName}
              placeholder="Member name"
              placeholderTextColor={colors.textTertiary}
              onSubmitEditing={handleAddNewMember}
            />
            <Pressable
              style={styles.addMemberButton}
              onPress={handleAddNewMember}
            >
              <Text style={styles.addMemberButtonText}>+</Text>
            </Pressable>
          </View>
        </Animated.View>
      </ScrollView>

      <View
        style={[styles.footer, { paddingBottom: insets.bottom + spacing.lg }]}
      >
        <PremiumButton title="Create Group" onPress={handleCreate} />
      </View>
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
  label: {
    ...typography.bodyBold,
    marginBottom: spacing.sm,
    marginTop: spacing.lg,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    color: colors.textPrimary,
    fontSize: 15,
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconButtonSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceHighlight,
  },
  membersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  addMemberRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addMemberInput: {
    flex: 1,
    marginRight: spacing.sm,
  },
  addMemberButton: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addMemberButtonText: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.background,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
