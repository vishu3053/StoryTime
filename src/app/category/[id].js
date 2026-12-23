import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { BackButton, Chip, ScreenContainer, StoryList, Text } from '@/components';
import { useStories } from '@/hooks/useStories';
import { spacing } from '@/theme';
import { AGE_BANDS, CATEGORIES } from '@/utils/options';
import { filterStories, SHORT_MINUTES } from '@/utils/stories';

export default function CategoryScreen() {
  const { id } = useLocalSearchParams();
  const stories = useStories();
  const [ageBand, setAgeBand] = useState(null); // null: all ages
  const [short, setShort] = useState(false);

  const category = CATEGORIES.find((item) => item.id === id);
  if (!category) return <Redirect href="/home" />;

  return (
    <ScreenContainer edges={['top', 'left', 'right']} style={styles.screen}>
      <View style={styles.header}>
        <BackButton />
        <Text variant="title" style={styles.title}>
          {category.name}
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filters}
        contentContainerStyle={styles.chips}
      >
        <Chip
          title={`Under ${SHORT_MINUTES} min`}
          selected={short}
          onPress={() => setShort(!short)}
        />
        <Chip title="All ages" selected={!ageBand} onPress={() => setAgeBand(null)} />
        {AGE_BANDS.map((band) => (
          <Chip
            key={band.id}
            title={band.name}
            selected={ageBand === band.id}
            onPress={() => setAgeBand(band.id)}
          />
        ))}
      </ScrollView>

      <StoryList
        query={stories}
        stories={filterStories(stories.data ?? [], { categoryId: id, ageBand, short })}
        emptyText="No stories like that here. Try another age."
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: { gap: spacing.md, paddingBottom: 0 },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { flexShrink: 1 },
  filters: { flexGrow: 0, marginHorizontal: -spacing.xl },
  chips: { gap: spacing.sm, paddingHorizontal: spacing.xl },
});
