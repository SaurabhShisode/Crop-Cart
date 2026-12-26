import { Eye, EyeOff } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import farmerPicture from '../assets/farmer.webp';
import veggies from '../assets/veggies.jpg';
import Page from '../components/Page';
import { api, messageOf } from '../lib/api';
import { useSession } from '../lib/session';
import type { Session } from '../lib/storage';
import type { Role } from '../lib/types';

/** Only pages of this site, so that a link cannot send someone elsewhere after they log in. */
const localPath = (path: string | null) => (path && /^\/(?![/\\])/.test(path) ? path : null);

const GoogleMark = () => (
  <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.5 28.6a14.5 14.5 0 0 1 0-9.2l-7.9-6.2a24 24 0 0 0 0 21.6l7.9-6.2z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.2C6.5 42.6 14.6 48 24 48z" />
  </svg>
);

/** Logging in and signing up, for shoppers and for farmers. */
export default function Auth({ mode, role }: { mode: 'login' | 'register'; role: Role }) {
  const { user, signIn } = useSession();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState<'form' | 'google' | null>(null);
  const [problem, setProblem] = useState('');

  const farmer = role === 'farmer';
  const joining = mode === 'register';
  const next = localPath(params.get('next'));
  const nextQuery = next ? `?next=${encodeURIComponent(next)}` : '';
  const paths = farmer ? { login: '/farmer-login', register: '/farmer-register' } : { login: '/login', register: '/register' };

  const enter = (session: Session) => {
    signIn(session);
    toast.success(joining ? `Welcome, ${session.user.name.split(' ')[0]}` : `Hello again, ${session.user.name.split(' ')[0]}`);
    if (farmer && session.user.role !== 'farmer') toast('This is a customer account. Sign up with another email to sell.', { duration: 6000 });
    navigate(next ?? (session.user.role === 'farmer' ? '/farmer-dashboard' : '/home'), { replace: true });
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    setBusy('form');
    setProblem('');
    try {
      enter(await api<Session>(joining ? '/auth/register' : '/auth/login', { body: joining ? { ...form, role } : form }));
    } catch (error) {
      setProblem(messageOf(error));
      setBusy(null);
    }
  };

  const google = async () => {
    setBusy('google');
    setProblem('');
    try {
      const { googleToken } = await import('../firebase');
      enter(await api<Session>('/auth/google', { body: { token: await googleToken(), role } }));
    } catch (error) {
      const code = (error as { code?: string }).code ?? '';
      // Closing the Google window is not a problem to report.
      if (!/popup-closed|cancelled-popup/.test(code)) setProblem(code === 'auth/popup-blocked' ? 'Your browser blocked the Google window. Allow pop-ups for this site and try again.' : messageOf(error, 'Google could not log you in. Please try again.'));
      setBusy(null);
    }
  };

  if (user && !busy) return <Navigate to={next ?? (user.role === 'farmer' ? '/farmer-dashboard' : '/home')} replace />;

  return (
    <Page title={joining ? 'Sign up' : 'Log in'}>
      <div className="mx-auto grid max-w-4xl overflow-hidden rounded-3xl border border-line bg-card md:grid-cols-2">
        <img src={farmer ? farmerPicture : veggies} alt="" className="h-40 w-full object-cover object-[30%_65%] md:h-full" />
        <div className="p-6 sm:p-9">
          <h1 className="title text-[2rem]">{joining ? (farmer ? 'Start selling' : 'Create your account') : farmer ? 'Farmer log in' : 'Log in'}</h1>
          <form key={mode} onSubmit={submit} className="mt-5 grid gap-4">
            {joining && (
              <div>
                <label htmlFor="name" className="label">{farmer ? 'Name customers will see' : 'Name'}</label>
                <input id="name" name="name" className="field" autoComplete="name" maxLength={100} required />
              </div>
            )}
            <div>
              <label htmlFor="email" className="label">Email</label>
              <input id="email" name="email" type="email" className="field" autoComplete="email" required />
            </div>
            <div>
              <label htmlFor="password" className="label">Password</label>
              <div className="relative">
                <input id="password" name="password" type={show ? 'text' : 'password'} className="field pr-12" autoComplete={joining ? 'new-password' : 'current-password'} minLength={joining ? 8 : undefined} aria-describedby={joining ? 'password-help' : undefined} required />
                <button type="button" className="btn-icon absolute right-0 top-0 text-muted" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={20} /> : <Eye size={20} />}</button>
              </div>
              {joining && <p id="password-help" className="mt-1 text-[15px] text-muted">At least 8 characters</p>}
            </div>
            {problem && <p className="rounded-xl bg-warn/10 px-4 py-2.5 font-medium text-warn" role="alert">{problem}</p>}
            <button type="submit" className="btn-main min-h-12 text-lg" disabled={busy !== null}>{busy === 'form' ? 'One moment…' : joining ? 'Sign up' : 'Log in'}</button>
          </form>
          <p className="my-3 text-center text-muted">or</p>
          <button type="button" className="btn-soft min-h-12 w-full text-lg" onClick={google} disabled={busy !== null}><GoogleMark />{busy === 'google' ? 'Waiting for Google…' : 'Continue with Google'}</button>
          <p className="mt-6 text-center">{joining ? 'Have an account?' : 'New here?'} <Link to={(joining ? paths.login : paths.register) + nextQuery} className="link">{joining ? 'Log in' : 'Sign up'}</Link></p>
          <p className="mt-2 text-center text-muted">{farmer ? 'Here to shop?' : 'Want to sell?'} <Link to={farmer ? '/login' : '/farmer-login'} className="link">{farmer ? 'Customer log in' : 'Farmer log in'}</Link></p>
        </div>
      </div>
    </Page>
  );
}
