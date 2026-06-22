import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
  Linking,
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

const ADMISSION_LABELS: Record<string, string> = {
  'written-test': 'Written Test',
  'gpa-based': 'GPA Based',
  'interview': 'Interview',
};

export default function PortalProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { applications } = useApp();
  const { activeUniversityId, logout } = usePortal();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : 0;

  const uni = UNIVERSITIES.find(u => u.id === activeUniversityId);
  const tint = uni?.primaryColor ?? '#006A4E';
  const myApps = applications.filter(a => a.universityId === activeUniversityId);
  const admittedCount = myApps.filter(a => a.status === 'admitted').length;
  const acceptanceRate = myApps.length > 0 ? Math.round((admittedCount / myApps.length) * 100) : 0;

  const deadline = uni?.deadline
    ? new Date(uni.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : '—';

  if (!uni) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.foreground }}>University not found</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPad + 12, paddingBottom: 90 + bottomPad }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.banner, { backgroundColor: tint }]}>
        <View style={[styles.uniInitial, { backgroundColor: '#ffffff25' }]}>
          <Text style={styles.initialText}>{uni.shortName.charAt(0)}</Text>
        </View>
        <Text style={styles.uniShort}>{uni.shortName}</Text>
        <Text style={styles.uniName}>{uni.name}</Text>
        <View style={styles.bannerMeta}>
          <Feather name="map-pin" size={13} color="#ffffff80" />
          <Text style={styles.bannerMetaText}>{uni.location}, {uni.division} Division</Text>
        </View>
        <View style={styles.bannerBadges}>
          <View style={styles.bannerBadge}>
            <Text style={styles.bannerBadgeText}>
              {uni.type === 'public' ? 'Public University' : 'Private University'}
            </Text>
          </View>
          <View style={styles.bannerBadge}>
            <Text style={styles.bannerBadgeText}>Est. {uni.established}</Text>
          </View>
          <View style={styles.bannerBadge}>
            <Text style={styles.bannerBadgeText}>Rank #{uni.ranking}</Text>
          </View>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.statsRow}>
          <MiniStat label="Total Applications" value={myApps.length.toString()} color={tint} icon="inbox" colors={colors} />
          <MiniStat label="Admitted" value={admittedCount.toString()} color="#10B981" icon="check-circle" colors={colors} />
          <MiniStat label="Acceptance" value={`${acceptanceRate}%`} color="#8B5CF6" icon="percent" colors={colors} />
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>About</Text>
          <Text style={[styles.desc, { color: colors.mutedForeground }]}>{uni.description}</Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Admission Details</Text>
          <InfoRow label="Application Fee" value={`৳${uni.applicationFee.toLocaleString()}`} colors={colors} />
          <InfoRow label="Application Deadline" value={deadline} colors={colors} />
          <InfoRow label="Min SSC GPA" value={uni.minSSCGPA.toFixed(2)} colors={colors} />
          <InfoRow label="Min HSC GPA" value={uni.minHSCGPA.toFixed(2)} colors={colors} />
          <InfoRow label="Total Seats" value={uni.totalSeats.toLocaleString()} colors={colors} />
          {uni.admissionTest && (
            <InfoRow label="Admission Test" value={uni.admissionTest} colors={colors} />
          )}
          <View style={[styles.infoRow, { borderTopColor: colors.border }]}>
            <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Admission Process</Text>
            <View style={styles.tags}>
              {uni.admissionTypes.map(t => (
                <View key={t} style={[styles.tag, { backgroundColor: tint + '18' }]}>
                  <Text style={[styles.tagText, { color: tint }]}>{ADMISSION_LABELS[t]}</Text>
                </View>
              ))}
            </View>
          </View>
          <View style={[styles.infoRow, { borderTopColor: colors.border }]}>
            <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Subject Groups</Text>
            <View style={styles.tags}>
              {uni.subjectGroups.map(g => (
                <View key={g} style={[styles.tag, { backgroundColor: colors.muted }]}>
                  <Text style={[styles.tagText, { color: colors.foreground }]}>
                    {g.charAt(0).toUpperCase() + g.slice(1)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>
            Programmes Offered ({uni.programs.length})
          </Text>
          {uni.programs.map((p, i) => (
            <View
              key={i}
              style={[styles.programRow, i > 0 && { borderTopColor: colors.border, borderTopWidth: 1 }]}
            >
              <Feather name="chevron-right" size={14} color={tint} />
              <Text style={[styles.programText, { color: colors.foreground }]}>{p}</Text>
            </View>
          ))}
        </View>

        <Pressable
          onPress={() => Linking.openURL(`https://${uni.website}`)}
          style={[styles.websiteBtn, { borderColor: tint, backgroundColor: tint + '10' }]}
        >
          <Feather name="globe" size={16} color={tint} />
          <Text style={[styles.websiteText, { color: tint }]}>{uni.website}</Text>
          <Feather name="external-link" size={14} color={tint} />
        </Pressable>

        <Pressable
          onPress={async () => { await logout(); router.replace('/'); }}
          style={[styles.logoutBtn, { borderColor: colors.destructive }]}
        >
          <Feather name="log-out" size={16} color={colors.destructive} />
          <Text style={[styles.logoutText, { color: colors.destructive }]}>Sign out of Portal</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function MiniStat({ label, value, color, icon, colors }: {
  label: string; value: string; color: string; icon: string; colors: any;
}) {
  return (
    <View style={[styles.miniStat, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.miniIcon, { backgroundColor: color + '18' }]}>
        <Feather name={icon as any} size={13} color={color} />
      </View>
      <Text style={[styles.miniValue, { color: colors.foreground }]}>{value}</Text>
      <Text style={[styles.miniLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

function InfoRow({ label, value, colors }: { label: string; value: string; colors: any }) {
  return (
    <View style={[styles.infoRow, { borderTopColor: colors.border }]}>
      <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.infoValue, { color: colors.foreground }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { gap: 0 },
  banner: { padding: 20, paddingTop: 28, gap: 6, alignItems: 'center' },
  uniInitial: { width: 72, height: 72, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  initialText: { color: '#fff', fontSize: 28, fontWeight: '900' },
  uniShort: { color: '#ffffff80', fontSize: 12, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  uniName: { color: '#fff', fontSize: 20, fontWeight: '800', textAlign: 'center', lineHeight: 26 },
  bannerMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  bannerMetaText: { color: '#ffffff80', fontSize: 12 },
  bannerBadges: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginTop: 4 },
  bannerBadge: { backgroundColor: '#ffffff20', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  bannerBadgeText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  body: { padding: 16, gap: 12 },
  statsRow: { flexDirection: 'row', gap: 10 },
  miniStat: { flex: 1, borderRadius: 12, borderWidth: 1, padding: 12, alignItems: 'center', gap: 5 },
  miniIcon: { width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  miniValue: { fontSize: 18, fontWeight: '800' },
  miniLabel: { fontSize: 10, textAlign: 'center' },
  card: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 2 },
  cardTitle: { fontSize: 15, fontWeight: '700', marginBottom: 8 },
  desc: { fontSize: 14, lineHeight: 21 },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 10,
    borderTopWidth: 1,
    gap: 8,
  },
  infoLabel: { fontSize: 13, flex: 1 },
  infoValue: { fontSize: 13, fontWeight: '600', textAlign: 'right', flex: 1 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, flex: 1, justifyContent: 'flex-end' },
  tag: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 7 },
  tagText: { fontSize: 12, fontWeight: '600' },
  programRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 9 },
  programText: { fontSize: 14 },
  websiteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  websiteText: { fontSize: 14, fontWeight: '600' },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  logoutText: { fontSize: 14, fontWeight: '600' },
});
