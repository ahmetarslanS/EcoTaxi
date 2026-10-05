import { isAuthError } from '@supabase/supabase-js';

/** Maps a Supabase auth error to an i18n key. */
export function authErrorKey(error: unknown): string {
  if (!isAuthError(error)) return 'common.genericError';
  switch (error.code) {
    case 'invalid_credentials':
      return 'auth.errors.invalidCredentials';
    case 'email_not_confirmed':
      return 'auth.errors.emailNotConfirmed';
    case 'user_already_exists':
    case 'email_exists':
      return 'auth.errors.alreadyRegistered';
    case 'otp_expired':
      return 'auth.errors.otpExpired';
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'auth.errors.rateLimited';
    default:
      return 'common.genericError';
  }
}
