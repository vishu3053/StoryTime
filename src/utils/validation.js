// Each function returns a message to show, or null when everything is fine.

export const MIN_PASSWORD = 8;
export const MAX_NICKNAME = 20;

export function emailProblem(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? null : 'Enter a valid email address.';
}

export function codeProblem(code) {
  return /^\d{6,10}$/.test(code.trim()) ? null : 'Enter the code from the email.';
}

export function newPasswordProblem(password, repeated) {
  if (password.length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters.`;
  if (password !== repeated) return 'The two passwords are different.';
  return null;
}

export function childProblem({ nickname, ageBand }) {
  const length = nickname.trim().length;
  if (length === 0) return 'Enter a nickname.';
  if (length > MAX_NICKNAME) return `Use at most ${MAX_NICKNAME} letters for the nickname.`;
  if (!ageBand) return 'Choose an age.';
  return null;
}
