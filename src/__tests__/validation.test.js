import { FriendlyError } from '@/utils/errors';
import { childProblem, emailProblem, newPasswordProblem } from '@/utils/validation';

test('checks email addresses', () => {
  expect(emailProblem(' priya@example.com ')).toBeNull();
  expect(emailProblem('priya@example')).not.toBeNull();
  expect(emailProblem('')).not.toBeNull();
});

test('checks new passwords', () => {
  expect(newPasswordProblem('longenough', 'longenough')).toBeNull();
  expect(newPasswordProblem('short', 'short')).toMatch(/8/);
  expect(newPasswordProblem('longenough', 'different')).toMatch(/different/);
});

test('checks child details', () => {
  expect(childProblem({ nickname: 'Mira', ageBand: '5-6' })).toBeNull();
  expect(childProblem({ nickname: '  ', ageBand: '5-6' })).toMatch(/nickname/);
  expect(childProblem({ nickname: 'x'.repeat(21), ageBand: '5-6' })).toMatch(/20/);
  expect(childProblem({ nickname: 'Mira', ageBand: null })).toMatch(/age/);
});

test('explains errors without technical words', () => {
  expect(new FriendlyError({ code: 'invalid_credentials' }).message).toMatch(/not right/);
  expect(new FriendlyError(new TypeError('Network request failed')).message).toMatch(/connection/);
  expect(new FriendlyError({ message: 'pq: relation x' }).message).toMatch(/went wrong/);
});
