import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { colors, radius, sizes, spacing } from '@/theme';
import { COUNTRIES } from '@/utils/countries';
import { ScreenContainer } from './ScreenContainer';
import { Text } from './Text';
import { TextButton } from './TextButton';
import { TextField } from './TextField';

/** Shows the chosen country and opens a searchable list. value is a code such as "IN". */
export function CountryPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const chosen = COUNTRIES.find((country) => country.code === value);
  const matches = COUNTRIES.filter((country) =>
    country.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const close = () => {
    setOpen(false);
    setSearch('');
  };

  return (
    <View style={styles.field}>
      <Text variant="label">Country</Text>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`Country, ${chosen?.name ?? 'not chosen'}`}
        style={styles.box}
      >
        <Text color={chosen ? colors.ink : colors.placeholder}>
          {chosen?.name ?? 'Choose your country'}
        </Text>
      </Pressable>

      <Modal visible={open} animationType="slide" onRequestClose={close}>
        <SafeAreaProvider>
          <ScreenContainer style={styles.list}>
            <View style={styles.header}>
              <Text variant="heading">Your country</Text>
              <TextButton title="Close" onPress={close} />
            </View>
            <TextField label="Search" value={search} onChangeText={setSearch} />
            <FlatList
              data={matches}
              keyExtractor={(country) => country.code}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={<Text>No country found.</Text>}
              renderItem={({ item }) => (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    onChange(item.code);
                    close();
                  }}
                  style={styles.item}
                >
                  <Text color={colors.ink}>{item.name}</Text>
                </Pressable>
              )}
            />
          </ScreenContainer>
        </SafeAreaProvider>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.sm },
  box: {
    minHeight: 54,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.field,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  list: { gap: spacing.md, paddingBottom: 0 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  item: { minHeight: sizes.touchTarget, justifyContent: 'center' },
});
