import { FlatList, StyleSheet, View } from 'react-native';

import { spacing } from '@/theme';
import { Button } from './Button';
import { ErrorText } from './ErrorText';
import { Skeleton } from './Skeleton';
import { StoryCard } from './StoryCard';
import { Text } from './Text';

/**
 * A scrolling list of stories that also shows loading, problems and "nothing here".
 * query is what a hook such as useStories() returns; stories is what to show from it.
 */
export function StoryList({ query, stories, emptyText, onOpen }) {
  return (
    <FlatList
      data={stories}
      keyExtractor={(story) => story.id}
      renderItem={({ item }) => <StoryCard story={item} onOpen={onOpen} />}
      ListEmptyComponent={<NoStories query={query} emptyText={emptyText} />}
      keyboardShouldPersistTaps="handled"
      style={styles.list}
      contentContainerStyle={styles.content}
    />
  );
}

function NoStories({ query, emptyText }) {
  if (query.isPending) return <StorySkeletons />;
  if (query.isError) return <LoadProblem query={query} />;
  return (
    <Text center style={styles.empty}>
      {emptyText}
    </Text>
  );
}

export function LoadProblem({ query }) {
  return (
    <View style={styles.gap}>
      <ErrorText>{query.error.message}</ErrorText>
      <Button title="Try again" loading={query.isFetching} onPress={() => query.refetch()} />
    </View>
  );
}

function StorySkeletons() {
  return (
    <View style={styles.gap}>
      {[1, 2, 3].map((n) => (
        <Skeleton key={n} style={styles.skeleton} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  // Runs to the screen edges, so the shadows of the cards are not cut off.
  list: { flex: 1, marginHorizontal: -spacing.xl },
  content: { paddingHorizontal: spacing.xl, paddingVertical: spacing.sm, gap: spacing.md },
  gap: { gap: spacing.md },
  skeleton: { height: 108 },
  empty: { paddingVertical: spacing.xxl },
});
