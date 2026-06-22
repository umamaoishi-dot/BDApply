import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp, type ApplicationStatus } from '@/context/AppContext';
import { usePortal } from '@/context/PortalContext';
import { useColors } from '@/hooks/useColors';
import UNIVERSITIES from '@/constants/universities';

type Filter = ApplicationStatus | 'all';

const STATUS_CONFIG: Record<ApplicationStatus | 'all', { label: string; color: string }> = {
  all: { label: 'All', color: '#6B7280' },
  submitted: { label: 'New', color: '#3B82F6' },
  'under-review': { label: 'Reviewing', color: '#F59E0B' },
  admitted: { label: 'Admitted', color: '#10B981' },
  rejected: { label: 'Rejected', color: '#EF4444' },
  waitlisted: { label: 'Waitlisted', color: '#8B5CF6' },
};

const SORT_OPTIONS = [
  { key: 'date-desc', label: 'Newest first' },
  { key: 'date-asc', label: 'Oldest first' },
  { key: 'gpa-desc', label: 'Highest GPA' },
  { key: 'gpa-asc', label: 'Lowest GPA' },
] as const;
type SortKey = typeof SORT_OPTIONS[number]['key'];

export default function PortalApplicationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { applications } = useApp();
  const { activeUniversityId } = usePortal();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : 0;

  const uni = UNIVERSITIES.find(u => u.id === activeUniversityId);
  const tint = uni?.primaryColor ?? '#006A4E';

  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortKey>('date-desc');

  const myApps = applications.filter(a => a.universityId === activeUniversityId);

  const filtered = useMemo(() => {
    let list = myApps.filter(a => {
      const matchStatus = filter === 'all' || a.status === filter;
      const matchSearch = !search ||
        a.studentName.toLowerCase().includes(search.toLowerCase()) ||
        a.program.toLowerCase().includes(search.toLowerCase()) ||
        a.studentDistrict.toLowerCase().includes(search.toLowerCase());
      return matchStatus && matchSearch;
    });

    list = list.slice().sort((a, b) => {
      if (sort === 'date-desc') return new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime();
      if (sort === 'date-asc') return new Date(a.appliedAt).getTime() - new Date(b.appliedAt).getTime();
      if (sort === 'gpa-desc') return parseFloat(b.hscGPA || '0') - parseFloat(a.hscGPA || '0');
      if (sort === 'gpa-asc') return parseFloat(a.hscGPA || '0') - parseFloat(b.hscGPA || '0');
      return 0;
    });

    return list;
  }, [myApps, filter, search, sort]);

  const counts = Object.keys(STATUS_CONFIG).reduce((acc, k) => {
    acc[k as Filter] = k === 'all' ? myApps.length : myApps.filter(a => a.status === k).length;
    return acc;
  }, {} as Record<Filter, number>);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Applications</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          {myApps.length} total for {uni?.shortName}
        </Text>

        <View style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="search" size={15} color={colors.mutedForeground} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search by name, programme, district..."
            placeholderTextColor={colors.mutedForeground}
            style={[styles.searchInput, { color: colors.foreground }]}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')}>
              <Feather name="x" size={15} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll}>
          <View style={styles.filters}>
            {(Object.keys(STATUS_CONFIG) as Filter[]).map(k => (
              <Pressable
                key={k}
                onPress={() => setFilter(k)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: filter === k ? STATUS_CONFIG[k].color : colors.card,
                    borderColor: filter === k ? STATUS_CONFIG[k].color : colors.border,
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: filter === k ? '#fff' : colors.foreground }]}>
                  {STATUS_CONFIG[k].label}{counts[k] > 0 ? ` (${counts[k]})` : ''}
                </Text>
              </Pressable>
            ))}
            <View style={styles.chipDivider} />
            {SORT_OPTIONS.map(s => (
              <Pressable
                key={s.key}
                onPress={() => setSort(s.key)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: sort === s.key ? tint + '18' : colors.card,
                    borderColor: sort === s.key ? tint : colors.border,
                  },
                ]}
              >
                <Feather
                  name={s.key.includes('gpa') ? 'bar-chart-2' : 'calendar'}
                  size={12}
                  color={sort === s.key ? tint : colors.mutedForeground}
                />
                <Text style={[styles.chipText, { color: sort === s.key ? tint : colors.foreground }]}>
                  {s.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={[styles.list, { paddingBottom: 90 + bottomPad, paddingTop: 8 }]}
        showsVerticalScrollIndicator={false}
      >
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Feather name="inbox" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No applications</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              {myApps.length === 0
                ? 'No one has applied to your institution yet'
                : 'No applications match your filters'}
            </Text>
          </View>
        ) : (
          filtered.map(app => {
            const config = STATUS_CONFIG[app.status];
            const hscGPA = parseFloat(app.hscGPA || '0');
            const meetsGPA = hscGPA >= (uni?.minHSCGPA ?? 0);
            const appliedDate = new Date(app.appliedAt).toLocaleDateString('en-GB', {
              day: 'numeric', month: 'short', year: 'numeric',
            });
            return (
              <Pressable
                key={app.id}
                onPress={() => router.push(`/portal/applicant/${app.id}`)}
                style={({ pressed }) => [
                  styles.appCard,
                  { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.92 : 1 },
                ]}
              >
                <View style={styles.cardTop}>
                  <View style={[styles.avatar, { backgroundColor: tint + '18' }]}>
                    <Text style={[styles.avatarText, { color: tint }]}>
                      {(app.studentName || '?').charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.cardMain}>
                    <Text style={[styles.appName, { color: colors.foreground }]} numberOfLines={1}>
                      {app.studentName || 'Unknown'}
                    </Text>
                    <Text style={[styles.appProgram, { color: colors.mutedForeground }]} numberOfLines={1}>
                      {app.program}
                    </Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: config.color + '18' }]}>
                    <Text style={[styles.statusText, { color: config.color }]}>{config.label}</Text>
                  </View>
                </View>

                <View style={[styles.cardStats, { borderTopColor: colors.border }]}>
                  <GPABadge label="HSC" gpa={app.hscGPA} passes={meetsGPA} tint={tint} />
                  <GPABadge label="SSC" gpa={app.sscGPA} passes={parseFloat(app.sscGPA || '0') >= (uni?.minSSCGPA ?? 0)} tint={tint} />
                  <View style={styles.statItem}>
                    <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Group</Text>
                    <Text style={[styles.statValue, { color: colors.foreground }]}>
                      {app.hscGroup ? app.hscGroup.charAt(0).toUpperCase() + app.hscGroup.slice(1) : '—'}
                    </Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Applied</Text>
                    <Text style={[styles.statValue, { color: colors.foreground }]}>{appliedDate}</Text>
                  </View>
                </View>
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

function GPABadge({ label, gpa, passes, tint }: { label: string; gpa: string; passes: boolean; tint: string }) {
  const color = gpa ? (passes ? '#10B981' : '#EF4444') : '#9CA3AF';
  return (
    <View style={styles.statItem}>
      <Text style={[styles.statLabel, { color: '#6B7280' }]}>{label} GPA</Text>
      <View style={styles.gpaRow}>
        <Text style={[styles.statValue, { color: '#111827' }]}>{gpa || '—'}</Text>
        {gpa && <Feather name={passes ? 'check' : 'x'} size={11} color={color} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 8, gap: 10 },
  title: { fontSize: 28, fontWeight: '800' },
  subtitle: { fontSize: 13, marginTop: -4 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14 },
  filtersScroll: { marginHorizontal: -16 },
  filters: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingBottom: 4 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, borderWidth: 1 },
  chipText: { fontSize: 12, fontWeight: '600' },
  chipDivider: { width: 1, height: 24, backgroundColor: '#E5E7EB', marginHorizontal: 4 },
  list: { paddingHorizontal: 16 },
  empty: { alignItems: 'center', paddingTop: 60, gap: 10 },
  emptyTitle: { fontSize: 18, fontWeight: '700' },
  emptyText: { fontSize: 14, textAlign: 'center', paddingHorizontal: 40 },
  appCard: {
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    overflow: 'hidden',
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  avatar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 17, fontWeight: '800' },
  cardMain: { flex: 1 },
  appName: { fontSize: 15, fontWeight: '700' },
  appProgram: { fontSize: 12, marginTop: 2 },
  statusBadge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 11, fontWeight: '700' },
  cardStats: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 0,
  },
  statItem: { flex: 1, gap: 3 },
  statLabel: { fontSize: 10, fontWeight: '500' },
  statValue: { fontSize: 13, fontWeight: '700' },
  gpaRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
});
