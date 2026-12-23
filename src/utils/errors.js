// Turns errors from Supabase into sentences a parent can understand.

const MESSAGES = {
  invalid_credentials: 'The email or password is not right.',
  email_not_confirmed: 'Please confirm your email first. Check your inbox for the code.',
  user_already_exists: 'There is already an account with this email. Try signing in.',
  weak_password: 'Choose a stronger password.',
  same_password: 'Choose a password you have not used before.',
  email_address_invalid: 'This email address cannot be used.',
  email_address_not_authorized:
    'Supabase can only email your own team until custom email (SMTP) is set up.',
  over_email_send_rate_limit: 'Too many emails were sent. Please try again in an hour.',
  over_request_rate_limit: 'Too many tries. Please wait a few minutes.',
  otp_expired: 'This code is wrong or too old. Check it, or ask for a new one.',
  PGRST205: 'The database is not ready. Run the migrations first (see README.md).',
  PGRST116: 'Your parent profile is missing. Run the migrations first (see README.md).',
};

export function friendlyMessage(error) {
  if (MESSAGES[error?.code]) return MESSAGES[error.code];
  // Supabase answered, but with a server error. For sign-up and codes this usually
  // means the email could not be sent (see Authentication logs in Supabase).
  if (error?.status >= 500) {
    return 'Our server had a problem, so this did not work. Please try again later.';
  }
  const text = `${error?.name} ${error?.message}`;
  if (/AuthRetryableFetchError|network|fetch failed|failed to fetch/i.test(text)) {
    return 'No connection. Check your internet and try again.';
  }
  return 'Something went wrong. Please try again.';
}

/** An error whose message can be shown on screen. */
export class FriendlyError extends Error {
  constructor(cause) {
    super(typeof cause === 'string' ? cause : friendlyMessage(cause));
    this.code = cause?.code;
  }
}
