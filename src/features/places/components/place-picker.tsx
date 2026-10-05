import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Modal, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon, Icons, Text } from '@/components/ui';
import { hairline, Radius, Spacing, Type } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import type { Place } from '../api';

/** Native page sheet listing curated pickup points (no paid place-search API). */
export function PlacePicker({
  visible,
  places,
  selectedId,
  onSelect,
  onClose,
}: {
  visible: boolean;
  places: Place[];
  selectedId?: number;
  onSelect: (place: Place) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    return places.filter(
      (p) =>
        !p.is_campus &&
        (!q ||
          p.name.toLocaleLowerCase('tr-TR').includes(q) ||
          p.district?.toLocaleLowerCase('tr-TR').includes(q)),
    );
  }, [places, query]);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView
        edges={Platform.OS === 'android' ? ['top', 'bottom'] : ['bottom']}
        style={[styles.flex, { backgroundColor: theme.background }]}>
        <View style={styles.header}>
          <Text variant="headline">{t('create.placesTitle')}</Text>
          <Pressable accessibilityRole="button" hitSlop={12} onPress={onClose}>
            <Text tone="accent" weight="600">
              {t('common.cancel')}
            </Text>
          </Pressable>
        </View>
        <View style={styles.searchWrap}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('create.searchPlaces')}
            placeholderTextColor={theme.textTertiary}
            autoCorrect={false}
            style={[styles.search, { backgroundColor: theme.surfaceMuted, color: theme.text }]}
          />
        </View>
        <FlatList
          data={filtered}
          keyExtractor={(p) => String(p.id)}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => (
            <View style={[styles.separator, { backgroundColor: theme.separator }]} />
          )}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: item.id === selectedId }}
              onPress={() => {
                onSelect(item);
                onClose();
              }}
              style={({ pressed }) => [styles.row, pressed && { backgroundColor: theme.surfaceMuted }]}>
              <Icon name={Icons.pin} size={22} color={theme.textSecondary} />
              <View style={styles.flex}>
                <Text>{item.name}</Text>
                {item.district ? (
                  <Text variant="footnote" tone="secondary">
                    {item.district}
                  </Text>
                ) : null}
              </View>
              {item.id === selectedId ? (
                <Icon name={Icons.checkmark} size={16} color={theme.accentText} weight="semibold" />
              ) : null}
            </Pressable>
          )}
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  searchWrap: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.sm },
  search: { ...Type.body, borderRadius: Radius.md, paddingHorizontal: Spacing.md, minHeight: 40 },
  list: { paddingBottom: Spacing.xxl },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  separator: { height: hairline, marginLeft: Spacing.lg + 22 + Spacing.md },
});
