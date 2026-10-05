import type { Session } from '@supabase/supabase-js';
import { createContext, use, useEffect, useState, type PropsWithChildren } from 'react';

import { queryClient } from '@/lib/query-client';
import { supabase } from '@/lib/supabase';

type AuthState = {
  session: Session | null;
  isLoading: boolean;
};

const AuthContext = createContext<AuthState>({ session: null, isLoading: true });

export function AuthProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<AuthState>({ session: null, isLoading: true });

  useEffect(() => {
    void supabase.auth.getSession().then(async ({ data }) => {
      // Dev-only shortcut for local demo data (npm run db:demo). Stripped from release builds.
      const devLogin = process.env.EXPO_PUBLIC_DEV_AUTO_LOGIN;
      if (__DEV__ && !data.session && devLogin) {
        const [email, password] = devLogin.split(':');
        await supabase.auth.signInWithPassword({ email, password });
        return; // onAuthStateChange delivers the session
      }
      setState({ session: data.session, isLoading: false });
      if (data.session) {
        // A stored session can outlive its user (account deleted elsewhere, DB reset in dev).
        const { error } = await supabase.auth.getUser();
        if (error && (error.status === 401 || error.status === 403 || error.code === 'user_not_found')) {
          await supabase.auth.signOut({ scope: 'local' });
        }
      }
    });

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') queryClient.clear();
      setState({ session, isLoading: false });
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return <AuthContext value={state}>{children}</AuthContext>;
}

export function useAuth() {
  return use(AuthContext);
}
