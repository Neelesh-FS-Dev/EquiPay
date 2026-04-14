import React, { useState, useMemo } from 'react';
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
import { colors, spacing, borderRadius, typography } from '../theme';
import { useExpenseStore } from '../store/useExpenseStore';
import { PremiumButton } from '../components/PremiumButton';
import { SplitType, User } from '../types';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import type { RootStackParamList } from '../navigation/types';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AddExpense'>;
  route: RouteProp<RootStackParamList, 'AddExpense'>;
};

export const AddExpenseScreen = ({ navigation, route }: Props) => {
  const { groupId, members } = route.params;
  const insets = useSafeAreaInsets();
  const addExpense = useExpenseStore(s => s.addExpense);

  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [payerId, setPayerId] = useState(members[0]?.id ?? '');
  const [splitType, setSplitType] = useState<SplitType>('equal');
  const [selectedParticipants, setSelectedParticipants] = useState<Set<string>>(
    new Set(members.map(m => m.id)),
  );
  const [customAmounts, setCustomAmounts] = useState<Record<string, string>>(
    {},
  );
  const [customPercentages, setCustomPercentages] = useState<
    Record<string, string>
  >({});

  const parsedAmount = parseFloat(amount) || 0;

  const splitDetails = useMemo(() => {
    const participants = members.filter(m => selectedParticipants.has(m.id));
    if (participants.length === 0) {
      return [];
    }

    switch (splitType) {
      case 'equal': {
        const share = parsedAmount / participants.length;
        return participants.map(p => ({
          userId: p.id,
          amount: Math.round(share * 100) / 100,
        }));
      }
      case 'unequal': {
        return participants.map(p => ({
          userId: p.id,
          amount: parseFloat(customAmounts[p.id] || '0') || 0,
        }));
      }
      case 'percentage': {
        return participants.map(p => {
          const pct = parseFloat(customPercentages[p.id] || '0') || 0;
          return {
            userId: p.id,
            amount: Math.round(((parsedAmount * pct) / 100) * 100) / 100,
          };
        });
      }
    }
  }, [
    splitType,
    parsedAmount,
    members,
    selectedParticipants,
    customAmounts,
    customPercentages,
  ]);

  const toggleParticipant = (userId: string) => {
    setSelectedParticipants(prev => {
      const next = new Set(prev);
      if (next.has(userId)) {
        next.delete(userId);
      } else {
        next.add(userId);
      }
      return next;
    });
  };

  const handleSubmit = async () => {
    if (!description.trim()) {
      Alert.alert('Error', 'Please enter a description');
      return;
    }
    if (parsedAmount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }
    if (selectedParticipants.size === 0) {
      Alert.alert('Error', 'Please select at least one participant');
      return;
    }

    const splitTotal = splitDetails.reduce((s, d) => s + d.amount, 0);
    if (splitType !== 'equal' && Math.abs(splitTotal - parsedAmount) > 1) {
      Alert.alert(
        'Error',
        `Split amounts (₹${splitTotal.toFixed(
          2,
        )}) don't match total (₹${parsedAmount.toFixed(2)})`,
      );
      return;
    }

    await addExpense(
      groupId,
      description.trim(),
      parsedAmount,
      payerId,
      splitType,
      splitDetails,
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
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={styles.input}
            value={description}
            onChangeText={setDescription}
            placeholder="What was this expense for?"
            placeholderTextColor={colors.textTertiary}
          />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).springify()}>
          <Text style={styles.label}>Amount (₹)</Text>
          <TextInput
            style={[styles.input, styles.amountInput]}
            value={amount}
            onChangeText={setAmount}
            placeholder="0.00"
            placeholderTextColor={colors.textTertiary}
            keyboardType="decimal-pad"
          />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(150).springify()}>
          <Text style={styles.label}>Paid by</Text>
          <View style={styles.payerRow}>
            {members.map(member => (
              <Pressable
                key={member.id}
                style={[
                  styles.payerChip,
                  payerId === member.id && styles.payerChipSelected,
                ]}
                onPress={() => setPayerId(member.id)}
              >
                <View
                  style={[
                    styles.payerAvatar,
                    { backgroundColor: member.avatar_color },
                  ]}
                >
                  <Text style={styles.payerAvatarText}>
                    {member.name.charAt(0)}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.payerName,
                    payerId === member.id && styles.payerNameSelected,
                  ]}
                >
                  {member.name}
                </Text>
              </Pressable>
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <Text style={styles.label}>Split Type</Text>
          <View style={styles.splitTypeRow}>
            {(['equal', 'unequal', 'percentage'] as SplitType[]).map(type => (
              <Pressable
                key={type}
                style={[
                  styles.splitTypeButton,
                  splitType === type && styles.splitTypeButtonSelected,
                ]}
                onPress={() => setSplitType(type)}
              >
                <Text
                  style={[
                    styles.splitTypeText,
                    splitType === type && styles.splitTypeTextSelected,
                  ]}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(250).springify()}>
          <Text style={styles.label}>Participants</Text>
          {members.map(member => {
            const isSelected = selectedParticipants.has(member.id);
            return (
              <Pressable
                key={member.id}
                style={[
                  styles.participantRow,
                  isSelected && styles.participantRowSelected,
                ]}
                onPress={() => toggleParticipant(member.id)}
              >
                <View
                  style={[
                    styles.checkbox,
                    isSelected && styles.checkboxSelected,
                  ]}
                >
                  {isSelected && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.participantName}>{member.name}</Text>
                {splitType === 'equal' && isSelected && parsedAmount > 0 && (
                  <Text style={styles.participantAmount}>
                    ₹
                    {(
                      parsedAmount / Array.from(selectedParticipants).length
                    ).toFixed(2)}
                  </Text>
                )}
                {splitType === 'unequal' && isSelected && (
                  <TextInput
                    style={styles.splitInput}
                    value={customAmounts[member.id] ?? ''}
                    onChangeText={val =>
                      setCustomAmounts(prev => ({ ...prev, [member.id]: val }))
                    }
                    placeholder="₹0"
                    placeholderTextColor={colors.textTertiary}
                    keyboardType="decimal-pad"
                  />
                )}
                {splitType === 'percentage' && isSelected && (
                  <TextInput
                    style={styles.splitInput}
                    value={customPercentages[member.id] ?? ''}
                    onChangeText={val =>
                      setCustomPercentages(prev => ({
                        ...prev,
                        [member.id]: val,
                      }))
                    }
                    placeholder="%"
                    placeholderTextColor={colors.textTertiary}
                    keyboardType="decimal-pad"
                  />
                )}
              </Pressable>
            );
          })}
        </Animated.View>

        {splitType !== 'equal' && (
          <Animated.View
            entering={FadeInDown.springify()}
            style={styles.totalCheck}
          >
            <Text style={styles.totalCheckLabel}>Split total:</Text>
            <Text
              style={[
                styles.totalCheckValue,
                {
                  color:
                    Math.abs(
                      splitDetails.reduce((s, d) => s + d.amount, 0) -
                        parsedAmount,
                    ) < 1
                      ? colors.success
                      : colors.error,
                },
              ]}
            >
              ₹{splitDetails.reduce((s, d) => s + d.amount, 0).toFixed(2)} / ₹
              {parsedAmount.toFixed(2)}
            </Text>
          </Animated.View>
        )}
      </ScrollView>

      <View
        style={[styles.footer, { paddingBottom: insets.bottom + spacing.lg }]}
      >
        <PremiumButton title="Add Expense" onPress={handleSubmit} />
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
  amountInput: {
    ...typography.amount,
    paddingVertical: spacing.lg,
  },
  payerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  payerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.full,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  payerChipSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceHighlight,
  },
  payerAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  payerAvatarText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  payerName: {
    ...typography.body,
    fontSize: 13,
  },
  payerNameSelected: {
    color: colors.textPrimary,
  },
  splitTypeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  splitTypeButton: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  splitTypeButtonSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceHighlight,
  },
  splitTypeText: {
    ...typography.body,
    fontSize: 13,
  },
  splitTypeTextSelected: {
    color: colors.primary,
    fontWeight: '600',
  },
  participantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  participantRowSelected: {
    borderColor: colors.surfaceHighlight,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.textTertiary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  checkboxSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkmark: {
    color: colors.background,
    fontSize: 13,
    fontWeight: '700',
  },
  participantName: {
    ...typography.bodyBold,
    flex: 1,
  },
  participantAmount: {
    ...typography.amountSmall,
    color: colors.textSecondary,
    fontSize: 14,
  },
  splitInput: {
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.sm,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    color: colors.textPrimary,
    fontSize: 14,
    width: 80,
    textAlign: 'right',
  },
  totalCheck: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  totalCheckLabel: {
    ...typography.body,
  },
  totalCheckValue: {
    ...typography.bodyBold,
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
