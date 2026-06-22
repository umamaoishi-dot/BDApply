import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useApp, type ApplicationStatus } from '@/context/AppContext';
import { usePortal } from '@/context/PortalContext';
import { useColors } from '@/hooks/useColors';
import UNIVERSITIES from '@/constants/universities';

const STATUS_OPTIONS: { key: ApplicationStatus; label: string; icon: string; color: string }[] = [
  { key: 'submitted', label: 'Submitted', icon: 'send', color: '#3B82F6' },
  { key: 'under-review', label: 'Under Review', icon: 'eye', color: '#F59E0B' },
  { key: 'admitted', label: 'Admit', icon: 'check-circle', color: '#10B981' },
  { key: 'waitlisted', label: 'Waitlist', icon: 'clock', color: '#8B5CF6' },
  { key: 'rejected', label: 'Reject', icon: 'x-circle', color: '#EF4444' },
];

export default function ApplicantDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const navigation = useNavigation();
  const { applications, updateApplicationStatus, updateApplicationNote } = useApp();
  const { activeUniversityId } = usePortal();
  const [note, setNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const app = applications.find(a => a.id === id);
  const uni = UNIVERSITIES.find(u => u.id === activeUniversityId);
  const tint = uni?.primaryColor ?? '#006A4E';

  useEffect(() => {
    if (app) {
      navigation.setOptions({ title: app.studentName || 'Applicant' });
      setNote(app.portalNote || '');
    }
  }, [app, navigation]);

  if (!app) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={[{ color: colors.foreground }]}>Application not found</Text>
      </View>
    );
  }

  const handleStatusChange = (status: ApplicationStatus) => {
    if (status === app.status) return;
    const label = STATUS_OPTIONS.find(s => s.key === status)?.label ?? status;
    Alert.alert(
      'Update Status',
      `Change status to "${label}" for ${app.studentName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            await updateApplicationStatus(app.id, status);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const handleSaveNote = async () => {
    setSavingNote(true);
    await updateApplicationNote(app.id, note);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSavingNote(false);
  };

  const appliedDate = new Date(app.appliedAt).toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  const currentStatus = STATUS_OPTIONS.find(s => s.key === app.status);
  const userSSCGPA = parseFloat(app.sscGPA || '0');
  const userHSCGPA = parseFloat(app.hscGPA || '0');
  const meetsSSC = userSSCGPA >= (uni?.minSSCGPA ?? 0);
  const meetsHSC = userHSCGPA >= (uni?.minHSCGPA ?? 0);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={[styles.header, { backgroundColor: tint }]}>
        <View style={[styles.avatar, { backgroundColor: '#ffffff25' }]}>
          <Text style={styles.avatarText}>
            {(app.studentName || '?').charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={styles.studentName}>{app.studentName || 'Unknown'}</Text>
        <Text style={styles.studentProgram}>{app.program}</Text>
        <View style={styles.headerBadges}>
          <View style={[styles.statusBadge, { backgroundColor: currentStatus?.color + '30' }]}>
            <Feather name={currentStatus?.icon as any ?? 'circle'} size={12} color="#fff" />
            <Text style={styles.statusBadgeText}>{currentStatus?.label}</Text>
          </View>
          <View style={styles.dateBadge}>
            <Text style={styles.dateBadgeText}>Applied {new Date(app.appliedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</Text>
          </View>
        </View>
      </View>

      <View style={styles.body}>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Update Application Status</Text>
          <View style={styles.statusGrid}>
            {STATUS_OPTIONS.map(s => (
              <Pressable
                key={s.key}
                onPress={() => handleStatusChange(s.key)}
                style={({ pressed }) => [
                  styles.statusBtn,
                  {
                    backgroundColor: app.status === s.key ? s.color : s.color + '12',
                    borderColor: app.status === s.key ? s.color : s.color + '30',
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <Feather name={s.icon as any} size={16} color={app.status === s.key ? '#fff' : s.color} />
                <Text style={[styles.statusBtnText, { color: app.status === s.key ? '#fff' : s.color }]}>
                  {s.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Academic Performance</Text>
          <View style={styles.gpaRow}>
            <GPABox
              label="HSC GPA"
              gpa={app.hscGPA}
              board={app.hscBoard}
              year={app.hscYear}
              group={app.hscGroup}
              passes={meetsHSC}
              min={uni?.minHSCGPA}
              tint={tint}
              colors={colors}
            />
            <GPABox
              label="SSC GPA"
              gpa={app.sscGPA}
              board={app.sscBoard}
              year={app.sscYear}
              group={app.sscGroup}
              passes={meetsSSC}
              min={uni?.minSSCGPA}
              tint={tint}
              colors={colors}
            />
          </View>
          <View style={[styles.instituteRow, { borderTopColor: colors.border }]}>
            <Feather name="book-open" size={13} color={colors.mutedForeground} />
            <Text style={[styles.instituteText, { color: colors.mutedForeground }]}>
              HSC: {app.hscInstitute || '—'}
            </Text>
          </View>
          <View style={styles.instituteRow}>
            <Feather name="book" size={13} color={colors.mutedForeground} />
            <Text style={[styles.instituteText, { color: colors.mutedForeground }]}>
              SSC: {app.sscInstitute || '—'}
            </Text>
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Personal Information</Text>
          <DetailRow label="Full Name" value={app.studentName || '—'} colors={colors} />
          <DetailRow label="Phone" value={app.studentPhone || '—'} colors={colors} />
          <DetailRow label="Email" value={app.studentEmail || '—'} colors={colors} />
          <DetailRow label="Date of Birth" value={app.studentDOB || '—'} colors={colors} />
          <DetailRow label="Father's Name" value={app.fatherName || '—'} colors={colors} />
          <DetailRow label="Mother's Name" value={app.motherName || '—'} colors={colors} />
          <DetailRow label="District" value={app.studentDistrict || '—'} colors={colors} />
          <DetailRow label="Division" value={app.studentDivision || '—'} colors={colors} />
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Application Details</Text>
          <DetailRow label="Programme" value={app.program} colors={colors} />
          <DetailRow label="Applied On" value={appliedDate} colors={colors} />
          <DetailRow label="Application Fee" value={`৳${app.applicationFee.toLocaleString()}`} colors={colors} />
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Admissions Note</Text>
          <Text style={[styles.noteHint, { color: colors.mutedForeground }]}>
            Internal notes — only visible to your institution
          </Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Add notes about this applicant..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={4}
            style={[
              styles.noteInput,
              { color: colors.foreground, backgroundColor: colors.background, borderColor: colors.border },
            ]}
          />
          <Pressable
            onPress={handleSaveNote}
            style={({ pressed }) => [
              styles.saveNoteBtn,
              { backgroundColor: tint, opacity: pressed ? 0.9 : 1 },
            ]}
          >
            <Text style={styles.saveNoteBtnText}>{savingNote ? 'Saving...' : 'Save Note'}</Text>
          </Pressable>
        </View>

        <View style={{ height: 24 }} />
      </View>
    </ScrollView>
  );
}

function GPABox({ label, gpa, board, year, group, passes, min, tint, colors }: {
  label: string; gpa: string; board: string; year: string; group: string;
  passes: boolean; min?: number; tint: string; colors: any;
}) {
  const color = gpa ? (passes ? '#10B981' : '#EF4444') : '#9CA3AF';
  return (
    <View style={[styles.gpaBox, { backgroundColor: color + '10', borderColor: color + '30' }]}>
      <View style={styles.gpaTop}>
        <Text style={[styles.gpaLabel, { color: colors.mutedForeground }]}>{label}</Text>
        <Feather name={passes ? 'check-circle' : gpa ? 'alert-circle' : 'minus-circle'} size={14} color={color} />
      </View>
      <Text style={[styles.gpaValue, { color: colors.foreground }]}>{gpa || '—'}</Text>
      <Text style={[styles.gpaSub, { color: colors.mutedForeground }]}>
        {[board, year].filter(Boolean).join(' · ') || '—'}
      </Text>
      {group && (
        <Text style={[styles.gpaSub, { color: colors.mutedForeground }]}>
          {group.charAt(0).toUpperCase() + group.slice(1)}
        </Text>
      )}
      {min !== undefined && (
        <Text style={[styles.gpaMin, { color: color }]}>
          {passes ? 'Meets' : `Min: ${min}`}
        </Text>
      )}
    </View>
  );
}

function DetailRow({ label, value, colors }: { label: string; value: string; colors: any }) {
  return (
    <View style={[styles.detailRow, { borderTopColor: colors.border }]}>
      <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.detailValue, { color: colors.foreground }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { paddingBottom: 40 },
  header: { padding: 20, paddingTop: 28, alignItems: 'center', gap: 6 },
  avatar: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  avatarText: { color: '#fff', fontSize: 32, fontWeight: '900' },
  studentName: { color: '#fff', fontSize: 22, fontWeight: '800' },
  studentProgram: { color: '#ffffff80', fontSize: 13 },
  headerBadges: { flexDirection: 'row', gap: 8, marginTop: 4 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  statusBadgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  dateBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#ffffff20',
  },
  dateBadgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  body: { padding: 16, gap: 12 },
  card: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 10 },
  cardTitle: { fontSize: 15, fontWeight: '700' },
  statusGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statusBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  statusBtnText: { fontSize: 13, fontWeight: '700' },
  gpaRow: { flexDirection: 'row', gap: 10 },
  gpaBox: { flex: 1, borderRadius: 12, borderWidth: 1, padding: 12, gap: 3 },
  gpaTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  gpaLabel: { fontSize: 11, fontWeight: '600' },
  gpaValue: { fontSize: 24, fontWeight: '900', marginTop: 2 },
  gpaSub: { fontSize: 11 },
  gpaMin: { fontSize: 11, fontWeight: '700', marginTop: 2 },
  instituteRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 8, borderTopWidth: 1 },
  instituteText: { fontSize: 12, flex: 1 },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 10,
    borderTopWidth: 1,
    gap: 8,
  },
  detailLabel: { fontSize: 13, flex: 1 },
  detailValue: { fontSize: 13, fontWeight: '600', flex: 1, textAlign: 'right' },
  noteHint: { fontSize: 12, marginTop: -4 },
  noteInput: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    fontSize: 14,
    minHeight: 90,
    textAlignVertical: 'top',
  },
  saveNoteBtn: { borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  saveNoteBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
