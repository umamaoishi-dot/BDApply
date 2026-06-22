import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp, type Profile, type SubjectGroup } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { BOARDS, DIVISIONS } from '@/constants/universities';

type EditSection = 'personal' | 'ssc' | 'hsc' | null;

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, setProfile, profileCompletion } = useApp();
  const [editing, setEditing] = useState<EditSection>(null);
  const [draft, setDraft] = useState<Profile>(profile);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : 0;

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const handleSave = async () => {
    await setProfile(draft);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setEditing(null);
  };

  const handleCancel = () => {
    setDraft(profile);
    setEditing(null);
  };

  const completionColor = profileCompletion === 100
    ? colors.success
    : profileCompletion >= 60
    ? colors.warning
    : colors.accent;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 12, paddingBottom: 90 + bottomPad },
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.titleRow}>
        <Text style={[styles.title, { color: colors.foreground }]}>Profile</Text>
        <View style={[styles.completionBadge, { backgroundColor: completionColor + '18' }]}>
          <Text style={[styles.completionText, { color: completionColor }]}>
            {profileCompletion}% complete
          </Text>
        </View>
      </View>

      <View style={[styles.progressCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
          <View
            style={[
              styles.progressFill,
              { width: `${profileCompletion}%` as any, backgroundColor: completionColor },
            ]}
          />
        </View>
        <Text style={[styles.progressHint, { color: colors.mutedForeground }]}>
          {profileCompletion < 100
            ? 'Complete all sections to unlock full application features'
            : 'Your profile is complete — you are ready to apply!'}
        </Text>
      </View>

      <ProfileSection
        title="Personal Information"
        icon="user"
        colors={colors}
        isEditing={editing === 'personal'}
        onEdit={() => { setDraft(profile); setEditing('personal'); }}
        onSave={handleSave}
        onCancel={handleCancel}
        preview={profile.name || 'Not set'}
        subPreview={profile.email || ''}
      >
        <Field label="Full Name" value={draft.name} onChange={v => setDraft(p => ({ ...p, name: v }))} />
        <Field label="Phone" value={draft.phone} onChange={v => setDraft(p => ({ ...p, phone: v }))} keyboardType="phone-pad" />
        <Field label="Email" value={draft.email} onChange={v => setDraft(p => ({ ...p, email: v }))} keyboardType="email-address" />
        <Field label="Date of Birth (DD/MM/YYYY)" value={draft.dateOfBirth} onChange={v => setDraft(p => ({ ...p, dateOfBirth: v }))} />
        <Field label="Father's Name" value={draft.fatherName} onChange={v => setDraft(p => ({ ...p, fatherName: v }))} />
        <Field label="Mother's Name" value={draft.motherName} onChange={v => setDraft(p => ({ ...p, motherName: v }))} />
        <PickerField
          label="Division"
          value={draft.division}
          options={DIVISIONS}
          onChange={v => setDraft(p => ({ ...p, division: v }))}
          colors={colors}
        />
        <Field label="District" value={draft.district} onChange={v => setDraft(p => ({ ...p, district: v }))} />
      </ProfileSection>

      <ProfileSection
        title="SSC Results"
        icon="book"
        colors={colors}
        isEditing={editing === 'ssc'}
        onEdit={() => { setDraft(profile); setEditing('ssc'); }}
        onSave={handleSave}
        onCancel={handleCancel}
        preview={profile.sscGPA ? `GPA ${profile.sscGPA}` : 'Not set'}
        subPreview={profile.sscBoard ? `${profile.sscBoard} Board · ${profile.sscYear}` : ''}
      >
        <PickerField
          label="Board"
          value={draft.sscBoard}
          options={BOARDS}
          onChange={v => setDraft(p => ({ ...p, sscBoard: v }))}
          colors={colors}
        />
        <Field label="Year" value={draft.sscYear} onChange={v => setDraft(p => ({ ...p, sscYear: v }))} keyboardType="numeric" placeholder="e.g. 2022" />
        <Field label="GPA (out of 5.00)" value={draft.sscGPA} onChange={v => setDraft(p => ({ ...p, sscGPA: v }))} keyboardType="decimal-pad" placeholder="e.g. 4.83" />
        <GroupPicker
          label="Subject Group"
          value={draft.sscGroup}
          onChange={v => setDraft(p => ({ ...p, sscGroup: v }))}
          colors={colors}
        />
        <Field label="Institute Name" value={draft.sscInstitute} onChange={v => setDraft(p => ({ ...p, sscInstitute: v }))} />
      </ProfileSection>

      <ProfileSection
        title="HSC Results"
        icon="award"
        colors={colors}
        isEditing={editing === 'hsc'}
        onEdit={() => { setDraft(profile); setEditing('hsc'); }}
        onSave={handleSave}
        onCancel={handleCancel}
        preview={profile.hscGPA ? `GPA ${profile.hscGPA}` : 'Not set'}
        subPreview={profile.hscBoard ? `${profile.hscBoard} Board · ${profile.hscYear}` : ''}
      >
        <PickerField
          label="Board"
          value={draft.hscBoard}
          options={BOARDS}
          onChange={v => setDraft(p => ({ ...p, hscBoard: v }))}
          colors={colors}
        />
        <Field label="Year" value={draft.hscYear} onChange={v => setDraft(p => ({ ...p, hscYear: v }))} keyboardType="numeric" placeholder="e.g. 2024" />
        <Field label="GPA (out of 5.00)" value={draft.hscGPA} onChange={v => setDraft(p => ({ ...p, hscGPA: v }))} keyboardType="decimal-pad" placeholder="e.g. 4.75" />
        <GroupPicker
          label="Subject Group"
          value={draft.hscGroup}
          onChange={v => setDraft(p => ({ ...p, hscGroup: v }))}
          colors={colors}
        />
        <Field label="Institute Name" value={draft.hscInstitute} onChange={v => setDraft(p => ({ ...p, hscInstitute: v }))} />
      </ProfileSection>
    </ScrollView>
  );
}

function ProfileSection({
  title, icon, colors, isEditing, onEdit, onSave, onCancel,
  preview, subPreview, children,
}: {
  title: string; icon: string; colors: any; isEditing: boolean;
  onEdit: () => void; onSave: () => void; onCancel: () => void;
  preview: string; subPreview: string; children: React.ReactNode;
}) {
  return (
    <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.sectionTop}>
        <View style={styles.sectionTitleRow}>
          <View style={[styles.sectionIcon, { backgroundColor: colors.secondary }]}>
            <Feather name={icon as any} size={16} color={colors.primary} />
          </View>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{title}</Text>
            {!isEditing && (
              <Text style={[styles.preview, { color: colors.mutedForeground }]} numberOfLines={1}>
                {preview}
                {subPreview ? ` · ${subPreview}` : ''}
              </Text>
            )}
          </View>
        </View>
        {!isEditing ? (
          <Pressable onPress={onEdit} style={[styles.editBtn, { backgroundColor: colors.secondary }]}>
            <Feather name="edit-2" size={14} color={colors.primary} />
          </Pressable>
        ) : (
          <View style={styles.actionBtns}>
            <Pressable onPress={onCancel} style={[styles.cancelBtn, { borderColor: colors.border }]}>
              <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>Cancel</Text>
            </Pressable>
            <Pressable onPress={onSave} style={[styles.saveBtn, { backgroundColor: colors.primary }]}>
              <Text style={styles.saveText}>Save</Text>
            </Pressable>
          </View>
        )}
      </View>
      {isEditing && (
        <View style={[styles.fields, { borderTopColor: colors.border }]}>
          {children}
        </View>
      )}
    </View>
  );
}

function Field({
  label, value, onChange, keyboardType, placeholder,
}: {
  label: string; value: string; onChange: (v: string) => void;
  keyboardType?: any; placeholder?: string;
}) {
  const colors = useColors();
  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder || `Enter ${label.toLowerCase()}`}
        placeholderTextColor={colors.mutedForeground}
        keyboardType={keyboardType || 'default'}
        style={[
          styles.fieldInput,
          { color: colors.foreground, backgroundColor: colors.background, borderColor: colors.border },
        ]}
      />
    </View>
  );
}

function PickerField({
  label, value, options, onChange, colors,
}: {
  label: string; value: string; options: string[]; onChange: (v: string) => void; colors: any;
}) {
  const showPicker = () => {
    Alert.alert(
      label,
      undefined,
      [
        ...options.slice(0, 10).map(o => ({ text: o, onPress: () => onChange(o) })),
        { text: 'Cancel', style: 'cancel' as const },
      ]
    );
  };

  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <Pressable
        onPress={showPicker}
        style={[
          styles.fieldInput,
          styles.pickerInput,
          { backgroundColor: colors.background, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.pickerText, { color: value ? colors.foreground : colors.mutedForeground }]}>
          {value || `Select ${label.toLowerCase()}`}
        </Text>
        <Feather name="chevron-down" size={16} color={colors.mutedForeground} />
      </Pressable>
    </View>
  );
}

function GroupPicker({
  label, value, onChange, colors,
}: {
  label: string; value: SubjectGroup; onChange: (v: SubjectGroup) => void; colors: any;
}) {
  const groups: { key: SubjectGroup; label: string }[] = [
    { key: 'science', label: 'Science' },
    { key: 'business', label: 'Business Studies' },
    { key: 'humanities', label: 'Humanities' },
  ];

  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <View style={styles.groupRow}>
        {groups.map(g => (
          <Pressable
            key={g.key}
            onPress={() => onChange(g.key)}
            style={[
              styles.groupChip,
              {
                backgroundColor: value === g.key ? colors.primary : colors.background,
                borderColor: value === g.key ? colors.primary : colors.border,
              },
            ]}
          >
            <Text style={[
              styles.groupText,
              { color: value === g.key ? '#fff' : colors.foreground }
            ]}>
              {g.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 14 },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: { fontSize: 28, fontWeight: '800' },
  completionBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  completionText: { fontSize: 12, fontWeight: '700' },
  progressCard: {
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    gap: 8,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 3 },
  progressHint: { fontSize: 12 },
  section: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  sectionTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  sectionIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: { fontSize: 15, fontWeight: '700' },
  preview: { fontSize: 12, marginTop: 2 },
  editBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtns: { flexDirection: 'row', gap: 8 },
  cancelBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
  },
  cancelText: { fontSize: 13, fontWeight: '600' },
  saveBtn: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 8,
  },
  saveText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  fields: {
    borderTopWidth: 1,
    padding: 14,
    gap: 12,
  },
  field: { gap: 6 },
  fieldLabel: { fontSize: 12, fontWeight: '600' },
  fieldInput: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  pickerInput: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pickerText: { fontSize: 15 },
  groupRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  groupChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  groupText: { fontSize: 13, fontWeight: '600' },
});
