import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import {
  Avatar,
  Button,
  ErrorText,
  ParentalGate,
  ScreenContainer,
  Text,
  TextButton,
} from '@/components';
import { useChildren } from '@/hooks/useFamily';
import { signOut } from '@/services/auth';
import { selectChild } from '@/store/app';
import { colors, sizes, spacing } from '@/theme';
import { ageLabel } from '@/utils/options';

const PICTURE = 140;

export default function WhoIsListeningScreen() {
  const router = useRouter();
  const children = useChildren();
  const [managing, setManaging] = useState(false); // tapping a child edits it
  const [afterGate, setAfterGate] = useState(null); // what to do once a grown-up is there

  const list = children.data ?? [];

  // setState treats a function specially, so the action is wrapped in an object.
  const askGrownUp = (action) => setAfterGate({ action });
  const openCreate = () => router.push('/create-child');

  const addChild = () => {
    // Right after consent there are no children yet, so a grown-up is here already.
    if (managing || list.length === 0) openCreate();
    else askGrownUp(openCreate);
  };

  const pickChild = (child) => {
    if (managing) {
      router.push({ pathname: '/edit-child', params: { id: child.id } });
    } else {
      selectChild(child.id);
      router.replace('/home');
    }
  };

  return (
    <ScreenContainer scroll background={colors.lavender} style={styles.screen}>
      <Text variant="title" center>
        {managing ? 'Choose a child to change' : 'Who is listening?'}
      </Text>

      {children.isPending && <ActivityIndicator size="large" color={colors.primary} />}
      {children.isError && !children.data && (
        <View style={styles.problem}>
          <ErrorText>{children.error.message}</ErrorText>
          <Button title="Try again" onPress={() => children.refetch()} />
        </View>
      )}

      {children.data && (
        <View style={styles.grid}>
          {list.map((child) => (
            <Tile
              key={child.id}
              title={child.nickname}
              subtitle={ageLabel(child.age_band)}
              onPress={() => pickChild(child)}
            >
              <Avatar name={child.avatar} size={PICTURE} />
            </Tile>
          ))}
          <Tile title="Add" label="Add a child" onPress={addChild}>
            <View style={styles.add}>
              <Text style={styles.plus}>+</Text>
            </View>
          </Tile>
        </View>
      )}

      <View style={styles.footer}>
        {managing ? (
          <>
            <Button title="Done" onPress={() => setManaging(false)} />
            <TextButton title="Sign out" onPress={() => signOut()} />
          </>
        ) : (
          <TextButton title="For grown-ups" onPress={() => askGrownUp(() => setManaging(true))} />
        )}
      </View>

      <ParentalGate
        visible={afterGate !== null}
        onCancel={() => setAfterGate(null)}
        onPass={() => {
          setAfterGate(null);
          afterGate.action();
        }}
      />
    </ScreenContainer>
  );
}

function Tile({ title, subtitle, label, onPress, children }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label ?? [title, subtitle].filter(Boolean).join(', ')}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
    >
      {children}
      <Text variant="heading" center>
        {title}
      </Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1, gap: spacing.xxl, paddingTop: spacing.xxl },
  problem: { gap: spacing.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.xl },
  tile: { width: '50%', alignItems: 'center', minHeight: sizes.touchTarget },
  pressed: { opacity: 0.8 },
  subtitle: { fontSize: 15, lineHeight: 20 },
  add: {
    width: PICTURE,
    height: PICTURE,
    borderRadius: PICTURE / 2,
    borderWidth: 3,
    borderStyle: 'dashed',
    borderColor: '#A894F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  plus: { fontSize: 56, lineHeight: 64, color: colors.primary },
  footer: { flexGrow: 1, justifyContent: 'flex-end', gap: spacing.sm },
});
