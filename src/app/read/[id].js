import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LoadProblem, RoundButton, Scene, ScreenContainer, Skeleton, Text } from '@/components';
import { isNight } from '@/components/art/Scene';
import { useOpenStory } from '@/hooks/useOpenStory';
import { goToPage, leaveReader, togglePlay, useNarrator } from '@/services/narrator';
import { changeReaderSize, useAppStore } from '@/store/app';
import { colors, fonts, radius, sizes, spacing } from '@/theme';
import { splitWords } from '@/utils/narration';

const TEXT_SIZES = [24, 30, 38];
const SIZE_NAMES = ['small', 'normal', 'large'];

export default function ReadScreen() {
  const { query, gone, ready } = useOpenStory('read');
  const router = useRouter();
  useEffect(() => leaveReader, []);

  if (ready) return <Reader />;
  return (
    <ScreenContainer background={colors.readerPage} style={styles.loading}>
      <RoundButton icon="back" label="Go back" onPress={() => router.back()} />
      {gone && <Text center>This story is not here any more.</Text>}
      {query.isError && <LoadProblem query={query} />}
      {!gone && query.isPending && <Skeleton style={styles.skeleton} />}
    </ScreenContainer>
  );
}

function Reader() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const { story, pages, page, letter, playing } = useNarrator();
  const readerSize = useAppStore((state) => state.readerSize);
  const list = useRef(null);
  const [firstPage] = useState(page); // where the list starts

  // The voice went on to the next page: turn it. After a swipe we are there already.
  useEffect(() => {
    list.current?.scrollToOffset({ offset: page * width, animated: true });
  }, [page, width]);

  const afterSwipe = ({ nativeEvent }) => {
    const shown = Math.round(nativeEvent.contentOffset.x / width);
    if (shown !== page && pages[shown]) goToPage(shown);
  };

  if (!story) return null;
  return (
    <View style={styles.screen}>
      <StatusBar style={isNight(story) ? 'light' : 'dark'} />
      <FlatList
        ref={list}
        testID="pages"
        data={pages}
        keyExtractor={(item) => String(item.page_no)}
        renderItem={({ item, index }) => (
          <Page
            story={story}
            page={item}
            index={index}
            letter={index === page ? letter : null}
            fontSize={TEXT_SIZES[readerSize]}
            width={width}
            pictureHeight={height * 0.42}
          />
        )}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        initialScrollIndex={firstPage}
        initialNumToRender={1}
        windowSize={3}
        getItemLayout={(_data, index) => ({ length: width, offset: width * index, index })}
        onMomentumScrollEnd={afterSwipe}
      />

      <View style={[styles.back, { top: top + spacing.sm }]}>
        <RoundButton icon="back" label="Go back" onPress={() => router.back()} />
      </View>

      <View style={[styles.controls, { paddingBottom: Math.max(bottom, spacing.lg) }]}>
        <Pressable
          onPress={changeReaderSize}
          accessibilityRole="button"
          accessibilityLabel="Size of the words"
          accessibilityValue={{ text: SIZE_NAMES[readerSize] }}
          style={styles.size}
        >
          <Text style={[styles.letter, styles.smallLetter]}>A</Text>
          <Text style={styles.letter}>A</Text>
        </Pressable>
        <Dots count={pages.length} page={page} />
        <RoundButton
          icon={playing ? 'pause' : 'play'}
          label={playing ? 'Stop reading aloud' : 'Read aloud'}
          color={colors.white}
          background={colors.primary}
          onPress={togglePlay}
        />
      </View>
    </View>
  );
}

function Page({ story, page, index, letter, fontSize, width, pictureHeight }) {
  const words = splitWords(page.text);
  const spoken = letter === null ? null : words.findLast(({ start }) => start <= letter);
  const lineHeight = fontSize * 1.35;
  const scroller = useRef(null);
  const tops = useRef({}); // how far down each word is, by where it starts

  // On a long page, keep the line being read in view with one line above it.
  useEffect(() => {
    const top = tops.current[spoken?.start];
    if (top !== undefined) scroller.current?.scrollTo({ y: top - lineHeight, animated: true });
  }, [spoken?.start, lineHeight]);

  return (
    <View style={{ width }}>
      <Scene story={story} width={width} height={pictureHeight} flip={index % 2 === 1} />
      <ScrollView ref={scroller} contentContainerStyle={styles.text}>
        <Pressable
          onPress={togglePlay}
          accessible
          accessibilityLabel={page.text}
          accessibilityHint="Reads this page aloud"
          style={styles.words}
        >
          {words.map(({ word, start }) => (
            <View
              key={start}
              onLayout={({ nativeEvent }) => {
                tops.current[start] = nativeEvent.layout.y;
              }}
              style={[styles.word, start === spoken?.start && styles.spoken]}
            >
              <Text style={[styles.wordText, { fontSize, lineHeight }]}>{word}</Text>
            </View>
          ))}
        </Pressable>
      </ScrollView>
    </View>
  );
}

/** Which page this is. With a screen reader, swiping up or down turns the page. */
function Dots({ count, page }) {
  const turn = ({ nativeEvent }) => {
    const next = page + (nativeEvent.actionName === 'increment' ? 1 : -1);
    if (next >= 0 && next < count) goToPage(next);
  };
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Page"
      accessibilityValue={{ text: `${page + 1} of ${count}` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={turn}
      style={styles.dots}
    >
      {Array.from({ length: count }, (_, index) => (
        <View key={index} style={[styles.dot, index === page && styles.currentDot]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  loading: { gap: spacing.lg },
  skeleton: { height: 300 },
  screen: { flex: 1, backgroundColor: colors.readerPage },
  back: { position: 'absolute', left: spacing.xl },
  text: { paddingHorizontal: spacing.xl, paddingVertical: spacing.lg },
  words: { flexDirection: 'row', flexWrap: 'wrap' },
  word: { paddingHorizontal: 5, borderRadius: radius.sm },
  spoken: { backgroundColor: colors.readerHighlight },
  wordText: { fontFamily: fonts.reader, color: colors.ink },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
  },
  size: {
    minWidth: sizes.touchTarget,
    minHeight: sizes.touchTarget,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingTop: spacing.md,
  },
  letter: { fontFamily: fonts.heading, fontSize: 24, lineHeight: 30, color: colors.ink },
  smallLetter: { fontSize: 17 },
  dots: { flexDirection: 'row', gap: spacing.sm, paddingVertical: spacing.md },
  dot: { width: 11, height: 11, borderRadius: radius.full, backgroundColor: colors.readerDot },
  currentDot: { backgroundColor: colors.primary },
});
