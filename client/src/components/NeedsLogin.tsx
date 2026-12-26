import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSession } from '../lib/session';
import type { Role, User } from '../lib/types';

/** Shows a page only to people who are logged in, and brings them back to it afterwards. */
export default function NeedsLogin({ role, children }: { role?: Role; children: (user: User) => ReactNode }) {
  const { user } = useSession();
  const { pathname } = useLocation();
  if (!user) return <Navigate to={`${role === 'farmer' ? '/farmer-login' : '/login'}?next=${encodeURIComponent(pathname)}`} replace />;
  if (role && user.role !== role) return <Navigate to="/home" replace />;
  return children(user);
}
