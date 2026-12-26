import { LogOut, Menu, Moon, Search, ShoppingCart, Sun, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import logo from '../assets/logo.png';
import { useSession } from '../lib/session';
import { useShop } from '../lib/shop';
import { toggleTheme, useDark } from '../lib/theme';

const navLink = ({ isActive }: { isActive: boolean }) =>
  `inline-flex min-h-11 items-center rounded-full px-3.5 font-medium transition-colors hover:bg-sunk ${isActive ? 'text-brand' : ''}`;

export function CropSearch({ className = '', shortcut = false }: { className?: string; shortcut?: boolean }) {
  const [params] = useSearchParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const value = pathname === '/home' ? params.get('q') ?? '' : '';

  useEffect(() => {
    if (!shortcut) return;
    const focus = (event: KeyboardEvent) => {
      const typing = (event.target as HTMLElement).closest?.('input, textarea, select, [contenteditable]');
      if (event.key !== '/' || typing || document.querySelector('dialog[open]')) return;
      event.preventDefault();
      input.current?.focus();
    };
    window.addEventListener('keydown', focus);
    return () => window.removeEventListener('keydown', focus);
  }, [shortcut]);

  const search = (text: string) => {
    const next = new URLSearchParams(pathname === '/home' ? params : undefined);
    if (text) next.set('q', text);
    else next.delete('q');
    navigate({ pathname: '/home', search: next.toString() }, { replace: pathname === '/home' });
  };

  return (
    <div role="search" className={`group relative ${className}`}>
      <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
      <input
        ref={input}
        type="search"
        className="field rounded-full bg-sunk pl-11 pr-10 [&::-webkit-search-cancel-button]:hidden"
        aria-label="Search crops and farmers"
        placeholder="Search tomato, टमाटर, bhindi"
        value={value}
        onChange={(event) => search(event.target.value)}
        onKeyDown={(event) => event.key === 'Escape' && event.currentTarget.blur()}
      />
      {value && (
        <button type="button" className="absolute right-1 top-0 flex h-11 w-10 items-center justify-center text-muted hover:text-ink" onClick={() => search('')} aria-label="Clear search"><X size={18} /></button>
      )}
    </div>
  );
}

export default function TopBar() {
  const { user, signOut } = useSession();
  const { units, setCartOpen } = useShop();
  const dark = useDark();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  useEffect(() => setOpen(false), [pathname]);

  const links = [
    { to: '/home', label: 'Shop' },
    ...(user ? [{ to: '/myorders', label: 'Orders' }] : []),
    ...(user?.role === 'farmer' ? [{ to: '/farmer-dashboard', label: 'My farm' }] : []),
    ...(user ? [] : [{ to: '/farmer-login', label: 'For farmers' }]),
  ];
  const logOut = () => {
    signOut();
    setOpen(false);
    toast.success('You are logged out');
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper">
      <nav className="wrap flex h-16 items-center gap-1" aria-label="Main">
        <Link to="/" className="mr-3 flex items-center gap-1.5 rounded-lg" aria-label="CropCart home">
          <img src={logo} alt="" className="h-9 w-9 dark:brightness-150" />
          <span className="title text-[1.7rem] text-brand">CropCart</span>
        </Link>
        <CropSearch shortcut className="hidden max-w-md flex-1 md:block" />
        <div className="ml-auto hidden items-center md:flex">
          {links.map((link) => <NavLink key={link.to} to={link.to} className={navLink}>{link.label}</NavLink>)}
        </div>
        <div className="ml-auto flex items-center gap-0.5 md:ml-0">
          <button type="button" className="btn-icon" onClick={toggleTheme} aria-label={dark ? 'Use the light theme' : 'Use the dark theme'}>
            {dark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button type="button" className="btn-icon relative" onClick={() => setCartOpen(true)} aria-label={`Open your cart, ${units} ${units === 1 ? 'item' : 'items'}`}>
            <ShoppingCart size={20} />
            {units > 0 && <span className="num absolute right-0 top-0.5 flex h-[1.15rem] min-w-[1.15rem] items-center justify-center rounded-full bg-brand px-1 text-xs text-on-brand">{units}</span>}
          </button>
          <div className="ml-2 hidden md:flex">
            {user ? (
              <Link to="/my-account" className="btn-soft max-w-44"><span className="truncate leading-normal">{user.name.split(' ')[0]}</span></Link>
            ) : (
              <Link to="/login" className="btn-main">Log in</Link>
            )}
          </div>
          <button type="button" className="btn-icon md:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>
      {open && (
        <div id="menu" className="fade-in absolute inset-x-0 top-full border-b border-line bg-paper px-4 pb-4 md:hidden">
          <ul className="divide-y divide-line">
            {links.map((link) => <li key={link.to}><NavLink to={link.to} className="flex min-h-12 items-center font-medium">{link.label}</NavLink></li>)}
            {user && (
              <>
                <li><NavLink to="/my-account" className="flex min-h-12 items-center font-medium">Account</NavLink></li>
                <li><button type="button" className="flex min-h-12 w-full items-center gap-2 font-medium" onClick={logOut}><LogOut size={18} aria-hidden="true" />Log out</button></li>
              </>
            )}
          </ul>
          {!user && (
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Link to="/register" className="btn-soft">Sign up</Link>
              <Link to="/login" className="btn-main">Log in</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
