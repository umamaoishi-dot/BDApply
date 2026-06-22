import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import React, { useEffect } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import UNIVERSITIES from '@/constants/universities';

const ADMISSION_LABELS: Record<string, string> = {
  'written-test': 'Written Test',
  'gpa-based': 'GPA Based',
  'interview': 'Interview',
};

export default function UniversityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const navigation = useNavigation();
  const { hasApplied, profile } = useApp();

  const university = UNIVERSITIES.find(u => u.id === id);

  useEffect(() => {
    if (university) {
      navigation.setOptions({ title: university.shortName });
    }
  }, [university, navigation]);

  if (!university) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.foreground }]}>University not found</Text>
      </View>
    );
  }

  const applied = hasApplied(university.id);
  const days = Math.ceil((new Date(university.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const deadlinePassed = days <= 0;
  const deadlineColor = days <= 7 ? colors.accent : days <= 30 ? colors.warning : colors.success;

  const handleApply = () => {
    if (applied) {
      Alert.alert('Already Applied', `You have already submitted an application to ${university.name}.`);
      return;
    }
    if (!profile.name || !profile.hscGPA) {
      Alert.alert(
        'Profile Incomplete',
        'Please complete your profile with HSC results before applying.',
        [
          { text: 'Go to Profile', onPress: () => router.push('/(tabs)/profile') },
          { text: 'Cancel', style: 'cancel' },
        ]
      );
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push(`/apply/${university.id}`);
  };

  const userHSCGPA = parseFloat(profile.hscGPA || '0');
  const userSSCGPA = parseFloat(profile.sscGPA || '0');
  const meetsGPA = userHSCGPA >= university.minHSCGPA && userSSCGPA >= university.minSSCGPA;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.banner, { backgroundColor: university.primaryColor }]}>
          <View style={[styles.shortBadge, { backgroundColor: '#ffffff30' }]}>
            <Text style={styles.shortText}>{university.shortName}</Text>
          </View>
          <Text style={styles.bannerName}>{university.name}</Text>
          <View style={styles.bannerMeta}>
            <Feather name="map-pin" size={13} color="#ffffff99" />
            <Text style={styles.bannerMetaText}>{university.location}</Text>
            <Text style={styles.bannerMetaDot}>·</Text>
            <Text style={styles.bannerMetaText}>Est. {university.established}</Text>
          </View>
          <View style={styles.bannerBadges}>
            <View style={styles.bannerBadge}>
              <Text style={styles.bannerBadgeText}>
                {university.type === 'public' ? 'Public University' : 'Private University'}
              </Text>
            </View>
            <View style={styles.bannerBadge}>
              <Text style={styles.bannerBadgeText}>Rank #{university.ranking}</Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>About</Text>
            <Text style={[styles.description, { color: colors.mutedForeground }]}>
              {university.description}
            </Text>
          </View>

          <View style={styles.statsGrid}>
            <StatBox label="Total Seats" value={university.totalSeats.toLocaleString()} icon="users" color={colors.info} colors={colors} />
            <StatBox label="App. Fee" value={`৳${university.applicationFee}`} icon="credit-card" color={colors.primary} colors={colors} />
            <StatBox label="Min SSC" value={university.minSSCGPA.toFixed(1)} icon="bar-chart-2" color={colors.warning} colors={colors} />
            <StatBox label="Min HSC" value={university.minHSCGPA.toFixed(1)} icon="trending-up" color={colors.success} colors={colors} />
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Deadline</Text>
            <View style={styles.deadlineRow}>
              <Feather name="calendar" size={16} color={deadlineColor} />
              <Text style={[styles.deadlineDate, { color: colors.foreground }]}>
                {new Date(university.deadline).toLocaleDateString('en-GB', {
                  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
                })}
              </Text>
            </View>
            {!deadlinePassed && (
              <View style={[styles.daysChip, { backgroundColor: deadlineColor + '18' }]}>
                <Text style={[styles.daysText, { color: deadlineColor }]}>
                  {days} day{days !== 1 ? 's' : ''} remaining
                </Text>
              </View>
            )}
            {deadlinePassed && (
              <View style={[styles.daysChip, { backgroundColor: colors.destructive + '18' }]}>
                <Text style={[styles.daysText, { color: colors.destructive }]}>Deadline has passed</Text>
              </View>
            )}
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Admission Process</Text>
            <View style={styles.tags}>
              {university.admissionTypes.map(t => (
                <View key={t} style={[styles.tag, { backgroundColor: colors.secondary }]}>
                  <Text style={[styles.tagText, { color: colors.primary }]}>{ADMISSION_LABELS[t]}</Text>
                </View>
              ))}
            </View>
            {university.admissionTest && (
              <Text style={[styles.testName, { color: colors.mutedForeground }]}>
                Test: {university.admissionTest}
              </Text>
            )}
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Subject Groups</Text>
            <View style={styles.tags}>
              {university.subjectGroups.map(g => (
                <View key={g} style={[styles.tag, { backgroundColor: colors.muted }]}>
                  <Text style={[styles.tagText, { color: colors.foreground }]}>
                    {g.charAt(0).toUpperCase() + g.slice(1)}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>
              Available Programmes ({university.programs.length})
            </Text>
            {university.programs.map((p, i) => (
              <View key={i} style={[styles.programRow, i > 0 && { borderTopColor: colors.border, borderTopWidth: 1 }]}>
                <Feather name="chevron-right" size={14} color={university.primaryColor} />
                <Text style={[styles.programText, { color: colors.foreground }]}>{p}</Text>
              </View>
            ))}
          </View>

          {profile.hscGPA !== '' && (
            <View style={[
              styles.eligibilityCard,
              {
                backgroundColor: meetsGPA ? colors.success + '12' : colors.accent + '12',
                borderColor: meetsGPA ? colors.success + '40' : colors.accent + '40',
              }
            ]}>
              <Feather
                name={meetsGPA ? 'check-circle' : 'alert-circle'}
                size={18}
                color={meetsGPA ? colors.success : colors.accent}
              />
              <View style={{ flex: 1 }}>
                <Text style={[styles.eligTitle, { color: meetsGPA ? colors.success : colors.accent }]}>
                  {meetsGPA ? 'You meet the GPA requirements' : 'GPA requirement not met'}
                </Text>
                <Text style={[styles.eligSub, { color: colors.mutedForeground }]}>
                  Required: SSC {university.minSSCGPA} / HSC {university.minHSCGPA} · Your GPA: SSC {profile.sscGPA || '—'} / HSC {profile.hscGPA || '—'}
                </Text>
              </View>
            </View>
          )}

          <View style={styles.bottomSpacer} />
        </View>
      </ScrollView>

      <View style={[styles.applyBar, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        {applied ? (
          <View style={[styles.applyBtn, { backgroundColor: colors.success }]}>
            <Feather name="check-circle" size={18} color="#fff" />
            <Text style={styles.applyBtnText}>Application Submitted</Text>
          </View>
        ) : (
          <Pressable
            onPress={handleApply}
            disabled={deadlinePassed}
            style={({ pressed }) => [
              styles.applyBtn,
              {
                backgroundColor: deadlinePassed ? colors.muted : university.primaryColor,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <Text style={[styles.applyBtnText, deadlinePassed && { color: colors.mutedForeground }]}>
              {deadlinePassed ? 'Application Closed' : `Apply Now · ৳${university.applicationFee}`}
            </Text>
            {!deadlinePassed && <Feather name="arrow-right" size={18} color="#fff" />}
          </Pressable>
        )}
      </View>
    </View>
  );
}

function StatBox({ label, value, icon, color, colors }: {
  label: string; value: string; icon: string; color: string; colors: any;
}) {
  return (
    <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.statIcon, { backgroundColor: color + '18' }]}>
        <Feather name={icon as any} size={14} color={color} />
      </View>
      <Text style={[styles.statValue, { color: colors.foreground }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: { fontSize: 16 },
  scroll: { paddingBottom: 100 },
  banner: { padding: 20, gap: 8, paddingTop: 28 },
  shortBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  shortText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  bannerName: { color: '#fff', fontSize: 22, fontWeight: '800', lineHeight: 28 },
  bannerMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  bannerMetaText: { color: '#ffffff99', fontSize: 13 },
  bannerMetaDot: { color: '#ffffff50', fontSize: 13 },
  bannerBadges: { flexDirection: 'row', gap: 8, marginTop: 4 },
  bannerBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#ffffff20',
  },
  bannerBadgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  body: { padding: 16, gap: 12 },
  card: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 10 },
  cardTitle: { fontSize: 15, fontWeight: '700' },
  description: { fontSize: 14, lineHeight: 21 },
  statsGrid: { flexDirection: 'row', gap: 10 },
  statBox: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    alignItems: 'center',
    gap: 6,
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: { fontSize: 14, fontWeight: '800' },
  statLabel: { fontSize: 10, fontWeight: '500', textAlign: 'center' },
  deadlineRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  deadlineDate: { fontSize: 14, fontWeight: '600', flex: 1 },
  daysChip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  daysText: { fontSize: 13, fontWeight: '700' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  tagText: { fontSize: 13, fontWeight: '600' },
  testName: { fontSize: 13, marginTop: 4 },
  programRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 9,
  },
  programText: { fontSize: 14 },
  eligibilityCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  eligTitle: { fontSize: 14, fontWeight: '700' },
  eligSub: { fontSize: 12, marginTop: 2 },
  bottomSpacer: { height: 20 },
  applyBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
  },
  applyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    paddingVertical: 16,
  },
  applyBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
