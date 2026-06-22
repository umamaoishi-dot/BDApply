import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { usePortal } from '@/context/PortalContext';
import { useColors } from '@/hooks/useColors';
import UNIVERSITIES from '@/constants/universities';

export default function PortalDashboard() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { applications } = useApp();
  const { activeUniversityId, logout } = usePortal();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : 0;

  const uni = UNIVERSITIES.find(u => u.id === activeUniversityId);
  const myApps = applications.filter(a => a.universityId === activeUniversityId);
  const tint = uni?.primaryColor ?? colors.primary;

  const submitted = myApps.filter(a => a.status === 'submitted').length;
  const underReview = myApps.filter(a => a.status === 'under-review').length;
  const admitted = myApps.filter(a => a.status === 'admitted').length;
  const rejected = myApps.filter(a => a.status === 'rejected').length;
  const waitlisted = myApps.filter(a => a.status === 'waitlisted').length;

  const recentApps = myApps
    .slice()
    .sort((a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime())
    .slice(0, 5);

  const avgHSC = myApps.length > 0
    ? (myApps.reduce((sum, a) => sum + parseFloat(a.hscGPA || '0'), 0) / myApps.length).toFixed(2)
    : '—';

  const handleLogout = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await logout();
    router.replace('/');
  };

  const deadline = uni?.deadline
    ? new Date(uni.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    : '—';

  const daysLeft = uni?.deadline
    ? Math.ceil((new Date(uni.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : 0;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 4, paddingBottom: 90 + bottomPad },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.banner, { backgroundColor: tint }]}>
        <View style={styles.bannerTop}>
          <View>
            <Text style={styles.bannerLabel}>University Portal</Text>
            <Text style={styles.bannerName}>{uni?.name}</Text>
            <Text style={styles.bannerSub}>{uni?.location} · {uni?.type === 'public' ? 'Public' : 'Private'}</Text>
          </View>
          <Pressable onPress={handleLogout} style={styles.logoutBtn}>
            <Feather name="log-out" size={16} color="#fff" />
          </Pressable>
        </View>

        <View style={styles.bannerStats}>
          <BannerStat label="Total" value={myApps.length} />
          <BannerStat label="New" value={submitted} />
          <BannerStat label="Reviewing" value={underReview} />
          <BannerStat label="Admitted" value={admitted} />
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.statsGrid}>
          <StatBox label="Admitted" value={admitted} color="#10B981" icon="check-circle" colors={colors} onPress={() => router.push('/portal/applications')} />
          <StatBox label="Rejected" value={rejected} color="#EF4444" icon="x-circle" colors={colors} onPress={() => router.push('/portal/applications')} />
          <StatBox label="Waitlisted" value={waitlisted} color="#8B5CF6" icon="clock" colors={colors} onPress={() => router.push('/portal/applications')} />
          <StatBox label="Avg HSC GPA" value={avgHSC} color={tint} icon="bar-chart-2" colors={colors} onPress={() => {}} />
        </View>

        <View style={[styles.deadlineCard, { backgroundColor: tint + '12', borderColor: tint + '30' }]}>
          <View style={styles.deadlineLeft}>
            <Feather name="calendar" size={18} color={tint} />
            <View>
              <Text style={[styles.deadlineTitle, { color: colors.foreground }]}>Application Deadline</Text>
              <Text style={[styles.deadlineDate, { color: colors.mutedForeground }]}>{deadline}</Text>
            </View>
          </View>
          {daysLeft > 0 ? (
            <View style={[styles.daysBadge, { backgroundColor: tint }]}>
              <Text style={styles.daysText}>{daysLeft}d left</Text>
            </View>
          ) : (
            <View style={[styles.daysBadge, { backgroundColor: colors.mutedForeground }]}>
              <Text style={styles.daysText}>Closed</Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Applications</Text>
            <Pressable onPress={() => router.push('/portal/applications')}>
              <Text style={[styles.seeAll, { color: tint }]}>View all</Text>
            </Pressable>
          </View>

          {recentApps.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="inbox" size={32} color={colors.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No applications yet</Text>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                Applications submitted by students will appear here
              </Text>
            </View>
          ) : (
            recentApps.map(app => (
              <Pressable
                key={app.id}
                onPress={() => router.push(`/portal/applicant/${app.id}`)}
                style={({ pressed }) => [
                  styles.appRow,
                  { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.9 : 1 },
                ]}
              >
                <View style={[styles.avatarCircle, { backgroundColor: tint + '18' }]}>
                  <Text style={[styles.avatarText, { color: tint }]}>
                    {(app.studentName || '?').charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.appInfo}>
                  <Text style={[styles.appName, { color: colors.foreground }]} numberOfLines={1}>
                    {app.studentName || 'Unknown'}
                  </Text>
                  <Text style={[styles.appProgram, { color: colors.mutedForeground }]} numberOfLines={1}>
                    {app.program}
                  </Text>
                </View>
                <View style={styles.appRight}>
                  <StatusDot status={app.status} />
                  <Text style={[styles.appGPA, { color: colors.mutedForeground }]}>
                    HSC {app.hscGPA || '—'}
                  </Text>
                </View>
                <Feather name="chevron-right" size={14} color={colors.mutedForeground} />
              </Pressable>
            ))
          )}
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Quick Actions</Text>
          <View style={styles.quickGrid}>
            <QuickAction icon="users" label="Review Applications" color={tint} onPress={() => router.push('/portal/applications')} colors={colors} />
            <QuickAction icon="check-square" label="Mark Admitted" color="#10B981" onPress={() => router.push('/portal/applications')} colors={colors} />
            <QuickAction icon="download" label="Institution Profile" color="#3B82F6" onPress={() => router.push('/portal/profile')} colors={colors} />
            <QuickAction icon="bell" label="Deadline Status" color="#F59E0B" onPress={() => {}} colors={colors} />
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function BannerStat({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.bannerStat}>
      <Text style={styles.bannerStatValue}>{value}</Text>
      <Text style={styles.bannerStatLabel}>{label}</Text>
    </View>
  );
}

function StatBox({ label, value, color, icon, colors, onPress }: {
  label: string; value: number | string; color: string; icon: string; colors: any; onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.statBox,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.9 : 1 },
      ]}
    >
      <View style={[styles.statIcon, { backgroundColor: color + '18' }]}>
        <Feather name={icon as any} size={14} color={color} />
      </View>
      <Text style={[styles.statValue, { color: colors.foreground }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </Pressable>
  );
}

function QuickAction({ icon, label, color, onPress, colors }: {
  icon: string; label: string; color: string; onPress: () => void; colors: any;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.quickItem,
        { backgroundColor: color + '12', opacity: pressed ? 0.8 : 1 },
      ]}
    >
      <View style={[styles.quickIcon, { backgroundColor: color + '20' }]}>
        <Feather name={icon as any} size={18} color={color} />
      </View>
      <Text style={[styles.quickLabel, { color: colors.foreground }]} numberOfLines={2}>{label}</Text>
    </Pressable>
  );
}

function StatusDot({ status }: { status: string }) {
  const colorMap: Record<string, string> = {
    submitted: '#3B82F6',
    'under-review': '#F59E0B',
    admitted: '#10B981',
    rejected: '#EF4444',
    waitlisted: '#8B5CF6',
  };
  return (
    <View style={[styles.statusDot, { backgroundColor: colorMap[status] ?? '#9CA3AF' }]} />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { gap: 0 },
  banner: { padding: 16, paddingBottom: 20, gap: 16 },
  bannerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  bannerLabel: { color: '#ffffff99', fontSize: 11, fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase' },
  bannerName: { color: '#fff', fontSize: 20, fontWeight: '800', marginTop: 4, lineHeight: 24 },
  bannerSub: { color: '#ffffff80', fontSize: 12, marginTop: 2 },
  logoutBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#ffffff20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerStats: {
    flexDirection: 'row',
    backgroundColor: '#ffffff15',
    borderRadius: 12,
    padding: 12,
    gap: 0,
  },
  bannerStat: { flex: 1, alignItems: 'center', gap: 2 },
  bannerStatValue: { color: '#fff', fontSize: 22, fontWeight: '800' },
  bannerStatLabel: { color: '#ffffff80', fontSize: 11, fontWeight: '500' },
  body: { padding: 16, gap: 16 },
  statsGrid: { flexDirection: 'row', gap: 10 },
  statBox: { flex: 1, borderRadius: 12, borderWidth: 1, padding: 12, alignItems: 'center', gap: 5 },
  statIcon: { width: 32, height: 32, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  statValue: { fontSize: 16, fontWeight: '800' },
  statLabel: { fontSize: 10, fontWeight: '500', textAlign: 'center' },
  deadlineCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  deadlineLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  deadlineTitle: { fontSize: 14, fontWeight: '600' },
  deadlineDate: { fontSize: 12, marginTop: 2 },
  daysBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 8 },
  daysText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  section: { gap: 10 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 17, fontWeight: '700' },
  seeAll: { fontSize: 14, fontWeight: '600' },
  emptyCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: { fontSize: 16, fontWeight: '700' },
  emptyText: { fontSize: 13, textAlign: 'center', color: '#6B7280' },
  appRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 16, fontWeight: '800' },
  appInfo: { flex: 1 },
  appName: { fontSize: 14, fontWeight: '600' },
  appProgram: { fontSize: 12, marginTop: 2 },
  appRight: { alignItems: 'flex-end', gap: 4 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  appGPA: { fontSize: 11 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  quickItem: { width: '47%', borderRadius: 12, padding: 12, gap: 8, alignItems: 'center' },
  quickIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  quickLabel: { fontSize: 12, fontWeight: '600', textAlign: 'center' },
});
