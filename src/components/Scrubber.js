import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radius, sizes, spacing } from '@/theme';
import { clock } from '@/utils/narration';
import { Text } from './Text';

const KNOB = 21;
const STEP_MS = 5000; // one swipe up or down with a screen reader

/** The time bar of the player. Drag it, or tap somewhere on it, to go there. */
export function Scrubber({ position, duration, onSeek }) {
  const [width, setWidth] = useState(1);
  const [dragging, setDragging] = useState(null); // the time under the finger
  const shown = dragging ?? position;
  const percent = `${Math.min(1, shown / duration) * 100}%`;

  const timeAt = ({ nativeEvent }) =>
    Math.min(1, Math.max(0, nativeEvent.locationX / width)) * duration;

  return (
    <View>
      <View
        onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={(event) => setDragging(timeAt(event))}
        onResponderMove={(event) => setDragging(timeAt(event))}
        onResponderRelease={(event) => {
          setDragging(null);
          onSeek(timeAt(event));
        }}
        onResponderTerminate={() => setDragging(null)}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Time in the story"
        accessibilityValue={{ text: `${clock(shown)} of ${clock(duration)}` }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={({ nativeEvent }) =>
          onSeek(position + (nativeEvent.actionName === 'increment' ? STEP_MS : -STEP_MS))
        }
        style={styles.touch}
      >
        {/* Touches are measured on the box around these, so they must not catch any. */}
        <View pointerEvents="none" style={styles.track}>
          <View style={[styles.done, { width: percent }]} />
          <View style={[styles.knob, { left: percent }]} />
        </View>
      </View>
      <View style={styles.times}>
        <Text color={colors.nightText} style={styles.time}>
          {clock(shown)}
        </Text>
        <Text color={colors.nightText} style={styles.time}>
          −{clock(duration - shown)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  touch: { height: sizes.touchTarget, justifyContent: 'center' },
  track: { height: 7, borderRadius: radius.full, backgroundColor: colors.nightTrack },
  done: { height: 7, borderRadius: radius.full, backgroundColor: colors.accent },
  knob: {
    position: 'absolute',
    top: (7 - KNOB) / 2,
    marginLeft: -KNOB / 2,
    width: KNOB,
    height: KNOB,
    borderRadius: radius.full,
    backgroundColor: colors.white,
  },
  times: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -spacing.sm },
  time: { fontSize: 16, fontVariant: ['tabular-nums'] },
});
