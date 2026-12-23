import { fireEvent, render, screen } from '@testing-library/react-native';

import { Button } from '@/components';

test('calls onPress when tapped', async () => {
  const onPress = jest.fn();
  await render(<Button title="Go" onPress={onPress} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Go' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

test.each(['loading', 'disabled'])('ignores taps while %s', async (prop) => {
  const onPress = jest.fn();
  await render(<Button title="Go" onPress={onPress} {...{ [prop]: true }} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Go' }));
  expect(onPress).not.toHaveBeenCalled();
});
