import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ApplicationCard } from '@/components/ApplicationCard';
import { useApp, type ApplicationStatus } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';

type FilterStatus = ApplicationStatus | 'all';

const FILTER_TABS: { key: FilterStatus; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'submitted', label: 'Submitted' },
  { key: 'under-review', label: 'Reviewing' },
  { key: 'admitted', label: 'Admitted' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'waitlisted', label: 'Waitlisted' },
];

export default function ApplicationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { applications } = useApp();
  const [filter, setFilter] = useState<FilterStatus>('all');

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : 0;

  const filtered = filter === 'all' ? applications : applications.filter(a => a.status === filter);

  const counts: Record<FilterStatus, number> = {
    all: applications.length,
    submitted: applications.filter(a => a.status === 'submitted').length,
    'under-review': applications.filter(a => a.status === 'under-review').length,
    admitted: applications.filter(a => a.status === 'admitted').length,
    rejected: applications.filter(a => a.status === 'rejected').length,
    waitlisted: applications.filter(a => a.status === 'waitlisted').length,
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>My Applications</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          {applications.length} total · {counts.admitted} admitted
        </Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll}>
          <View style={styles.filters}>
            {FILTER_TABS.map(tab => (
              <Pressable
                key={tab.key}
                onPress={() => setFilter(tab.key)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: filter === tab.key ? colors.primary : colors.card,
                    borderColor: filter === tab.key ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text style={[
                  styles.filterText,
                  { color: filter === tab.key ? '#fff' : colors.foreground }
                ]}>
                  {tab.label}
                  {counts[tab.key] > 0 ? ` (${counts[tab.key]})` : ''}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.list,
          { paddingBottom: 90 + bottomPad, paddingTop: 8 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            {applications.length === 0 ? (
              <>
                <View style={[styles.emptyIcon, { backgroundColor: colors.secondary }]}>
                  <Feather name="file-text" size={36} color={colors.primary} />
                </View>
                <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
                  No applications yet
                </Text>
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  Browse universities and apply to get started
                </Text>
                <Pressable
                  onPress={() => router.push('/(tabs)/universities')}
                  style={[styles.browseBtn, { backgroundColor: colors.primary }]}
                >
                  <Text style={styles.browseBtnText}>Browse Universities</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Feather name="filter" size={32} color={colors.mutedForeground} />
                <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
                  No {filter} applications
                </Text>
              </>
            )}
          </View>
        ) : (
          filtered
            .slice()
            .sort((a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime())
            .map(app => <ApplicationCard key={app.id} application={app} />)
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    gap: 8,
  },
  title: { fontSize: 28, fontWeight: '800' },
  subtitle: { fontSize: 13, marginTop: -4 },
  filtersScroll: { marginHorizontal: -16 },
  filters: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterText: { fontSize: 13, fontWeight: '600' },
  list: { paddingHorizontal: 16 },
  empty: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 12,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontSize: 20, fontWeight: '700' },
  emptyText: { fontSize: 14, textAlign: 'center', paddingHorizontal: 40 },
  browseBtn: {
    marginTop: 8,
    paddingHorizontal: 28,
    paddingVertical: 13,
    borderRadius: 12,
  },
  browseBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
