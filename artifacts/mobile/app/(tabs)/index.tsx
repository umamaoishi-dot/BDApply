import { Feather } from '@expo/vector-icons';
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
import { useColors } from '@/hooks/useColors';
import UNIVERSITIES from '@/constants/universities';

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, applications, profileCompletion } = useApp();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : 0;

  const submitted = applications.filter(a => a.status === 'submitted').length;
  const underReview = applications.filter(a => a.status === 'under-review').length;
  const admitted = applications.filter(a => a.status === 'admitted').length;

  const upcomingDeadlines = UNIVERSITIES
    .filter(u => {
      const days = Math.ceil((new Date(u.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      return days > 0 && days <= 30;
    })
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 4);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 12, paddingBottom: 90 + bottomPad },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
            {getGreeting()}
          </Text>
          <Text style={[styles.name, { color: colors.foreground }]}>
            {profile.name || 'Student'}
          </Text>
        </View>
        <View style={[styles.flagBadge, { backgroundColor: colors.primary }]}>
          <Text style={styles.flagEmoji}>🇧🇩</Text>
        </View>
      </View>

      {profileCompletion < 100 && (
        <Pressable
          onPress={() => router.push('/(tabs)/profile')}
          style={({ pressed }) => [
            styles.completionCard,
            { backgroundColor: colors.primary, opacity: pressed ? 0.9 : 1 },
          ]}
        >
          <View style={styles.completionHeader}>
            <Feather name="alert-circle" size={16} color="#fff" />
            <Text style={styles.completionTitle}>Complete your profile</Text>
          </View>
          <Text style={styles.completionSub}>
            {profileCompletion}% done — universities need your SSC & HSC results
          </Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${profileCompletion}%` as any }]} />
          </View>
        </Pressable>
      )}

      <View style={styles.statsRow}>
        <StatCard label="Applied" value={applications.length} color={colors.info} icon="send" colors={colors} />
        <StatCard label="Reviewing" value={underReview} color={colors.warning} icon="eye" colors={colors} />
        <StatCard label="Admitted" value={admitted} color={colors.success} icon="check-circle" colors={colors} />
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Upcoming Deadlines
          </Text>
          <Pressable onPress={() => router.push('/(tabs)/universities')}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
          </Pressable>
        </View>

        {upcomingDeadlines.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="calendar" size={28} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No urgent deadlines
            </Text>
          </View>
        ) : (
          upcomingDeadlines.map(u => {
            const days = Math.ceil((new Date(u.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
            const urgent = days <= 7;
            return (
              <Pressable
                key={u.id}
                onPress={() => router.push(`/university/${u.id}`)}
                style={({ pressed }) => [
                  styles.deadlineRow,
                  { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.9 : 1 },
                ]}
              >
                <View style={[styles.colorDot, { backgroundColor: u.primaryColor }]} />
                <View style={styles.deadlineInfo}>
                  <Text style={[styles.deadlineUni, { color: colors.foreground }]} numberOfLines={1}>
                    {u.name}
                  </Text>
                  <Text style={[styles.deadlineDate, { color: colors.mutedForeground }]}>
                    {new Date(u.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </Text>
                </View>
                <View style={[
                  styles.daysBadge,
                  { backgroundColor: urgent ? colors.accent + '18' : colors.warning + '18' }
                ]}>
                  <Text style={[
                    styles.daysText,
                    { color: urgent ? colors.accent : colors.warning }
                  ]}>
                    {days}d
                  </Text>
                </View>
              </Pressable>
            );
          })
        )}
      </View>

      {submitted > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              My Applications
            </Text>
            <Pressable onPress={() => router.push('/(tabs)/applications')}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>View all</Text>
            </Pressable>
          </View>
          <Pressable
            onPress={() => router.push('/(tabs)/applications')}
            style={({ pressed }) => [
              styles.appsSummary,
              { backgroundColor: colors.secondary, opacity: pressed ? 0.9 : 1 },
            ]}
          >
            <Text style={[styles.appsSummaryText, { color: colors.primary }]}>
              {applications.length} application{applications.length !== 1 ? 's' : ''} submitted
            </Text>
            <Feather name="arrow-right" size={16} color={colors.primary} />
          </Pressable>
        </View>
      )}

      <View style={styles.section}>
        <View style={[styles.quickActions, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, marginBottom: 12 }]}>
            Quick Actions
          </Text>
          <View style={styles.actionsGrid}>
            <QuickAction
              icon="search"
              label="Find Universities"
              color={colors.primary}
              onPress={() => router.push('/(tabs)/universities')}
              colors={colors}
            />
            <QuickAction
              icon="file-text"
              label="My Applications"
              color="#3B82F6"
              onPress={() => router.push('/(tabs)/applications')}
              colors={colors}
            />
            <QuickAction
              icon="user"
              label="Edit Profile"
              color="#8B5CF6"
              onPress={() => router.push('/(tabs)/profile')}
              colors={colors}
            />
            <QuickAction
              icon="award"
              label="Top Ranked"
              color="#F59E0B"
              onPress={() => router.push('/(tabs)/universities')}
              colors={colors}
            />
          </View>
        </View>
      </View>

      <Pressable
        onPress={() => router.push('/portal')}
        style={({ pressed }) => [
          styles.portalBanner,
          { opacity: pressed ? 0.92 : 1 },
        ]}
      >
        <View style={styles.portalLeft}>
          <View style={[styles.portalIconBox, { backgroundColor: '#ffffff25' }]}>
            <Feather name="shield" size={22} color="#fff" />
          </View>
          <View>
            <Text style={styles.portalTitle}>University Portal</Text>
            <Text style={styles.portalSub}>For admissions offices</Text>
          </View>
        </View>
        <Feather name="arrow-right" size={18} color="#fff" />
      </Pressable>
    </ScrollView>
  );
}

function StatCard({ label, value, color, icon, colors }: {
  label: string; value: number; color: string; icon: string; colors: any;
}) {
  return (
    <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.statIcon, { backgroundColor: color + '18' }]}>
        <Feather name={icon as any} size={16} color={color} />
      </View>
      <Text style={[styles.statValue, { color: colors.foreground }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

function QuickAction({ icon, label, color, onPress, colors }: {
  icon: string; label: string; color: string; onPress: () => void; colors: any;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionItem,
        { backgroundColor: color + '12', opacity: pressed ? 0.8 : 1 },
      ]}
    >
      <View style={[styles.actionIcon, { backgroundColor: color + '20' }]}>
        <Feather name={icon as any} size={18} color={color} />
      </View>
      <Text style={[styles.actionLabel, { color: colors.foreground }]} numberOfLines={2}>
        {label}
      </Text>
    </Pressable>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning,';
  if (h < 17) return 'Good afternoon,';
  return 'Good evening,';
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 16 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  greeting: { fontSize: 13, fontWeight: '500' },
  name: { fontSize: 24, fontWeight: '800', marginTop: 2 },
  flagBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flagEmoji: { fontSize: 22 },
  completionCard: {
    borderRadius: 14,
    padding: 16,
    gap: 8,
  },
  completionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  completionTitle: { color: '#fff', fontWeight: '700', fontSize: 15 },
  completionSub: { color: '#ffffff99', fontSize: 13 },
  progressBar: {
    height: 4,
    backgroundColor: '#ffffff30',
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 2,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 11, fontWeight: '500' },
  section: { gap: 10 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: { fontSize: 17, fontWeight: '700' },
  seeAll: { fontSize: 14, fontWeight: '600' },
  emptyCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: { fontSize: 14 },
  deadlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  deadlineInfo: { flex: 1 },
  deadlineUni: { fontSize: 14, fontWeight: '600' },
  deadlineDate: { fontSize: 12, marginTop: 2 },
  daysBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  daysText: { fontSize: 12, fontWeight: '700' },
  appsSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    padding: 14,
  },
  appsSummaryText: { fontSize: 15, fontWeight: '600' },
  quickActions: {
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  actionItem: {
    width: '47%',
    borderRadius: 12,
    padding: 12,
    gap: 8,
    alignItems: 'center',
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  portalBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    padding: 16,
    backgroundColor: '#1B3A2E',
  },
  portalLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  portalIconBox: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  portalTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
  portalSub: { color: '#ffffff70', fontSize: 12, marginTop: 2 },
});
