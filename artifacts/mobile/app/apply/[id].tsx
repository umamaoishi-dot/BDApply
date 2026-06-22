import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import React, { useEffect, useState } from 'react';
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

export default function ApplyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const navigation = useNavigation();
  const { profile, addApplication, hasApplied } = useApp();
  const [selectedProgram, setSelectedProgram] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const university = UNIVERSITIES.find(u => u.id === id);

  useEffect(() => {
    if (university) {
      navigation.setOptions({ title: `Apply to ${university.shortName}` });
    }
  }, [university, navigation]);

  if (!university) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.foreground }]}>University not found</Text>
      </View>
    );
  }

  if (hasApplied(university.id)) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <View style={[styles.successIcon, { backgroundColor: colors.success + '18' }]}>
          <Feather name="check-circle" size={48} color={colors.success} />
        </View>
        <Text style={[styles.successTitle, { color: colors.foreground }]}>Already Applied</Text>
        <Text style={[styles.successSub, { color: colors.mutedForeground }]}>
          You have already applied to {university.name}
        </Text>
        <Pressable
          onPress={() => router.push('/(tabs)/applications')}
          style={[styles.backBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={styles.backBtnText}>View Applications</Text>
        </Pressable>
      </View>
    );
  }

  const handleSubmit = async () => {
    if (!selectedProgram) {
      Alert.alert('Select Programme', 'Please select a programme to apply for.');
      return;
    }

    Alert.alert(
      'Confirm Application',
      `Submit application to ${university.name} for ${selectedProgram}?\n\nApplication fee: ৳${university.applicationFee.toLocaleString()}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Submit',
          onPress: async () => {
            setSubmitting(true);
            await addApplication({
              universityId: university.id,
              universityName: university.name,
              universityShortName: university.shortName,
              program: selectedProgram,
              status: 'submitted',
              deadline: university.deadline,
              applicationFee: university.applicationFee,
              primaryColor: university.primaryColor,
              studentName: profile.name,
              studentPhone: profile.phone,
              studentEmail: profile.email,
              studentDistrict: profile.district,
              studentDivision: profile.division,
              studentDOB: profile.dateOfBirth,
              fatherName: profile.fatherName,
              motherName: profile.motherName,
              sscGPA: profile.sscGPA,
              sscBoard: profile.sscBoard,
              sscGroup: profile.sscGroup,
              sscYear: profile.sscYear,
              sscInstitute: profile.sscInstitute,
              hscGPA: profile.hscGPA,
              hscBoard: profile.hscBoard,
              hscGroup: profile.hscGroup,
              hscYear: profile.hscYear,
              hscInstitute: profile.hscInstitute,
            });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setSubmitting(false);
            router.replace('/(tabs)/applications');
          },
        },
      ]
    );
  };

  const userHSCGPA = parseFloat(profile.hscGPA || '0');
  const userSSCGPA = parseFloat(profile.sscGPA || '0');
  const meetsGPA = userHSCGPA >= university.minHSCGPA && userSSCGPA >= university.minSSCGPA;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.uniHeader, { backgroundColor: university.primaryColor }]}>
          <Text style={styles.uniName}>{university.name}</Text>
          <Text style={styles.uniLocation}>{university.location}</Text>
        </View>

        <View style={styles.body}>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Applicant Details</Text>
            <DetailRow label="Name" value={profile.name || '—'} colors={colors} />
            <DetailRow label="Phone" value={profile.phone || '—'} colors={colors} />
            <DetailRow label="Email" value={profile.email || '—'} colors={colors} />
            <DetailRow label="SSC GPA" value={profile.sscGPA ? `${profile.sscGPA} (${profile.sscBoard} Board)` : '—'} colors={colors} />
            <DetailRow label="HSC GPA" value={profile.hscGPA ? `${profile.hscGPA} (${profile.hscBoard} Board)` : '—'} colors={colors} />
          </View>

          {!meetsGPA && (
            <View style={[styles.warningCard, { backgroundColor: colors.warning + '12', borderColor: colors.warning + '30' }]}>
              <Feather name="alert-triangle" size={16} color={colors.warning} />
              <Text style={[styles.warningText, { color: colors.warning }]}>
                Your GPA may not meet requirements (Min SSC {university.minSSCGPA} / HSC {university.minHSCGPA})
              </Text>
            </View>
          )}

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Select Programme
            </Text>
            <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
              Choose the programme you want to apply for
            </Text>
            {university.programs.map((p, i) => (
              <Pressable
                key={i}
                onPress={() => {
                  setSelectedProgram(p);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                style={[
                  styles.programOption,
                  {
                    backgroundColor: selectedProgram === p
                      ? university.primaryColor + '12'
                      : colors.background,
                    borderColor: selectedProgram === p
                      ? university.primaryColor
                      : colors.border,
                  },
                ]}
              >
                <View style={[
                  styles.radio,
                  {
                    borderColor: selectedProgram === p ? university.primaryColor : colors.border,
                    backgroundColor: selectedProgram === p ? university.primaryColor : 'transparent',
                  }
                ]}>
                  {selectedProgram === p && (
                    <View style={styles.radioInner} />
                  )}
                </View>
                <Text style={[
                  styles.programOptionText,
                  { color: selectedProgram === p ? university.primaryColor : colors.foreground }
                ]}>
                  {p}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={[styles.feeCard, { backgroundColor: colors.secondary, borderColor: colors.primary + '30' }]}>
            <View style={styles.feeRow}>
              <Text style={[styles.feeLabel, { color: colors.mutedForeground }]}>Application Fee</Text>
              <Text style={[styles.feeValue, { color: colors.primary }]}>
                ৳{university.applicationFee.toLocaleString()}
              </Text>
            </View>
            <Text style={[styles.feeNote, { color: colors.mutedForeground }]}>
              Fee is non-refundable. Payment is processed at the university office.
            </Text>
          </View>

          <View style={{ height: 20 }} />
        </View>
      </ScrollView>

      <View style={[styles.submitBar, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <Pressable
          onPress={handleSubmit}
          disabled={submitting || !selectedProgram}
          style={({ pressed }) => [
            styles.submitBtn,
            {
              backgroundColor: !selectedProgram ? colors.muted : university.primaryColor,
              opacity: pressed ? 0.9 : 1,
            },
          ]}
        >
          <Text style={[
            styles.submitText,
            !selectedProgram && { color: colors.mutedForeground }
          ]}>
            {submitting ? 'Submitting...' : 'Submit Application'}
          </Text>
          {!submitting && selectedProgram && (
            <Feather name="send" size={16} color="#fff" />
          )}
        </Pressable>
      </View>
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
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 32 },
  errorText: { fontSize: 16 },
  successIcon: { width: 96, height: 96, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  successTitle: { fontSize: 22, fontWeight: '800' },
  successSub: { fontSize: 14, textAlign: 'center' },
  backBtn: { paddingHorizontal: 28, paddingVertical: 14, borderRadius: 12, marginTop: 8 },
  backBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  scroll: { paddingBottom: 110 },
  uniHeader: { padding: 20, gap: 4 },
  uniName: { color: '#fff', fontSize: 18, fontWeight: '800' },
  uniLocation: { color: '#ffffff80', fontSize: 13 },
  body: { padding: 16, gap: 12 },
  card: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '700' },
  sectionSub: { fontSize: 13, marginTop: -4 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9, borderTopWidth: 1 },
  detailLabel: { fontSize: 13 },
  detailValue: { fontSize: 13, fontWeight: '600', maxWidth: '60%', textAlign: 'right' },
  warningCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
  },
  warningText: { fontSize: 13, flex: 1 },
  programOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    padding: 12,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#fff' },
  programOptionText: { fontSize: 14, fontWeight: '500', flex: 1 },
  feeCard: { borderRadius: 12, borderWidth: 1, padding: 14, gap: 6 },
  feeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  feeLabel: { fontSize: 14 },
  feeValue: { fontSize: 20, fontWeight: '800' },
  feeNote: { fontSize: 12 },
  submitBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    paddingVertical: 16,
  },
  submitText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
