import { Feather } from '@expo/vector-icons';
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
import { UniversityCard } from '@/components/UniversityCard';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import UNIVERSITIES, { type SubjectGroup, type UniversityType } from '@/constants/universities';

type FilterType = UniversityType | 'all';
type FilterGroup = SubjectGroup | 'all';

export default function UniversitiesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { hasApplied } = useApp();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<FilterType>('all');
  const [groupFilter, setGroupFilter] = useState<FilterGroup>('all');

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : 0;

  const filtered = useMemo(() => {
    return UNIVERSITIES.filter(u => {
      const matchSearch = !search || 
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.shortName.toLowerCase().includes(search.toLowerCase()) ||
        u.location.toLowerCase().includes(search.toLowerCase());
      const matchType = typeFilter === 'all' || u.type === typeFilter;
      const matchGroup = groupFilter === 'all' || u.subjectGroups.includes(groupFilter as SubjectGroup);
      return matchSearch && matchType && matchGroup;
    }).sort((a, b) => a.ranking - b.ranking);
  }, [search, typeFilter, groupFilter]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Universities</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          {UNIVERSITIES.length} universities in Bangladesh
        </Text>

        <View style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search university or city..."
            placeholderTextColor={colors.mutedForeground}
            style={[styles.searchInput, { color: colors.foreground }]}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll}>
          <View style={styles.filters}>
            {(['all', 'public', 'private'] as FilterType[]).map(f => (
              <Pressable
                key={f}
                onPress={() => setTypeFilter(f)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: typeFilter === f ? colors.primary : colors.card,
                    borderColor: typeFilter === f ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text style={[
                  styles.filterText,
                  { color: typeFilter === f ? '#fff' : colors.foreground }
                ]}>
                  {f === 'all' ? 'All Types' : f.charAt(0).toUpperCase() + f.slice(1)}
                </Text>
              </Pressable>
            ))}
            <View style={styles.divider} />
            {([
              { key: 'all', label: 'All Groups' },
              { key: 'science', label: 'Science' },
              { key: 'business', label: 'Business' },
              { key: 'humanities', label: 'Humanities' },
            ] as { key: FilterGroup; label: string }[]).map(f => (
              <Pressable
                key={f.key}
                onPress={() => setGroupFilter(f.key)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: groupFilter === f.key ? colors.primary : colors.card,
                    borderColor: groupFilter === f.key ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text style={[
                  styles.filterText,
                  { color: groupFilter === f.key ? '#fff' : colors.foreground }
                ]}>
                  {f.label}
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
            <Feather name="search" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No results found</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Try different search terms or filters
            </Text>
          </View>
        ) : (
          filtered.map(u => (
            <UniversityCard key={u.id} university={u} applied={hasApplied(u.id)} />
          ))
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
    gap: 10,
  },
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
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  filtersScroll: { marginHorizontal: -16 },
  filters: {
    flexDirection: 'row',
    alignItems: 'center',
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
  filterText: {
    fontSize: 13,
    fontWeight: '600',
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: '#E5E7EB',
    marginHorizontal: 4,
  },
  list: { paddingHorizontal: 16 },
  empty: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 10,
  },
  emptyTitle: { fontSize: 18, fontWeight: '700' },
  emptyText: { fontSize: 14, textAlign: 'center' },
});
