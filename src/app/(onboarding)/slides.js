import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Art, Button, ScreenContainer, Text, TextButton } from '@/components';
import { finishOnboarding } from '@/store/app';
import { colors, spacing } from '@/theme';

const SLIDES = [
  {
    art: 'adventure',
    color: colors.category.adventure,
    title: 'Discover new stories',
    text: 'Adventures, animals, dinosaurs, space and more, picked for ages 3 to 10.',
  },
  {
    art: 'owl',
    color: colors.category.space,
    title: 'Read or listen anywhere',
    text: 'Read along together, or press play in the car and at bedtime.',
  },
  {
    art: 'lion',
    color: colors.category.animals,
    title: 'Learn little lessons',
    text: 'Every story carries a value such as courage, kindness or sharing.',
  },
  {
    art: 'bear',
    color: colors.category.bed,
    title: 'Made safe for kids',
    text: 'No ads. Grown-ups hold the keys to settings and profiles.',
  },
];

export default function SlidesScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const scroller = useRef(null);
  const [page, setPage] = useState(0);
  const isLast = page === SLIDES.length - 1;

  const finish = () => {
    finishOnboarding();
    router.replace('/sign-up');
  };

  const goTo = (next) => {
    scroller.current?.scrollTo({ x: next * width, animated: true });
    setPage(next);
  };

  return (
    <ScreenContainer style={styles.screen}>
      <TextButton title="Skip" onPress={finish} style={styles.skip} />

      <ScrollView
        ref={scroller}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) =>
          setPage(Math.round(event.nativeEvent.contentOffset.x / width))
        }
      >
        {SLIDES.map((slide) => (
          <View key={slide.title} style={[styles.slide, { width }]}>
            <View style={[styles.circle, { backgroundColor: slide.color }]}>
              <Art name={slide.art} size={160} />
            </View>
            <Text variant="title" center>
              {slide.title}
            </Text>
            <Text center>{slide.text}</Text>
          </View>
        ))}
      </ScrollView>

      <View
        style={styles.dots}
        accessible
        accessibilityLabel={`Page ${page + 1} of ${SLIDES.length}`}
      >
        {SLIDES.map((slide, index) => (
          <View key={slide.title} style={[styles.dot, index === page && styles.dotActive]} />
        ))}
      </View>
      <View style={styles.footer}>
        <Button
          title={isLast ? 'Create parent account' : 'Next'}
          onPress={isLast ? finish : () => goTo(page + 1)}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: { paddingHorizontal: 0 }, // slides are as wide as the phone
  skip: { alignSelf: 'flex-end', marginRight: spacing.lg },
  slide: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.xxl,
  },
  circle: {
    width: 270,
    height: 270,
    borderRadius: 135,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
  },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.border },
  dotActive: { width: 28, backgroundColor: colors.primary },
  footer: { paddingHorizontal: spacing.xl },
});
