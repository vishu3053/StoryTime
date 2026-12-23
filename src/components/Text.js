import { Text as NativeText } from 'react-native';

import { typography } from '@/theme';

const HEADINGS = ['bigTitle', 'title', 'heading'];

/** Text in one of the app's styles: bigTitle, title, heading, cardTitle, body, label or button. */
export function Text({ variant = 'body', color, center, style, ...props }) {
  return (
    <NativeText
      accessibilityRole={HEADINGS.includes(variant) ? 'header' : undefined}
      style={[typography[variant], color && { color }, center && { textAlign: 'center' }, style]}
      {...props}
    />
  );
}
