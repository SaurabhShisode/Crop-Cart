import type { User } from './types';

/** Storage can be full or switched off, and the app has to keep working when it is. */
export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown) {
  try {
    if (value === null || value === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Nothing is lost but the convenience of remembering it.
  }
}

export type Session = { token: string; user: User };
const SESSION_KEY = 'cropcartUser';

export function readSession(): Session | null {
  const session = load<Partial<Session> | null>(SESSION_KEY, null);
  return session?.token && session.user?.id ? (session as Session) : null;
}
export const writeSession = (session: Session | null) => save(SESSION_KEY, session);
