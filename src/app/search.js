import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BackButton, Chip, ScreenContainer, StoryList, Text, TextField } from '@/components';
import { useDebounced } from '@/hooks/useDebounced';
import { useStorySearch } from '@/hooks/useStories';
import { rememberSearch, useAppStore } from '@/store/app';
import { spacing } from '@/theme';

export default function SearchScreen() {
  const [text, setText] = useState('');
  const words = useDebounced(text.trim());
  const results = useStorySearch(words);

  return (
    <ScreenContainer edges={['top', 'left', 'right']} style={styles.screen}>
      <BackButton />
      <TextField
        label="Search stories"
        placeholder="Fox, star, dinosaur..."
        value={text}
        onChangeText={setText}
        autoFocus
        maxLength={60}
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
      {words.length < 2 ? (
        <RecentSearches onPick={setText} />
      ) : (
        <StoryList
          query={results}
          stories={results.data ?? []}
          emptyText="No stories found. Try another word."
          onOpen={() => rememberSearch(words)}
        />
      )}
    </ScreenContainer>
  );
}

function RecentSearches({ onPick }) {
  const recent = useAppStore((state) => state.recentSearches);
  if (recent.length === 0) return null;
  return (
    <>
      <Text variant="cardTitle">Recent searches</Text>
      <View style={styles.recent}>
        {recent.map((words) => (
          <Chip key={words} title={words} onPress={() => onPick(words)} />
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  screen: { gap: spacing.md, paddingBottom: 0 },
  recent: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
