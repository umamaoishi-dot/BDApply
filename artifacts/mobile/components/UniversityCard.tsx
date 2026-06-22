import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import type { University } from '@/constants/universities';

interface Props {
  university: University;
  applied?: boolean;
}

export function UniversityCard({ university, applied = false }: Props) {
  const colors = useColors();

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/university/${university.id}`);
  };

  const daysUntilDeadline = () => {
    const deadline = new Date(university.deadline);
    const today = new Date();
    const diff = Math.ceil((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const days = daysUntilDeadline();
  const deadlineColor = days <= 7 ? colors.accent : days <= 30 ? colors.warning : colors.success;

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
        pressed && { opacity: 0.92, transform: [{ scale: 0.99 }] },
      ]}
    >
      <View style={[styles.colorBar, { backgroundColor: university.primaryColor }]} />
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={[styles.badge, { backgroundColor: university.primaryColor + '18' }]}>
            <Text style={[styles.badgeText, { color: university.primaryColor }]}>
              {university.shortName}
            </Text>
          </View>
          <View style={[
            styles.typeBadge,
            { backgroundColor: university.type === 'public' ? colors.secondary : '#FFF3E0' }
          ]}>
            <Text style={[
              styles.typeText,
              { color: university.type === 'public' ? colors.primary : '#E65100' }
            ]}>
              {university.type === 'public' ? 'Public' : 'Private'}
            </Text>
          </View>
          {applied && (
            <View style={[styles.appliedBadge, { backgroundColor: colors.success + '18' }]}>
              <Feather name="check-circle" size={11} color={colors.success} />
              <Text style={[styles.appliedText, { color: colors.success }]}>Applied</Text>
            </View>
          )}
        </View>

        <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={2}>
          {university.name}
        </Text>

        <View style={styles.meta}>
          <Feather name="map-pin" size={12} color={colors.mutedForeground} />
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
            {university.location}
          </Text>
          <View style={styles.dot} />
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
            Est. {university.established}
          </Text>
        </View>

        <View style={styles.footer}>
          <View style={styles.deadline}>
            <Feather name="clock" size={12} color={deadlineColor} />
            <Text style={[styles.deadlineText, { color: deadlineColor }]}>
              {days > 0 ? `${days}d left` : 'Closed'}
            </Text>
          </View>
          <View style={styles.feeRow}>
            <Text style={[styles.feeLabel, { color: colors.mutedForeground }]}>Fee </Text>
            <Text style={[styles.fee, { color: colors.foreground }]}>
              ৳{university.applicationFee.toLocaleString()}
            </Text>
          </View>
          <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  colorBar: {
    width: 5,
  },
  content: {
    flex: 1,
    padding: 14,
    gap: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  typeBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  typeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  appliedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  appliedText: {
    fontSize: 10,
    fontWeight: '600',
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 20,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#9CA3AF',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  deadline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    flex: 1,
  },
  deadlineText: {
    fontSize: 12,
    fontWeight: '600',
  },
  feeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  feeLabel: {
    fontSize: 12,
  },
  fee: {
    fontSize: 12,
    fontWeight: '700',
  },
});
