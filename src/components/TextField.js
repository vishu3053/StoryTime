import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { colors, fonts, radius, spacing } from '@/theme';
import { Text } from './Text';
import { TextButton } from './TextButton';

/** Text box with a label. Set password to hide the text and add a Show button. */
export function TextField({ label, hint, password = false, ...inputProps }) {
  const [focused, setFocused] = useState(false);
  const [shown, setShown] = useState(false);

  return (
    <View style={styles.field}>
      <Text variant="label">{label}</Text>
      <View style={[styles.box, focused && styles.focused]}>
        <TextInput
          accessibilityLabel={label}
          accessibilityHint={hint}
          secureTextEntry={password && !shown}
          autoCapitalize="none"
          autoCorrect={false}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholderTextColor={colors.placeholder}
          style={styles.input}
          {...inputProps}
        />
        {password && (
          <TextButton title={shown ? 'Hide' : 'Show'} onPress={() => setShown(!shown)} />
        )}
      </View>
      {hint && <Text style={styles.hint}>{hint}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.sm },
  box: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.field,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.white,
    paddingRight: spacing.xs,
  },
  focused: { borderColor: colors.primary },
  input: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontFamily: fonts.body,
    fontSize: 18,
    color: colors.ink,
  },
  hint: { fontSize: 14, lineHeight: 19 },
});
