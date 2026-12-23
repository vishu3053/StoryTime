import { colors } from '@/theme';
import { Text } from './Text';

/** Red message under a form. Shows nothing when there is no error. */
export function ErrorText({ children }) {
  if (!children) return null;
  return (
    <Text variant="label" color={colors.danger} accessibilityRole="alert">
      {children}
    </Text>
  );
}
