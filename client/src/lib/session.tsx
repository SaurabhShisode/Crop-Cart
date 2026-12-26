import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import toast from 'react-hot-toast';
import { whenSignedOut } from './api';
import { readSession, writeSession, type Session } from './storage';
import type { User } from './types';

type SessionContext = { user: User | null; signIn: (session: Session) => void; signOut: () => void };
const Context = createContext<SessionContext | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(readSession);

  const signIn = useCallback((next: Session) => {
    writeSession(next);
    setSession(next);
  }, []);
  const signOut = useCallback(() => {
    writeSession(null);
    setSession(null);
  }, []);

  useEffect(() => {
    whenSignedOut(() => {
      signOut();
      toast('Your login has expired. Please log in again.', { id: 'expired', icon: '🔑' });
    });
    // Another tab logged in or out.
    const sync = (event: StorageEvent) => {
      if (event.key === 'cropcartUser' || event.key === null) setSession(readSession());
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [signOut]);

  const value = useMemo(() => ({ user: session?.user ?? null, signIn, signOut }), [session, signIn, signOut]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useSession() {
  const value = useContext(Context);
  if (!value) throw new Error('useSession needs a SessionProvider');
  return value;
}
