import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import type { Application } from '@/context/AppContext';
import { useApp } from '@/context/AppContext';

const STATUS_CONFIG = {
  submitted: { label: 'Submitted', icon: 'send' as const, color: '#3B82F6' },
  'under-review': { label: 'Under Review', icon: 'eye' as const, color: '#F59E0B' },
  admitted: { label: 'Admitted', icon: 'check-circle' as const, color: '#10B981' },
  rejected: { label: 'Rejected', icon: 'x-circle' as const, color: '#EF4444' },
  waitlisted: { label: 'Waitlisted', icon: 'clock' as const, color: '#8B5CF6' },
};

interface Props {
  application: Application;
}

export function ApplicationCard({ application }: Props) {
  const colors = useColors();
  const { removeApplication } = useApp();
  const config = STATUS_CONFIG[application.status];

  const handleLongPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      'Remove Application',
      `Remove your application to ${application.universityName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removeApplication(application.id),
        },
      ]
    );
  };

  const appliedDate = new Date(application.appliedAt).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  });

  const deadline = new Date(application.deadline).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short',
  });

  return (
    <Pressable
      onLongPress={handleLongPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
        pressed && { opacity: 0.9 },
      ]}
    >
      <View style={[styles.colorBar, { backgroundColor: application.primaryColor }]} />
      <View style={styles.content}>
        <View style={styles.topRow}>
          <View style={[styles.shortBadge, { backgroundColor: application.primaryColor + '18' }]}>
            <Text style={[styles.shortText, { color: application.primaryColor }]}>
              {application.universityShortName}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: config.color + '18' }]}>
            <Feather name={config.icon} size={11} color={config.color} />
            <Text style={[styles.statusText, { color: config.color }]}>{config.label}</Text>
          </View>
        </View>

        <Text style={[styles.uniName, { color: colors.foreground }]} numberOfLines={1}>
          {application.universityName}
        </Text>
        <Text style={[styles.program, { color: colors.mutedForeground }]} numberOfLines={1}>
          {application.program}
        </Text>

        <View style={styles.footer}>
          <View style={styles.metaItem}>
            <Feather name="calendar" size={11} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              Applied {appliedDate}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Feather name="alert-circle" size={11} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              Deadline {deadline}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  colorBar: {
    width: 5,
  },
  content: {
    flex: 1,
    padding: 14,
    gap: 6,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  shortBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  shortText: {
    fontSize: 11,
    fontWeight: '700',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  uniName: {
    fontSize: 15,
    fontWeight: '700',
  },
  program: {
    fontSize: 13,
  },
  footer: {
    flexDirection: 'row',
    gap: 14,
    marginTop: 2,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 11,
  },
});
