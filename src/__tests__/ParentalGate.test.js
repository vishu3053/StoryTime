import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { ParentalGate } from '@/components/ParentalGate';

jest.useFakeTimers();

const wait = (ms) => act(async () => jest.advanceTimersByTime(ms));
const lock = () => screen.getByLabelText('Press and hold for three seconds');

let onPass;
beforeEach(async () => {
  onPass = jest.fn();
  await render(<ParentalGate visible onPass={onPass} onCancel={() => {}} />);
});

test('opens only after a full three-second hold', async () => {
  await fireEvent(lock(), 'pressIn');
  await wait(2900);
  expect(onPass).not.toHaveBeenCalled();
  await wait(200);
  expect(onPass).toHaveBeenCalledTimes(1);
});

test('stays closed when the finger lifts early', async () => {
  await fireEvent(lock(), 'pressIn');
  await wait(2000);
  await fireEvent(lock(), 'pressOut');
  await wait(5000);
  expect(onPass).not.toHaveBeenCalled();
});

test('accepts only the right answer to the question', async () => {
  await fireEvent.press(screen.getByText('Answer a question instead'));
  const answer = async (offset) => {
    const [a, b] = screen.getByText(/×/).props.children.match(/\d+/g).map(Number);
    await fireEvent.changeText(screen.getByLabelText('Your answer'), String(a * b + offset));
    await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
  };
  await answer(1);
  expect(onPass).not.toHaveBeenCalled();
  await answer(0);
  expect(onPass).toHaveBeenCalledTimes(1);
});
