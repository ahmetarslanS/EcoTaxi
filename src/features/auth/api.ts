import { TERMS_VERSION } from '@/config/app';
import { unregisterPush } from '@/features/notifications/push';
import { supabase } from '@/lib/supabase';

// Thin wrappers so screens never talk to supabase.auth directly. All throw on error.
// Primary sign-in is passwordless: an e-mailed 6-digit code (no SMS costs, no passwords to reset).

/** Sign-up: creates the account (DB rejects non-university addresses) and e-mails a code. */
export async function requestSignUpCode(email: string, fullName: string) {
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: true, data: { full_name: fullName, terms_version: TERMS_VERSION } },
  });
  if (error) throw error;
}

/** Sign-in: e-mails a code to an existing account only. */
export async function requestSignInCode(email: string) {
  const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
  if (error) throw error;
}

export async function verifyEmailCode(email: string, token: string) {
  const { error } = await supabase.auth.verifyOtp({ email, token, type: 'email' });
  if (error) throw error;
}

/** Secondary path, e.g. the store-review demo account. */
export async function signInWithPassword(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function signOut() {
  await unregisterPush().catch(() => undefined);
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function deleteMyAccount() {
  const { error } = await supabase.rpc('delete_my_account');
  if (error) throw error;
  // The server-side user is gone; clear the local session without calling the API.
  await supabase.auth.signOut({ scope: 'local' });
}
