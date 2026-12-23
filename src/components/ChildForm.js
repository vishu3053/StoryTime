import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';
import { useSubmit } from '@/hooks/useSubmit';
import { AGE_BANDS, CATEGORIES } from '@/utils/options';
import { childProblem, MAX_NICKNAME } from '@/utils/validation';
import { Avatar, AVATARS } from './Avatar';
import { Button } from './Button';
import { Chip } from './Chip';
import { ErrorText } from './ErrorText';
import { Text } from './Text';
import { TextField } from './TextField';

/** Used to add a child and to change one. onSave gets { nickname, avatar, ageBand, topics }. */
export function ChildForm({ child, onSave }) {
  const [nickname, setNickname] = useState(child?.nickname ?? '');
  const [avatar, setAvatar] = useState(child?.avatar ?? 'fox');
  const [ageBand, setAgeBand] = useState(child?.age_band ?? null);
  const [topics, setTopics] = useState(child?.favorite_topics ?? []);

  const { busy, error, submit } = useSubmit(
    () => onSave({ nickname, avatar, ageBand, topics }),
    () => childProblem({ nickname, ageBand }),
  );

  const toggleTopic = (id) =>
    setTopics(topics.includes(id) ? topics.filter((topic) => topic !== id) : [...topics, id]);

  return (
    <View style={styles.form}>
      <TextField
        label="Nickname"
        hint="A nickname is enough. Please don't use a full name."
        value={nickname}
        onChangeText={setNickname}
        maxLength={MAX_NICKNAME}
        autoCapitalize="words"
      />

      <Text variant="label">Picture</Text>
      <View style={styles.choices}>
        {Object.keys(AVATARS).map((name) => (
          <Pressable
            key={name}
            onPress={() => setAvatar(name)}
            accessibilityRole="button"
            accessibilityLabel={name}
            accessibilityState={{ selected: avatar === name }}
            style={[styles.avatar, avatar === name && styles.avatarSelected]}
          >
            <Avatar name={name} size={50} />
          </Pressable>
        ))}
      </View>

      <Text variant="label">Age</Text>
      <View style={styles.choices}>
        {AGE_BANDS.map(({ id, name }) => (
          <Chip key={id} title={name} selected={ageBand === id} onPress={() => setAgeBand(id)} />
        ))}
      </View>

      <Text variant="label">Favorite stories (optional)</Text>
      <View style={styles.choices}>
        {CATEGORIES.map(({ id, name }) => (
          <Chip
            key={id}
            title={name}
            selected={topics.includes(id)}
            onPress={() => toggleTopic(id)}
          />
        ))}
      </View>

      <ErrorText>{error}</ErrorText>
      <Button title="Save" loading={busy} onPress={submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  avatar: { padding: 3, borderRadius: radius.full, borderWidth: 3, borderColor: 'transparent' },
  avatarSelected: { borderColor: colors.primary },
});
