import { Redirect, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  Art,
  Avatar,
  Card,
  Icon,
  LoadProblem,
  ScreenContainer,
  Skeleton,
  SplashView,
  StoryCard,
  Text,
} from '@/components';
import { useSelectedChild } from '@/hooks/useFamily';
import { useStories, useUnfinished } from '@/hooks/useStories';
import { colors, sizes, spacing } from '@/theme';
import { CATEGORIES } from '@/utils/options';
import { storyOfTheDay } from '@/utils/stories';

export default function HomeScreen() {
  const { child, isPending } = useSelectedChild();

  if (isPending) return <SplashView />;
  if (!child) return <Redirect href="/who-is-listening" />;

  return (
    <ScreenContainer scroll edges={['top', 'left', 'right']} style={styles.screen}>
      <Header child={child} />
      <Text variant="title">{'Choose a\nstory category'}</Text>
      <CategoryGrid />
      <Stories child={child} />
    </ScreenContainer>
  );
}

function Header({ child }) {
  const router = useRouter();
  return (
    <View style={styles.header}>
      <Pressable
        onPress={() => router.replace('/who-is-listening')}
        accessibilityRole="button"
        accessibilityLabel={`Hi, ${child.nickname}`}
        accessibilityHint="Switches to another child"
        style={styles.child}
      >
        <Avatar name={child.avatar} />
        <Text variant="cardTitle" style={styles.name}>
          Hi, {child.nickname}
        </Text>
      </Pressable>
      <Pressable
        onPress={() => router.push('/search')}
        accessibilityRole="button"
        accessibilityLabel="Search stories"
        style={styles.search}
      >
        <Icon name="find" size={30} />
      </Pressable>
    </View>
  );
}

function CategoryGrid() {
  const router = useRouter();
  return (
    <View style={styles.grid}>
      {CATEGORIES.map(({ id, name }) => (
        <Card
          key={id}
          color={colors.category[id]}
          accessibilityLabel={name}
          onPress={() => router.push({ pathname: '/category/[id]', params: { id } })}
          style={styles.category}
        >
          <Art name={id} size={70} />
          <Text variant="cardTitle" center>
            {name}
          </Text>
        </Card>
      ))}
    </View>
  );
}

/** "Continue listening" and "Story of the day". */
function Stories({ child }) {
  const stories = useStories();
  const unfinished = useUnfinished(child.id);

  if (stories.isPending) return <Skeleton style={styles.skeleton} />;
  if (!stories.data) return <LoadProblem query={stories} />;

  // Looking them up in the approved list also drops stories that were withdrawn.
  const toContinue = (unfinished.data ?? [])
    .map(({ story_id }) => stories.data.find((story) => story.id === story_id))
    .filter(Boolean);
  const today = storyOfTheDay(stories.data, child.age_band);

  return (
    <>
      <Section title="Continue listening" stories={toContinue} listen />
      <Section title="Story of the day" stories={today ? [today] : []} />
    </>
  );
}

function Section({ title, stories, listen }) {
  if (stories.length === 0) return null;
  return (
    <View style={styles.section}>
      <Text variant="heading">{title}</Text>
      {stories.map((story) => (
        <StoryCard key={story.id} story={story} listen={listen} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { gap: spacing.lg, paddingBottom: spacing.xxl },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  child: {
    flexShrink: 1,
    minHeight: sizes.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  name: { flexShrink: 1 },
  search: {
    width: sizes.touchTarget,
    height: sizes.touchTarget,
    marginRight: -spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  // Two per row: together they are too wide for a third one.
  category: {
    flexGrow: 1,
    flexBasis: '40%',
    minHeight: 138,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  section: { gap: spacing.md, marginTop: spacing.sm },
  skeleton: { height: 108, marginTop: spacing.sm },
});
