import { supabase } from '@/lib/supabase';

// Thin wrappers so screens never talk to supabase.auth directly. All throw on error.

export async function signIn(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

/** With e-mail confirmation enabled this returns no session; the user must verify the code. */
export async function signUp(fullName: string, email: string, password: string) {
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });
  if (error) throw error;
}

export async function verifySignUpCode(email: string, token: string) {
  const { error } = await supabase.auth.verifyOtp({ email, token, type: 'email' });
  if (error) throw error;
}

export async function resendSignUpCode(email: string) {
  const { error } = await supabase.auth.resend({ email, type: 'signup' });
  if (error) throw error;
}

export async function sendPasswordResetCode(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  if (error) throw error;
}

export async function resetPassword(email: string, token: string, newPassword: string) {
  const { error: verifyError } = await supabase.auth.verifyOtp({ email, token, type: 'recovery' });
  if (verifyError) throw verifyError;
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw error;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function deleteMyAccount() {
  const { error } = await supabase.rpc('delete_my_account');
  if (error) throw error;
  // The server-side user is gone; clear the local session without calling the API.
  await supabase.auth.signOut({ scope: 'local' });
}
