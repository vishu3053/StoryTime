import { Pressable, StyleSheet } from 'react-native';

import { useSelectedChild } from '@/hooks/useFamily';
import { useFavorites, useSetFavorite } from '@/hooks/useStories';
import { colors, sizes, spacing } from '@/theme';
import { Icon } from './art/Icon';
import { RoundButton } from './RoundButton';
import { Text } from './Text';

/** Makes a story a favorite of the child who is listening, or takes that back. */
export function HeartButton({ storyId, withText = false }) {
  const { child } = useSelectedChild();
  const favorites = useFavorites(child?.id);
  const setFavorite = useSetFavorite(child?.id);
  const favorite = Boolean(favorites.data?.includes(storyId));

  const shared = {
    onPress: () => setFavorite.mutate({ storyId, favorite: !favorite }),
    disabled: !favorites.data, // until we know which ones are favorites
    accessibilityState: { selected: favorite, disabled: !favorites.data },
  };
  const icon = favorite ? 'heartFull' : 'heart';
  const color = favorite ? colors.heart : colors.ink;

  if (!withText) return <RoundButton icon={icon} color={color} label="Favorite" {...shared} />;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Favorite"
      style={styles.row}
      {...shared}
    >
      <Icon name={icon} color={color} />
      <Text variant="label" color={colors.ink}>
        Favorite
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: sizes.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
});
