import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePortal } from '@/context/PortalContext';
import { useColors } from '@/hooks/useColors';
import UNIVERSITIES from '@/constants/universities';

export default function PortalLoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login } = usePortal();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [logging, setLogging] = useState(false);

  const topPad = Platform.OS === 'web' ? 0 : insets.top;

  const filtered = UNIVERSITIES.filter(u =>
    !search ||
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.shortName.toLowerCase().includes(search.toLowerCase())
  ).sort((a, b) => a.ranking - b.ranking);

  const selectedUni = UNIVERSITIES.find(u => u.id === selected);

  const handleLogin = async () => {
    if (!selected) return;
    setLogging(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await login(selected);
    setLogging(false);
    router.replace('/portal/dashboard');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 16, backgroundColor: colors.primary }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color="#fff" />
        </Pressable>
        <View style={styles.headerContent}>
          <View style={[styles.portalIcon, { backgroundColor: '#ffffff20' }]}>
            <Feather name="shield" size={28} color="#fff" />
          </View>
          <Text style={styles.headerTitle}>University Portal</Text>
          <Text style={styles.headerSub}>
            Sign in to manage applications and admissions
          </Text>
        </View>
        <View style={[styles.demoBadge, { backgroundColor: '#ffffff20' }]}>
          <Feather name="zap" size={11} color="#fff" />
          <Text style={styles.demoText}>Demo Mode</Text>
        </View>
      </View>

      <View style={styles.body}>
        <Text style={[styles.selectLabel, { color: colors.foreground }]}>
          Select your institution
        </Text>

        <View style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="search" size={15} color={colors.mutedForeground} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search universities..."
            placeholderTextColor={colors.mutedForeground}
            style={[styles.searchInput, { color: colors.foreground }]}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')}>
              <Feather name="x" size={15} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>

        <FlatList
          data={filtered}
          keyExtractor={u => u.id}
          style={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item: u }) => (
            <Pressable
              onPress={() => {
                setSelected(u.id);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={[
                styles.uniRow,
                {
                  backgroundColor: selected === u.id ? u.primaryColor + '10' : colors.card,
                  borderColor: selected === u.id ? u.primaryColor : colors.border,
                },
              ]}
            >
              <View style={[styles.uniColorDot, { backgroundColor: u.primaryColor }]} />
              <View style={styles.uniInfo}>
                <Text style={[styles.uniName, { color: colors.foreground }]} numberOfLines={1}>
                  {u.name}
                </Text>
                <Text style={[styles.uniMeta, { color: colors.mutedForeground }]}>
                  {u.shortName} · {u.location} · {u.type === 'public' ? 'Public' : 'Private'}
                </Text>
              </View>
              {selected === u.id && (
                <Feather name="check-circle" size={18} color={u.primaryColor} />
              )}
            </Pressable>
          )}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          contentContainerStyle={{ paddingBottom: 120 }}
        />
      </View>

      {selected && (
        <View style={[styles.loginBar, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.loginBarLabel, { color: colors.mutedForeground }]}>Signing in as</Text>
            <Text style={[styles.loginBarUni, { color: colors.foreground }]} numberOfLines={1}>
              {selectedUni?.name}
            </Text>
          </View>
          <Pressable
            onPress={handleLogin}
            disabled={logging}
            style={({ pressed }) => [
              styles.loginBtn,
              { backgroundColor: selectedUni?.primaryColor ?? colors.primary, opacity: pressed ? 0.9 : 1 },
            ]}
          >
            <Text style={styles.loginBtnText}>{logging ? 'Signing in...' : 'Enter Portal'}</Text>
            <Feather name="arrow-right" size={16} color="#fff" />
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff20',
  },
  headerContent: { alignItems: 'center', gap: 8 },
  portalIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: '800' },
  headerSub: { color: '#ffffff99', fontSize: 13, textAlign: 'center' },
  demoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  demoText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  body: { flex: 1, paddingHorizontal: 16, paddingTop: 16 },
  selectLabel: { fontSize: 16, fontWeight: '700', marginBottom: 10 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 14 },
  list: { flex: 1 },
  uniRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1.5,
    padding: 12,
    gap: 10,
  },
  uniColorDot: { width: 10, height: 10, borderRadius: 5 },
  uniInfo: { flex: 1 },
  uniName: { fontSize: 14, fontWeight: '600' },
  uniMeta: { fontSize: 12, marginTop: 2 },
  loginBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
  },
  loginBarLabel: { fontSize: 11 },
  loginBarUni: { fontSize: 14, fontWeight: '700' },
  loginBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 12,
  },
  loginBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
